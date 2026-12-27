import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { assetUrl } from './assets/manifest.js';
import { IslandSceneCanvas } from './game/IslandSceneCanvas.jsx';
import { PetArtwork } from './game/PetArtwork.jsx';
import { AudioProvider } from './audio/audioProvider.js';
import { careActivities, demoCurriculum, getLessonQuestions, textbookCandidates } from './content/demoCurriculum.js';
import { PetDialogueDirector } from './game/dialogueSystem.js';
import { createPet, getPetNeedSummary, getPetMood, satisfyPetNeed, tickPetNeeds, choosePetCosmetic, triggerDressUpInterest, PET_SPECIES } from './game/petSystem.js';
import { CARE_REWARD_COOLDOWN_MS, completeLesson, createInitialProgress, getDueReviewIds, getLearningSummary, grantCoins, markVocabularyIntroduced, recordAnswer } from './game/progressSystem.js';
import { exportSave, getStorageHealth, loadGame, resetGameStorage, saveGame } from './persistence/storage.js';

const SHOP_ITEMS = [
  { id: 'hat-blue', name: 'Blue hat', zh: '蓝色帽子', category: 'dress', price: 20, assetKey: 'blue-hat', emoji: '🧢' },
  { id: 'hat-red', name: 'Red hat', zh: '红色帽子', category: 'dress', price: 20, assetKey: 'red-hat', emoji: '🎩' },
  { id: 'ball-rainbow', name: 'Rainbow ball', zh: '彩虹球', category: 'toy', price: 25, assetKey: 'ball', emoji: '🏀' },
  { id: 'bed-cloud', name: 'Cloud bed', zh: '云朵小床', category: 'room', price: 45, assetKey: 'bed', emoji: '🛏️' },
  { id: 'turtle', name: 'Turtle', zh: '乌龟伙伴', category: 'pet', price: 100, petSpecies: 'turtle', emoji: '🐢' },
  { id: 'rabbit', name: 'Rabbit', zh: '兔子伙伴', category: 'pet', price: 100, petSpecies: 'rabbit', emoji: '🐰' },
  { id: 'bird', name: 'Bird', zh: '小鸟伙伴', category: 'pet', price: 120, petSpecies: 'bird', emoji: '🐦' },
];
const NAV_ITEMS = [['home', '宠物屋', 'home'], ['learn', '学英语', 'learn'], ['shop', '小商店', 'shop'], ['wardrobe', '衣柜', 'wardrobe'], ['collection', '词卡', 'collection']];

function initialSnapshot() {
  return {
    appVersion: 1, pets: [], activePetId: null,
    wallet: { coins: 0, earnedTotal: 0, spentTotal: 0, dayKey: null, todayEarned: 0 }, inventory: { items: [] },
    settings: { muted: false, volume: 0.85, speechRate: 0.88, chineseHints: true, invitesEnabled: true, reminderFrequency: 'normal', remindersEnabled: true, microphoneEnabled: false, dailyMinutes: 20 },
    progress: createInitialProgress(), dialogueState: null,
    textbook: { selectedCandidateId: null, confirmed: false, currentLessonId: null },
    firstVisitPending: true, lastActiveAt: Date.now(),
  };
}

function Icon({ name, size = 22 }) {
  return <img className="icon" src={assetUrl('icon.' + name)} width={size} height={size} alt="" aria-hidden="true" />;
}

function PetImage({ pet, state, className = '' }) {
  const species = pet?.species || pet?.id;
  return <PetArtwork species={species} state={state || pet?.animationState || 'idle'} className={className} label={PET_SPECIES[species]?.zhName || '宠物伙伴'} />;
}

export default function App() {
  const [snapshot, setSnapshot] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [saveAllowed, setSaveAllowed] = useState(false);
  const [page, setPage] = useState('home');
  const [onboarding, setOnboarding] = useState('welcome');
  const [selectedSpecies, setSelectedSpecies] = useState('puppy');
  const [activity, setActivity] = useState(null);
  const [care, setCare] = useState(null);
  const [dialogue, setDialogue] = useState(null);
  const [toast, setToast] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [parentAnswer, setParentAnswer] = useState('');
  const [shopCategory, setShopCategory] = useState('all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [storageHealth, setStorageHealth] = useState(() => getStorageHealth());
  const audioRef = useRef(null);
  const directorRef = useRef(null);
  const toastTimerRef = useRef(null);
  const purchaseLockRef = useRef(false);
  const automaticInviteRef = useRef(false);
  const activePet = snapshot?.pets?.find((pet) => pet.id === snapshot.activePetId) || null;
  const summary = useMemo(() => getLearningSummary(snapshot?.progress || createInitialProgress()), [snapshot?.progress]);
  const lesson = activity?.lessonId ? demoCurriculum.lessons.find((item) => item.id === activity.lessonId) : null;
  const questions = lesson ? getLessonQuestions(lesson.id) : [];
  const question = activity?.stage === 'question' ? questions[activity.questionIndex] : null;

  useEffect(() => {
    let mounted = true;
    loadGame().then((stored) => {
      if (!mounted) return;
      const next = stored ? { ...initialSnapshot(), ...stored, progress: { ...createInitialProgress(), ...(stored.progress || {}) } } : initialSnapshot();
      next.progress.sessionId = Number(stored?.progress?.sessionId || 0) + 1;
      setSnapshot(next);
      setOnboarding(next.activePetId ? null : 'welcome');
      directorRef.current = new PetDialogueDirector({ state: next.dialogueState || null, settings: next.settings });
      directorRef.current.resetSession({ preserveHistory: true });
      next.dialogueState = directorRef.current.getState();
      setStorageHealth(getStorageHealth());
      setLoaded(true);
      setSaveAllowed(true);
    }).catch((error) => {
      if (!mounted) return;
      setSaveMessage(error.message || '存档读取失败');
      setStorageHealth(getStorageHealth());
      const next = initialSnapshot();
      directorRef.current = new PetDialogueDirector({ settings: next.settings });
      next.dialogueState = directorRef.current.getState();
      setSnapshot(next);
      setLoaded(true);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    audioRef.current = new AudioProvider({ getSettings: () => snapshot?.settings || {} });
    return () => audioRef.current?.stop();
  }, [snapshot?.settings]);

  useEffect(() => {
    if (!loaded || !snapshot || !saveAllowed) return undefined;
    const timer = window.setTimeout(() => {
      saveGame(snapshot).then(() => { setStorageHealth(getStorageHealth()); setSaveMessage(''); })
        .catch((error) => { setStorageHealth(getStorageHealth()); setSaveMessage(error.message); });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [snapshot, loaded, saveAllowed]);

  useEffect(() => {
    if (!activePet || activity || care || onboarding || page !== 'home') return undefined;
    let previous = Date.now();
    const resetVisibleTime = () => { previous = Date.now(); };
    document.addEventListener('visibilitychange', resetVisibleTime);
    const timer = window.setInterval(() => {
      const now = Date.now();
      const elapsed = now - previous;
      previous = now;
      if (document.visibilityState !== 'visible') return;
      setSnapshot((current) => current ? { ...current, pets: current.pets.map((pet) => pet.id === current.activePetId ? tickPetNeeds(pet, elapsed, { active: true, visible: true, now }) : pet) } : current);
    }, 60_000);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', resetVisibleTime); };
  }, [activePet?.id, activity, care, onboarding, page]);

  useEffect(() => {
    if (!activePet || activity || care || dialogue || onboarding || page !== 'home' || automaticInviteRef.current) return undefined;
    const hasGentleNeed = getPetNeedSummary(activePet).some((need) => need.band === 'gentle_reminder' || need.band === 'needs_attention');
    if (!hasGentleNeed) return undefined;
    const timer = window.setTimeout(() => {
      automaticInviteRef.current = true;
      const node = directorRef.current?.getNext({ pet: activePet, remindersEnabled: snapshot.settings.remindersEnabled, now: Date.now() });
      if (!node) return;
      updateSnapshot((current) => ({ ...current, dialogueState: directorRef.current.getState() }));
      openDialogue(node);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [activePet, activity, care, dialogue, onboarding, page, snapshot?.settings?.remindersEnabled]);

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  const notify = useCallback((message) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2400);
  }, []);
  const updateSnapshot = useCallback((updater) => setSnapshot((current) => current ? (typeof updater === 'function' ? updater(current) : { ...current, ...updater }) : current), []);
  const play = useCallback(async (text, options = {}) => {
    if (!text) return;
    setIsSpeaking(true);
    await audioRef.current?.speak(text, options);
    setIsSpeaking(false);
  }, []);
  const updatePet = (petId, transform) => updateSnapshot((current) => ({ ...current, pets: current.pets.map((pet) => pet.id === petId ? transform(pet) : pet) }));

  const openDialogue = (node) => {
    if (!node) return;
    setDialogue(node);
    if (node.shouldSpeak !== false && !snapshot?.settings?.muted) play(node.fallbackText);
  };
  const finishOnboarding = (speciesId = selectedSpecies) => {
    const pet = createPet(speciesId);
    updateSnapshot((current) => ({ ...current, pets: [...current.pets, pet], activePetId: pet.id, firstVisitPending: false }));
    setOnboarding(null);
    setPage('home');
    const node = directorRef.current?.getNext({ firstVisit: true, pet, now: Date.now() });
    if (node) {
      updateSnapshot((current) => ({ ...current, dialogueState: directorRef.current.getState() }));
      window.setTimeout(() => openDialogue(node), 450);
    }
  };
  const askPet = () => {
    const node = directorRef.current?.getNext({ pet: activePet, remindersEnabled: snapshot.settings.remindersEnabled, lessonCompleted: Boolean(snapshot.progress.lastLessonCompletedAt), reviewDue: getDueReviewIds(snapshot.progress).length > 0, now: Date.now() });
    if (node) {
      updateSnapshot((current) => ({ ...current, dialogueState: directorRef.current.getState() }));
      openDialogue(node);
    } else openDialogue({ id: 'learning-invitation', trigger: 'learning_milestone', fallbackText: "Let's learn a new word!", options: [{ id: 'learn', fallbackText: 'Learn together', action: 'start_lesson' }, { id: 'review', fallbackText: 'Review a word', action: 'start_review' }, { id: 'later', fallbackText: 'Later', action: 'later' }], relatedVocabularyIds: [] });
  };

  const startLesson = (lessonId) => {
    const selectedLesson = demoCurriculum.lessons.find((item) => item.id === lessonId);
    if (!selectedLesson) return;
    setActivity({ kind: 'lesson', lessonId, stage: 'teaching', wordIndex: 0, questionIndex: 0, hinted: false, answered: false, feedback: '' });
    updateSnapshot((current) => ({ ...current, progress: { ...markVocabularyIntroduced(current.progress, selectedLesson.newVocabularyIds), currentLessonId: lessonId } }));
    setPage('learn');
    play(selectedLesson.teachingWords[0]?.en);
  };
  const resumeLesson = () => {
    const lessonId = snapshot.progress.currentLessonId;
    if (!lessonId) return;
    const savedActivity = activity?.kind === 'lesson' && activity.lessonId === lessonId ? activity : null;
    if (savedActivity) { setPage('learn'); play(savedActivity.stage === 'teaching' ? demoCurriculum.lessons.find((item) => item.id === lessonId).teachingWords[savedActivity.wordIndex]?.en : getLessonQuestions(lessonId)[savedActivity.questionIndex]?.prompt.en); return; }
    startLesson(lessonId);
  };
  const beginQuestions = () => {
    setActivity((current) => ({ ...current, stage: 'question', questionIndex: 0, hinted: false, answered: false, feedback: '' }));
    if (questions[0]) play(questions[0].prompt.en);
  };
  const answerQuestion = (optionId) => {
    if (!question || activity.answered) return;
    const correct = optionId === question.correctOptionId;
    updateSnapshot((current) => {
      const progress = recordAnswer(current.progress, question, { correct, hinted: activity.hinted, selectedOption: question.options.find((option) => option.id === optionId), now: Date.now() });
      const baseReward = correct && !current.progress.rewardedQuestionIds.includes(question.id) ? question.rewardCoins || 1 : 0;
      const coinGrant = baseReward ? grantCoins(current.wallet, baseReward) : null;
      const reward = coinGrant?.earned || 0;
      if (reward) progress.rewardedQuestionIds.push(question.id);
      if (baseReward && !reward) progress.rewardedQuestionIds.push(question.id);
      return { ...current, progress, wallet: coinGrant?.wallet || current.wallet };
    });
    if (correct) {
      if (activePet) updatePet(activePet.id, (pet) => ({ ...pet, animationState: question.action?.animationKey === 'sleep' ? 'sleep' : question.action?.animationKey === 'jump' ? 'play' : 'happy', lastInteractionAt: Date.now() }));
      const feedback = question.responseEn || 'Great job! You found it!';
      setActivity((current) => ({ ...current, answered: true, feedback }));
      play(feedback);
    } else {
      const feedback = snapshot.settings.chineseHints ? 'Good try! 再听一次，我们一起找一找。' : "Good try! Listen again. Let's find it together.";
      setActivity((current) => ({ ...current, hinted: true, feedback }));
      play(question.hint?.en || 'Good try! Listen again.');
    }
  };
  const nextQuestion = () => {
    if (!activity?.answered) return;
    if (activity.questionIndex + 1 < questions.length) {
      const index = activity.questionIndex + 1;
      setActivity((current) => ({ ...current, questionIndex: index, answered: false, hinted: false, feedback: '' }));
      play(questions[index].prompt.en);
      return;
    }
    const result = completeLesson(snapshot.progress, lesson);
    const lessonGrant = grantCoins(snapshot.wallet, result.rewardCoins);
    updateSnapshot((current) => ({ ...current, progress: { ...result.progress, currentLessonId: null }, wallet: grantCoins(current.wallet, result.rewardCoins).wallet }));
    setActivity({ kind: 'lesson', lessonId: lesson.id, stage: 'reward', earned: lessonGrant.earned });
    if (activePet) updatePet(activePet.id, (pet) => ({ ...pet, animationState: 'celebrate', affection: Math.min(100, pet.affection + 5) }));
    play('Great learning! You earned coins!');
  };
  const endActivity = () => {
    const finished = activity?.stage === 'reward';
    setActivity(null);
    setPage('home');
    if (finished && directorRef.current) {
      const node = directorRef.current.getNext({ lessonCompleted: true, now: Date.now() });
      if (node) { updateSnapshot((current) => ({ ...current, dialogueState: directorRef.current.getState() })); openDialogue(node); }
    }
  };
  const pauseActivity = () => {
    audioRef.current?.stop();
    setActivity((current) => current ? { ...current, stageBeforePause: current.stage, stage: 'paused' } : current);
  };
  const resumeActivity = () => setActivity((current) => current ? { ...current, stage: current.stageBeforePause || 'teaching' } : current);

  const startCare = (careId) => {
    const item = careActivities.find((entry) => entry.id === careId);
    if (!item || !activePet) return;
    setCare({ item, stage: 'teaching', wordIndex: 0, answered: false, hinted: false });
    setPage('home');
    play(item.line);
  };
  const answerCare = (assetKey) => {
    if (!care || care.stage !== 'question') return;
    if (assetKey !== care.item.correctAssetKey) {
      setCare((current) => ({ ...current, hinted: true }));
      play('Good try. ' + care.item.correctAssetKey.replace('-', ' ') + '.');
      notify('Good try! 再听一次吧。');
      return;
    }
    updateSnapshot((current) => {
      const queue = [...current.progress.reviewQueue];
      for (const id of care.item.relatedVocabularyIds || []) if (!queue.some((entry) => entry.vocabularyId === id)) queue.push({ vocabularyId: id, nextReviewAt: Date.now(), level: 0, source: care.item.id });
      return { ...current, progress: { ...current.progress, reviewQueue: queue } };
    });
    setCare((current) => ({ ...current, stage: 'action', answered: true }));
    if (activePet) updatePet(activePet.id, (pet) => ({ ...pet, animationState: care.item.action === 'sleep' ? 'sleep' : care.item.action === 'groom' ? 'wash' : care.item.action === 'feed' ? 'eat' : 'play' }));
    play(care.item.actionPrompt);
  };
  const finishCare = () => {
    if (!care || !activePet) return;
    updatePet(activePet.id, (pet) => satisfyPetNeed(pet, care.item.needType));
    const now = Date.now();
    const lastRewardAt = snapshot.progress.careRewardAt?.[care.item.id] || 0;
    const canEarnCoins = now - lastRewardAt >= CARE_REWARD_COOLDOWN_MS;
    const careGrant = canEarnCoins ? grantCoins(snapshot.wallet, 3, now) : null;
    updateSnapshot((current) => ({ ...current, progress: canEarnCoins ? { ...current.progress, careRewardAt: { ...(current.progress.careRewardAt || {}), [care.item.id]: now } } : current.progress, wallet: careGrant?.wallet || current.wallet }));
    const response = care.item.response;
    setCare(null);
    notify((careGrant?.earned ? '+' + careGrant.earned + ' 金币 · ' : '') + response);
    play(response);
  };

  const handleDialogue = (option) => {
    if (option.action === 'repeat' || option.action === 'slow_audio') { play(dialogue?.fallbackText, option.action === 'slow_audio' ? { rate: 0.68 } : {}); return; }
    if (directorRef.current && dialogue?.id !== 'learning-invitation') {
      try { directorRef.current.respond(dialogue.id, option.action, { now: Date.now() }); updateSnapshot((current) => ({ ...current, dialogueState: directorRef.current.getState() })); } catch { /* invitation has no stored node */ }
    }
    const currentDialogue = dialogue;
    setDialogue(null);
    if (option.action === 'later') return;
    if (option.action === 'accept' && currentDialogue?.needType) { startCare(currentDialogue.needType); return; }
    if (option.action === 'review' || option.action === 'start_review') {
      const due = getDueReviewIds(snapshot.progress)[0];
      const target = demoCurriculum.lessons.find((item) => item.newVocabularyIds.includes(due)) || demoCurriculum.lessons[0];
      startLesson(target.id); notify('我们来复习学过的词。'); return;
    }
    if (option.action === 'start_lesson') {
      const target = demoCurriculum.lessons.find((item) => !snapshot.progress.completedLessonIds.includes(item.id)) || demoCurriculum.lessons[0];
      startLesson(target.id);
    }
  };

  const purchase = (item) => {
    if (purchaseLockRef.current) return;
    const alreadyOwned = snapshot.inventory.items.includes(item.id) || (item.category === 'pet' && snapshot.pets.some((pet) => pet.species === item.petSpecies));
    if (alreadyOwned) { notify('这个物品已经在宠物屋啦。'); return; }
    if (snapshot.wallet.coins < item.price) { notify('金币还不够，完成一节小课可以得到金币。'); return; }
    purchaseLockRef.current = true;
    updateSnapshot((current) => {
      const nowOwned = current.inventory.items.includes(item.id) || (item.category === 'pet' && current.pets.some((pet) => pet.species === item.petSpecies));
      if (nowOwned || current.wallet.coins < item.price) return current;
      const wallet = { ...current.wallet, coins: current.wallet.coins - item.price, spentTotal: current.wallet.spentTotal + item.price };
      if (item.category === 'pet') { const pet = createPet(item.petSpecies); return { ...current, wallet, pets: [...current.pets, pet], activePetId: pet.id }; }
      const pets = item.category === 'dress' && current.activePetId
        ? current.pets.map((pet) => pet.id === current.activePetId ? triggerDressUpInterest(pet) : pet)
        : current.pets;
      return { ...current, wallet, pets, inventory: { ...current.inventory, items: [...current.inventory.items, item.id] } };
    });
    window.setTimeout(() => { purchaseLockRef.current = false; }, 0);
    notify(item.zh + ' 已加入收藏！');
  };
  const equip = (item) => { if (activePet) { updatePet(activePet.id, (pet) => choosePetCosmetic(pet, item.id)); notify(item.zh + ' 已穿戴。'); } };
  const toggleSetting = (key, value) => updateSnapshot((current) => {
    if (key === 'selectedTextbookCandidate') {
      return { ...current, textbook: { ...current.textbook, selectedCandidateId: value || null, confirmed: false } };
    }
    const settings = { ...current.settings, [key]: value };
    directorRef.current?.setSettings(settings);
    return { ...current, settings };
  });
  const openParent = () => { setParentAnswer(''); setParentUnlocked(false); setPage('parentGate'); };
  const exportProgress = async () => {
    const contents = await exportSave(snapshot);
    const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'english-pet-world-save.json'; link.click(); URL.revokeObjectURL(url);
    notify('存档已导出。');
  };
  const resetProgress = async () => {
    if (!window.confirm('这会清除本设备上的游戏存档。确定继续吗？')) return;
    await resetGameStorage({ confirmed: true });
    setSnapshot(initialSnapshot()); setActivity(null); setCare(null); setPage('home'); setParentUnlocked(false); setOnboarding('welcome');
    setSaveAllowed(true);
    notify('存档已清除。');
  };

  if (!loaded) return <div className="loading-screen"><div className="loading-orbit"><span>🐾</span></div><p>小伙伴正在准备游戏…</p></div>;
  const sceneStyle = { '--island-scene': `url("${import.meta.env.BASE_URL}assets/scenes/island-plaza.svg")` };
  if (onboarding) return <WelcomeScreen onboarding={onboarding} selectedSpecies={selectedSpecies} setSelectedSpecies={setSelectedSpecies} onStart={() => setOnboarding('petSelect')} onAdopt={finishOnboarding} onParent={openParent} onSpeak={play} sceneStyle={sceneStyle} />;

  return <div className={'app-shell app-page-' + page} style={sceneStyle}>
    <aside className="sidebar">
      <div className="brand-mark"><span className="brand-paw">🐾</span><div><strong>萌宠乐园</strong><small>ENGLISH PET WORLD</small></div></div>
      <div className="sidebar-pet"><PetImage pet={activePet} /><div><strong>{activePet?.name}</strong><small>{PET_SPECIES[activePet?.species]?.name}</small></div></div>
      <nav aria-label="主导航">{NAV_ITEMS.map(([id, label, icon]) => <button key={id} className={'nav-button ' + (page === id ? 'active' : '')} onClick={() => setPage(id)}><Icon name={icon} /><span>{label}</span></button>)}</nav>
      <button className="parent-nav" onClick={openParent}><Icon name="parents" /><span>家长区</span></button>
      <div className="sidebar-note"><span>🌱</span><p>慢慢来，每个<br />新词都值得庆祝。</p></div>
    </aside>
    <main className="main-area">
      {page !== 'home' && !activity && !care && !dialogue && <div className={'page-world-scene scene-' + page} aria-hidden="true"><IslandSceneCanvas className="page-world-canvas" variant={page === 'learn' ? 'learn' : page === 'shop' ? 'shop' : page === 'wardrobe' ? 'wardrobe' : page === 'collection' ? 'plaza' : 'room'} /></div>}
      <header className="topbar"><div className="mobile-brand"><span>🐾</span><strong>萌宠乐园</strong></div><div className="course-status"><span className="status-dot" />学前听说预备 <span className="demo-pill">演示课程</span></div><div className="top-actions"><button className="coin-pill" onClick={() => setPage('shop')}><img src={assetUrl('coin')} alt="" />{snapshot.wallet.coins}</button><button className={'sound-toggle ' + (snapshot.settings.muted ? 'muted' : '')} aria-label={snapshot.settings.muted ? '打开声音' : '静音'} onClick={() => toggleSetting('muted', !snapshot.settings.muted)}><Icon name={snapshot.settings.muted ? 'pause' : 'speaker'} /></button></div></header>
      {page === 'home' && <HomePage pet={activePet} pets={snapshot.pets} wallet={snapshot.wallet} progress={snapshot.progress} summary={summary} showScene={!activity && !care && !dialogue} onSwitchPet={(id) => updateSnapshot((current) => ({ ...current, activePetId: id }))} onCare={startCare} onLearn={askPet} onGo={setPage} onSpeak={play} />}
      {page === 'learn' && <LearnPage progress={snapshot.progress} onStartLesson={startLesson} onResumeLesson={resumeLesson} onReview={() => { const due = getDueReviewIds(snapshot.progress)[0]; const target = demoCurriculum.lessons.find((item) => item.newVocabularyIds.includes(due)) || demoCurriculum.lessons[0]; startLesson(target.id); }} />}
      {page === 'shop' && <ShopPage coins={snapshot.wallet.coins} inventory={snapshot.inventory.items} pets={snapshot.pets} category={shopCategory} setCategory={setShopCategory} onBuy={purchase} />}
      {page === 'wardrobe' && <WardrobePage pet={activePet} pets={snapshot.pets} inventory={snapshot.inventory.items} onEquip={equip} onSwitchPet={(id) => updateSnapshot((current) => ({ ...current, activePetId: id }))} />}
      {page === 'collection' && <CollectionPage progress={snapshot.progress} filter={collectionFilter} setFilter={setCollectionFilter} onSpeak={(word) => play(word)} />}
      {page === 'parentGate' && <ParentGate answer={parentAnswer} setAnswer={setParentAnswer} onUnlock={() => parentAnswer === '7' && setParentUnlocked(true)} unlocked={parentUnlocked} onBack={() => setPage('home')} onEnter={() => setPage('parents')} />}
      {page === 'parents' && parentUnlocked && <ParentPage snapshot={snapshot} summary={summary} storageHealth={storageHealth} saveMessage={saveMessage} onSetting={toggleSetting} onExport={exportProgress} onReset={resetProgress} onBack={() => setPage('home')} />}
      {page === 'parents' && !parentUnlocked && <ParentGate answer={parentAnswer} setAnswer={setParentAnswer} onUnlock={() => parentAnswer === '7' && setParentUnlocked(true)} unlocked={false} onBack={() => setPage('home')} onEnter={() => setPage('parents')} />}
    </main>
    <nav className="mobile-nav" aria-label="主导航">{NAV_ITEMS.map(([id, label, icon]) => <button key={id} className={page === id ? 'active' : ''} onClick={() => setPage(id)}><Icon name={icon} size={21} /><span>{label}</span></button>)}<button onClick={openParent}><Icon name="parents" size={21} /><span>家长</span></button></nav>
    {activity && <LessonOverlay activity={activity} lesson={lesson} question={question} questionCount={questions.length} settings={snapshot.settings} pet={activePet} onPlay={play} onBeginQuestions={beginQuestions} onAnswer={answerQuestion} onNext={nextQuestion} onClose={endActivity} onPause={pauseActivity} onResume={resumeActivity} onTeachNext={() => { const index = activity.wordIndex + 1; if (index >= lesson.teachingWords.length) beginQuestions(); else { setActivity((current) => ({ ...current, wordIndex: index })); play(lesson.teachingWords[index].en); } }} onHint={() => { setActivity((current) => ({ ...current, hinted: true })); play(question?.prompt.en); }} onToggleMute={() => toggleSetting('muted', !snapshot.settings.muted)} speaking={isSpeaking} />}
    {care && <CareOverlay care={care} pet={activePet} onPlay={play} onClose={() => setCare(null)} onAnswer={answerCare} onContinueTeaching={() => { const index = care.wordIndex + 1; if (index >= care.item.teachIds.length) { setCare((current) => ({ ...current, stage: 'question' })); play(care.item.prompt); } else { setCare((current) => ({ ...current, wordIndex: index })); play(demoCurriculum.vocabulary[care.item.teachIds[index]]?.en); } }} onFinish={finishCare} onRepeat={() => play(care.item.line)} />}
    {dialogue && <DialogueOverlay node={dialogue} pet={activePet} muted={snapshot.settings.muted} onPlay={play} onChoose={handleDialogue} onClose={() => { setDialogue(null); audioRef.current?.stop(); }} />}
    {toast && <div className="toast" role="status">{toast}</div>}
  </div>;
}

function WelcomeScreen({ onboarding, selectedSpecies, setSelectedSpecies, onStart, onAdopt, onParent, onSpeak, sceneStyle }) {
  return <div className="welcome-screen" style={sceneStyle}><IslandSceneCanvas className="welcome-scene-layer" species={selectedSpecies} state="happy" label="海岛乐园和萌宠" /><PetImage pet={{ species: selectedSpecies }} state="happy" className="welcome-pet-sprite" /><button className="welcome-parent" onClick={onParent}><Icon name="parents" />家长入口</button><div className="welcome-content"><div className="welcome-copy"><div className="eyebrow"><span />PLAY · LISTEN · GROW</div><h1>英语萌宠<br /><em>乐园</em></h1><p>和小伙伴一起，听见第一个英语词。</p><div className="welcome-badges"><span>🎧 先听一听</span><span>🧸 再玩一玩</span><span>🌱 慢慢长大</span></div></div><div className="welcome-art"><div className="speech-pop">Hello! <span>👋</span></div></div></div>{onboarding === 'welcome' ? <button className="primary-button welcome-start" onClick={onStart}>开始玩 <span>→</span></button> : <section className="adopt-panel"><div className="adopt-heading"><span>01</span><div><h2>选一位小伙伴</h2><p>轻轻点一下，听听它的名字</p></div></div><div className="species-grid">{Object.values(PET_SPECIES).map((pet) => <button key={pet.id} className={'species-card ' + (selectedSpecies === pet.id ? 'selected' : '')} onClick={() => { setSelectedSpecies(pet.id); onSpeak(pet.name); }}><PetImage pet={pet} state={selectedSpecies === pet.id ? 'happy' : 'idle'} /><strong>{pet.name}</strong><small>{pet.zhName}</small></button>)}</div><button className="primary-button adopt-button" onClick={() => onAdopt(selectedSpecies)}>和它一起开始 <span>→</span></button></section>}<div className="welcome-footer"><span>学前听说预备 · 原创演示内容</span><span>教材课程等待家长核验</span></div></div>;
}

function HomePage({ pet, pets, wallet, progress, summary, showScene = true, onSwitchPet, onCare, onLearn, onGo, onSpeak }) {
  const labels = { hunger: ['food', '饥饿'], cleanliness: ['clean', '洁净'], play: ['play', '游玩'], energy: ['energy', '精力'], connection: ['connection', '陪伴'], dressUp: ['dress', '装扮'] };
  const needs = getPetNeedSummary(pet);
  const low = needs.find((need) => need.band === 'gentle_reminder' || need.band === 'needs_attention');
  const invitation = low && careActivities.find((item) => item.needType === low.type);
  const next = demoCurriculum.lessons.find((item) => !progress.completedLessonIds.includes(item.id)) || demoCurriculum.lessons[0];

  return (
    <div className="page home-page">
      <section className="home-world" aria-label="萌宠海岛">
        {showScene && <IslandSceneCanvas className="home-world-scene" species={pet?.species} state={pet?.animationState || 'idle'} label="海岛乐园" variant="home" />}
        <div className="home-world-top">
          <div className="home-player-chip">
            <PetImage pet={pet} state="idle" />
            <span><strong>{pet?.name}</strong><small>⭐ Lv.1</small></span>
          </div>
        </div>
        <div className="home-world-title"><strong>英语萌宠乐园</strong><small>English Pet World</small></div>
        <div className="home-world-callout"><span>🐾</span><span>{pet?.name}想和你一起玩！</span></div>
        <PetImage pet={pet} state={pet?.animationState} className="home-world-pet" />
        {pet?.equippedCosmetics?.length > 0 && <span className="home-world-accessory">{SHOP_ITEMS.find((item) => item.id === pet.equippedCosmetics.at(-1))?.emoji || '🎀'}</span>}
        <button className="home-world-bubble" onClick={() => onSpeak(invitation?.line || "Can we learn together?")}>
          <span>{invitation?.line || 'Can we learn together?'}</span><small>点我听一听　🔊</small>
        </button>
        <nav className="home-world-actions" aria-label="快捷活动">
          <button className="world-action-study" onClick={() => onGo('learn')}><Icon name="learn" size={25} /><span>学习</span></button>
          <button className="world-action-care" onClick={() => onCare('hunger')}><Icon name="feed" size={25} /><span>喂食</span></button>
          <button className="world-action-play" onClick={() => onCare('play')}><Icon name="play" size={25} /><span>玩耍</span></button>
          <button className="world-action-dress" onClick={() => onGo('wardrobe')}><Icon name="dress" size={25} /><span>装扮</span></button>
          <button className="world-action-shop" onClick={() => onGo('shop')}><Icon name="shop" size={25} /><span>商店</span></button>
        </nav>
      </section>

      <section className="home-dashboard">
        <div className="home-dashboard-main">
          <section className="learn-card">
            <div className="learn-card-top"><div className="learn-icon"><Icon name="learn" size={20} /></div><span>LET’S LEARN</span><div className="progress-mini">{progress.completedLessonIds.length}/4</div></div>
            <h2>和我学一个新词</h2><p>{next.titleZh} · 约 5 分钟</p>
            <button className="learn-cta" onClick={() => onGo('learn')}>开始小课堂 <span>→</span></button>
            <div className="learn-dots">{demoCurriculum.lessons.map((item, index) => <span key={item.id} className={progress.completedLessonIds.includes(item.id) ? 'done' : index === progress.completedLessonIds.length ? 'current' : ''} />)}</div>
          </section>
          <section className="needs-card">
            <div className="card-title-row"><div><span className="mini-kicker">PET MOOD</span><h2>小伙伴的状态</h2></div><span className="mood-face">{getPetMood(pet) === 'happy' ? '☺' : '♡'}</span></div>
            <div className="need-list">{needs.map((need) => { const meta = labels[need.type]; const value = need.type === 'dressUp' ? (pet?.dressUpInterest?.state === 'wants_to_choose' ? 68 : 88) : pet?.needs?.[need.type] || 0; return <div key={need.type} className={'need-chip ' + need.band}><Icon name={meta[0]} size={16} /><span>{meta[1]}</span><i><b style={{ width: value + '%' }} /></i></div>; })}</div>
            {invitation && <button className="need-invite" onClick={() => onCare(invitation.id)}><span>💬</span>{invitation.zh} · 一起做英语小任务 <b>→</b></button>}
          </section>
        </div>
        <section className="care-section">
          <div className="section-heading"><div><span className="mini-kicker">CARE & PLAY</span><h2>一起照顾小伙伴</h2></div><span className="section-note">每次都听一个英语小提示</span></div>
          <div className="care-grid">{careActivities.slice(0, 4).map((item) => <button key={item.id} className={'care-tile care-' + item.id} onClick={() => onCare(item.id)}><div className="care-art"><img src={assetUrl(item.assetKey)} alt="" /><span>{item.id === 'hunger' ? '🥣' : item.id === 'cleanliness' ? '🫧' : item.id === 'play' ? '✨' : '💫'}</span></div><div><strong>{item.zh}</strong><small>{item.en}</small></div><b>↗</b></button>)}</div>
          <div className="extra-care-row"><button onClick={() => onCare('energy')}><span>🌙</span>休息一下</button><button onClick={onLearn}><span>💛</span>一起学英语</button><button onClick={() => onGo('wardrobe')}><span>🎀</span>看看衣柜</button><button onClick={() => onGo('shop')}><span>🛍️</span>逛逛小商店 <em>{wallet.coins} 金币</em></button></div>
        </section>
      </section>

      <section className="bottom-strip"><div className="pet-switcher"><span className="strip-label">我的伙伴</span>{pets.map((item) => <button key={item.id} className={item.id === pet?.id ? 'chosen' : ''} onClick={() => onSwitchPet(item.id)}><PetImage pet={item} state="idle" /></button>)}<button className="add-pet" onClick={() => onGo('shop')}>+</button></div><button className="progress-link" onClick={() => onGo('parentGate')}><span className="progress-star">✦</span><span><small>我的学习旅程</small><strong>{summary.mastered} 个词已经掌握</strong></span><b>→</b></button></section>
    </div>
  );
}
function LearnPage({ progress, onStartLesson, onResumeLesson, onReview }) {
  const due = getDueReviewIds(progress);
  return <div className="page learning-page"><div className="page-heading"><div><div className="eyebrow">A SMALL STEP EVERY DAY <span /></div><h1>英语小课堂</h1><p>先听一听、看一看，再和小伙伴一起答题。</p></div><div className="learning-progress-badge"><strong>{progress.completedLessonIds.length}</strong><span>/ 4 课完成</span></div></div>{progress.currentLessonId && <button className="resume-lesson-button" onClick={onResumeLesson}>继续上次的小课堂 →</button>}<div className="curriculum-warning"><span>🌱</span><div><strong>学前听说预备 · 原创演示课程</strong><p>学校课本版本尚待核验。示例内容不代表学校教材进度。</p></div><span className="demo-pill">待核验</span></div>{due.length > 0 && <button className="review-banner" onClick={onReview}><span>🔁</span><div><strong>有几个旧词想和你再见面</strong><small>{due.length} 个词可以轻松复习</small></div><b>开始复习 →</b></button>}<div className="unit-heading"><div><span>UNIT 01</span><h2>Hello, Little World!</h2><p>你好，小小世界</p></div><div className="unit-sprout">🌿</div></div><div className="lesson-list">{demoCurriculum.lessons.map((item, index) => { const done = progress.completedLessonIds.includes(item.id); const locked = !done && index > progress.completedLessonIds.length; return <article key={item.id} className={'lesson-row ' + (done ? 'complete ' : '') + (locked ? 'locked' : '')}><div className="lesson-number">{done ? '✓' : String(index + 1).padStart(2, '0')}</div><div className="lesson-art"><img src={assetUrl(item.assetKey)} alt="" /></div><div className="lesson-copy"><span>LESSON {String(index + 1).padStart(2, '0')} · {item.estimatedMinutes} 分钟</span><h3>{item.titleZh}</h3><p>{item.title} · {item.newVocabularyIds.length} 个新词</p></div><div className="lesson-word-preview">{item.teachingWords.slice(0, 3).map((word) => <img key={word.id} src={assetUrl(word.assetKey)} title={word.en} alt="" />)}</div><button disabled={locked} onClick={() => onStartLesson(item.id)}>{done ? '再玩一次' : locked ? '继续前一课' : '开始'} <span>→</span></button></article>; })}</div><p className="lesson-footnote">演示课程以通用学前词汇构建 · DEMO_NOT_SCHOOL_ALIGNED</p></div>;
}

function ShopPage({ coins, inventory, pets, category, setCategory, onBuy }) {
  const tabs = [['all', '全部'], ['dress', '装扮'], ['toy', '玩具'], ['room', '房间'], ['pet', '新伙伴']];
  return <div className="page shop-page"><div className="page-heading"><div><div className="eyebrow">A LITTLE SOMETHING FOR YOUR FRIEND <span /></div><h1>小小商店</h1><p>用学习得到的金币，为宠物屋挑一件喜欢的东西。</p></div><div className="shop-balance"><img src={assetUrl('coin')} alt="" /><strong>{coins}</strong><span>金币</span></div></div><div className="shop-tabs">{tabs.map(([id, label]) => <button key={id} className={category === id ? 'active' : ''} onClick={() => setCategory(id)}>{label}</button>)}</div><div className="shop-grid">{SHOP_ITEMS.filter((item) => category === 'all' || item.category === category).map((item, index) => { const owned = inventory.includes(item.id) || item.category === 'pet' && pets.some((pet) => pet.species === item.petSpecies); return <article key={item.id} className={'shop-item shop-item-' + (index % 4)}><div className="shop-item-art">{item.category === 'pet' ? <PetImage pet={{ species: item.petSpecies }} state="happy" /> : <img src={assetUrl(item.assetKey)} alt="" />}<span className="item-shine">✦</span></div><div className="shop-item-copy"><span>{item.category === 'pet' ? 'NEW FRIEND' : item.category.toUpperCase()}</span><h3>{item.zh}</h3><p>{item.name}</p><button disabled={owned} onClick={() => onBuy(item)}>{owned ? '已经拥有' : <><img src={assetUrl('coin')} alt="" />{item.price} · 选一个</>}</button></div></article>; })}</div><div className="shop-note"><span>🌼</span><p>基础食物、清洁和玩具可以免费使用。金币来自学习与照护小任务。</p></div></div>;
}

function WardrobePage({ pet, pets, inventory, onEquip, onSwitchPet }) {
  const owned = SHOP_ITEMS.filter((item) => item.category === 'dress' && inventory.includes(item.id));
  return <div className="page wardrobe-page"><div className="page-heading"><div><div className="eyebrow">A SOFT LITTLE STYLE <span /></div><h1>小伙伴衣柜</h1><p>试试帽子和颜色，找到一起喜欢的搭配。</p></div></div><div className="wardrobe-layout"><section className="wardrobe-preview"><div className="wardrobe-mirror"><span className="mirror-spark">✦</span><PetImage pet={pet} state="happy" />{pet?.equippedCosmetics?.length > 0 && <span className="wardrobe-accessory">{SHOP_ITEMS.find((item) => item.id === pet.equippedCosmetics.at(-1))?.emoji || '🎀'}</span>}<span className="mirror-stand" /></div><div className="wardrobe-name"><strong>{pet?.name}</strong><span>正在照镜子</span></div><div className="pet-selector">{pets.map((item) => <button key={item.id} className={item.id === pet?.id ? 'selected' : ''} onClick={() => onSwitchPet(item.id)}><PetImage pet={item} state="idle" />{item.name}</button>)}</div></section><section className="wardrobe-items"><div className="wardrobe-title"><span>OWNED ITEMS</span><h2>一起试一试</h2></div>{owned.length ? owned.map((item) => <button className="wardrobe-item" key={item.id} onClick={() => onEquip(item)}><img src={assetUrl(item.assetKey)} alt="" /><div><strong>{item.zh}</strong><small>{item.name}</small></div><span>穿上 →</span></button>) : <div className="empty-wardrobe"><div>🧢</div><h3>衣柜里还没有新衣服</h3><p>完成英语小课堂，来商店挑第一顶帽子吧。</p><span>基础搭配可以在宠物屋预览</span></div>}</section></div></div>;
}

function CollectionPage({ progress, filter, setFilter, onSpeak }) {
  const learned = new Set(Object.keys(progress.vocabulary || {}));
  const words = Object.values(demoCurriculum.vocabulary).filter((word) => filter === 'all' || (filter === 'learned' ? learned.has(word.id) : !learned.has(word.id)));
  return <div className="page collection-page"><div className="page-heading"><div><div className="eyebrow">WORDS WE HAVE MET <span /></div><h1>我的词卡花园</h1><p>点一点图片，听听这个词怎么说。</p></div><div className="learning-progress-badge"><strong>{learned.size}</strong><span>个词见过面</span></div></div><div className="shop-tabs"><button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>全部词卡</button><button className={filter === 'learned' ? 'active' : ''} onClick={() => setFilter('learned')}>见过的词</button><button className={filter === 'new' ? 'active' : ''} onClick={() => setFilter('new')}>还没遇见</button></div><div className="word-grid">{words.map((word) => <button key={word.id} className={'word-card ' + (learned.has(word.id) ? 'learned' : '')} onClick={() => onSpeak(word.en)}><div><img src={assetUrl(word.assetKey)} alt="" />{learned.has(word.id) && <span className="learned-check">✓</span>}</div><strong>{word.en}</strong><small>{word.zh}</small><span className="word-sound">▶ 听一听</span></button>)}</div><p className="lesson-footnote">词汇用于学前听说练习，教材映射等待家长确认。</p></div>;
}

function ParentGate({ answer, setAnswer, onUnlock, unlocked, onBack, onEnter }) {
  useEffect(() => { if (unlocked) onEnter(); }, [unlocked, onEnter]);
  return <div className="page parent-gate-page"><button className="back-link" onClick={onBack}>← 回到宠物屋</button><section className="parent-gate-card"><div className="gate-icon"><Icon name="parents" size={28} /></div><span className="mini-kicker">GROWN-UPS</span><h1>这是家长的空间</h1><p>请完成一个小小的加法题，打开学习设置。</p><div className="math-question">3 <span>+</span> 4 <span>=</span> <input inputMode="numeric" aria-label="加法答案" value={answer} onChange={(event) => setAnswer(event.target.value.replace(/[^0-9]/g, '').slice(0, 2))} onKeyDown={(event) => event.key === 'Enter' && onUnlock()} /></div><button className="primary-button" onClick={onUnlock}>进入家长区 →</button></section></div>;
}

function ParentPage({ snapshot, summary, storageHealth, saveMessage, onSetting, onExport, onReset, onBack }) {
  const selected = textbookCandidates.find((item) => item.id === snapshot.textbook.selectedCandidateId);
  return <div className="page parent-page"><div className="parent-top"><button className="back-link" onClick={onBack}>← 回到宠物屋</button><span className="mini-kicker">PARENT SPACE</span></div><div className="page-heading"><div><div className="eyebrow">A GENTLE VIEW OF PROGRESS <span /></div><h1>学习记录与设置</h1><p>看看最近学过的内容，调整适合家庭的学习节奏。</p></div></div><div className="parent-dashboard-grid"><section className="parent-stat-card"><span>已完成小课</span><strong>{snapshot.progress.completedLessonIds.length}<small> / 4</small></strong><div className="parent-stat-bar"><i style={{ width: snapshot.progress.completedLessonIds.length * 25 + '%' }} /></div></section><section className="parent-stat-card"><span>正在练习</span><strong>{summary.practicing}</strong><small>个词</small></section><section className="parent-stat-card"><span>已掌握</span><strong>{summary.mastered}</strong><small>个词</small></section><section className="parent-stat-card"><span>待复习</span><strong>{summary.due}</strong><small>个词</small></section></div><div className="parent-columns"><section className="parent-panel"><div className="panel-heading"><span>01</span><div><h2>教材课程目录</h2><p>学校版本待核验后再建立同步主线。</p></div></div><label className="field-label" htmlFor="textbook">候选教材档案</label><select id="textbook" value={snapshot.textbook.selectedCandidateId || ''} onChange={(event) => onSetting('selectedTextbookCandidate', event.target.value)}><option value="">尚未选择 / 等待实物信息</option>{textbookCandidates.map((item) => <option key={item.id} value={item.id}>{item.name} · 待核验</option>)}</select><div className="textbook-status"><span>待核验</span><p>{selected ? selected.publisher + ' · 版本、ISBN 与目录仍需实物核对。' : '请以课本封面、版权页和目录页核对后再建立课程映射。'}</p></div><div className="curriculum-order">{demoCurriculum.lessons.map((item, index) => <div key={item.id}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item.titleZh}</strong><small>{snapshot.progress.completedLessonIds.includes(item.id) ? '演示已体验' : '演示待体验'}</small></div>)}</div></section><section className="parent-panel settings-panel"><div className="panel-heading"><span>02</span><div><h2>语音与提醒</h2><p>按孩子的节奏调整。</p></div></div><SettingSwitch label="英文语音" description="播放题目与宠物提示" checked={!snapshot.settings.muted} onChange={(value) => onSetting('muted', !value)} /><SettingSwitch label="中文辅助提示" description="需要时显示简短提示" checked={snapshot.settings.chineseHints} onChange={(value) => onSetting('chineseHints', value)} /><SettingSwitch label="宠物主动邀请" description="可关闭需求提醒和学习邀请" checked={snapshot.settings.invitesEnabled && snapshot.settings.remindersEnabled} onChange={(value) => { onSetting('invitesEnabled', value); onSetting('remindersEnabled', value); }} /><SettingSwitch label="麦克风跟读" description="当前课程不依赖麦克风完成" checked={snapshot.settings.microphoneEnabled} onChange={(value) => onSetting('microphoneEnabled', value)} /><label className="range-setting"><span>语音速度 <strong>{snapshot.settings.speechRate.toFixed(2)}×</strong></span><input type="range" min="0.65" max="1.1" step="0.05" value={snapshot.settings.speechRate} onChange={(event) => onSetting('speechRate', Number(event.target.value))} /></label><label className="range-setting"><span>每日温和提醒 <strong>{snapshot.settings.dailyMinutes} 分钟</strong></span><input type="range" min="5" max="40" step="5" value={snapshot.settings.dailyMinutes} onChange={(event) => onSetting('dailyMinutes', Number(event.target.value))} /></label></section></div><section className="parent-panel parent-review-panel"><div className="panel-heading"><span>03</span><div><h2>错题与题型记录</h2><p>显示最近的答题结果和不同练习形式的累计表现。</p></div></div><div className="skill-performance">{Object.entries(snapshot.progress.skillPerformance || {}).map(([type, result]) => <div key={type}><span>{questionTypeLabel(type)}</span><strong>{result.correct} 对 · {result.incorrect} 次答错</strong></div>)}</div><div className="mistake-list">{[...(snapshot.progress.mistakes || [])].slice(-8).reverse().map((mistake) => <article key={mistake.questionId + mistake.wrongAt}><div><strong>{mistake.prompt || mistake.questionId}</strong><small>{questionTypeLabel(mistake.type)} · {new Date(mistake.wrongAt).toLocaleString()}</small></div><span>选了 {mistake.selectedAnswer || "旧存档未记录"} · 正确答案 {mistake.expectedAnswer || "—"}</span><b className={mistake.resolved ? "resolved" : ""}>{mistake.resolved ? "已复习" : mistake.attemptCount + " 次"}</b></article>)}{!snapshot.progress.mistakes?.length && <p className="empty-mistakes">还没有错题记录。答错后会保留题目和复习状态。</p>}</div></section><div className="parent-bottom"><section className="parent-panel data-panel"><div className="panel-heading"><span>03</span><div><h2>本地存档</h2><p>{storageHealth.backend === 'indexeddb' ? '当前设备使用 IndexedDB 保存。' : '当前设备使用浏览器本地存储。'} {storageHealth.savedAt ? '最近保存 ' + new Date(storageHealth.savedAt).toLocaleString() : ''}</p></div></div>{saveMessage && <div className="save-warning">{saveMessage}</div>}<div className="data-actions"><button onClick={onExport}>导出存档 JSON <span>↓</span></button><button className="danger-button" onClick={onReset}>清除本设备存档</button></div></section><section className="parent-panel resource-panel"><div className="panel-heading"><span>04</span><div><h2>本阶段说明</h2><p>演示数据等待实物教材确认。</p></div></div><div className="resource-links"><span>Super Simple Songs · 官方资源</span><span>British Council LearnEnglish Kids · 5–12 岁扩展</span></div><small>宠物和词汇素材为本地原创 SVG。英语发音使用浏览器 SpeechSynthesis，语音缺失时仍可点选。</small></section></div></div>;
}

function SettingSwitch({ label, description, checked, onChange }) {
  return <button className="setting-switch" onClick={() => onChange(!checked)}><span><strong>{label}</strong><small>{description}</small></span><i className={checked ? 'on' : ''}><b /></i></button>;
}

function LessonOverlay({ activity, lesson, question, questionCount, settings, pet, onPlay, onAnswer, onNext, onClose, onPause, onResume, onTeachNext, onHint, onToggleMute, speaking }) {
  if (!lesson) return null;
  if (activity.stage === 'paused') return <div className="overlay-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant="room" /></div><section className="pause-screen"><div className="pause-pet"><PetImage pet={pet} state="idle" /></div><div className="mini-kicker">TAKE YOUR TIME</div><h1>休息一下</h1><p>准备好后，可以从刚才的地方继续。</p><button className="primary-button" onClick={onResume}>继续课堂 <span>→</span></button><button className="quiet-button" onClick={onClose}>回宠物屋</button></section></div>;
  if (activity.stage === 'reward') return <div className="overlay-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant="reward" /></div><section className="reward-screen"><button className="overlay-close" onClick={onClose}>×</button><div className="reward-burst"><span>✦</span><span>✧</span><span>✦</span><PetImage pet={pet} state="celebrate" /></div><div className="mini-kicker">A LOVELY LITTLE WIN</div><h1>做得真棒！</h1><p>{lesson.titleZh} 完成了</p><div className="reward-coins"><img src={assetUrl('coin')} alt="" /><strong>+{activity.earned}</strong><span>金币</span></div><div className="reward-word-row">{lesson.teachingWords.slice(0, 4).map((word) => <span key={word.id}><img src={assetUrl(word.assetKey)} alt="" />{word.en}</span>)}</div><button className="primary-button" onClick={onClose}>回宠物屋 <span>→</span></button></section></div>;
  if (activity.stage === 'teaching') {
    const word = lesson.teachingWords[activity.wordIndex];
    return <div className="overlay-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant="learn" /></div><section className="lesson-overlay teaching-overlay"><div className="lesson-top"><button className="overlay-close" onClick={onClose}>×</button><div className="lesson-progress-label"><span>先认识新朋友</span><strong>{activity.wordIndex + 1} / {lesson.teachingWords.length}</strong></div><div className="lesson-tools"><button className="audio-round" onClick={() => onPlay(word.en)} aria-label="播放单词"><Icon name="speaker" /></button><button className="audio-round" onClick={onPause} aria-label="暂停课堂"><Icon name="pause" /></button></div></div><div className="teaching-stage"><div className="teaching-art"><div className="teaching-art-blob" /><img src={assetUrl(word.assetKey)} alt={word.zh} /></div><div className="mini-kicker">LISTEN AND LOOK</div><h1>{word.en}</h1>{settings.chineseHints && <p>{word.zh}</p>}<div className="listen-hint"><span className={speaking ? 'speaking' : ''}>◖</span>听一听，再跟着说一说</div></div><div className="lesson-bottom"><div className="lesson-dots">{lesson.teachingWords.map((item, index) => <i key={item.id} className={index <= activity.wordIndex ? 'active' : ''} />)}</div><button className="primary-button" onClick={onTeachNext}>{activity.wordIndex + 1 >= lesson.teachingWords.length ? '开始小挑战' : '下一个词'} <span>→</span></button></div></section></div>;
  }
  return <div className="overlay-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant="learn" /></div><section className="lesson-overlay question-overlay"><div className="lesson-top"><button className="overlay-close" onClick={onClose}>×</button><div className="lesson-progress-label"><span>{lesson.titleZh}</span><strong>{activity.questionIndex + 1} / {questionCount}</strong></div><div className="lesson-tools"><button className="audio-round" onClick={onToggleMute} aria-label="切换静音"><Icon name={settings.muted ? 'pause' : 'speaker'} /></button><button className="audio-round" onClick={onPause} aria-label="暂停课堂"><Icon name="pause" /></button></div></div><div className="question-progress">{Array.from({ length: questionCount }, (_, index) => <i key={index} className={index < activity.questionIndex ? 'done' : index === activity.questionIndex ? 'current' : ''} />)}</div><QuestionBody question={question} answered={activity.answered} hinted={activity.hinted} settings={settings} pet={pet} onAnswer={onAnswer} onPlay={onPlay} onHint={onHint} /><div className={'answer-feedback ' + (activity.feedback ? activity.answered ? 'success' : 'gentle' : '')}>{activity.feedback && <><span>{activity.answered ? '✦' : '♡'}</span>{activity.feedback}</>}</div><div className="lesson-bottom question-bottom"><button className="repeat-prompt" onClick={() => onPlay(question?.prompt.en)}><Icon name="speaker" />再听一次</button>{activity.answered ? <button className="primary-button" onClick={onNext}>{activity.questionIndex + 1 >= questionCount ? '看看奖励' : '下一题'} <span>→</span></button> : <button className="hint-button" onClick={onHint}>给我一点提示</button>}</div></section></div>;
}

function QuestionBody({ question, answered, hinted, settings, pet, onAnswer, onPlay }) {
  const [matchReady, setMatchReady] = useState(false);
  useEffect(() => setMatchReady(false), [question?.id]);
  if (!question) return null;
  const find = question.type === 'find_it'; const story = question.type === 'story_check'; const count = question.type === 'count_choose'; const sceneKey = question.scene?.assetKey;
  const chooseOption = (optionId) => {
    if (question.type === 'match' && !matchReady) {
      setMatchReady(true);
      onPlay(question.pairSource?.audioText || question.prompt.en);
      return;
    }
    onAnswer(optionId);
  };
  return <div className={'question-body type-' + question.type}><div className="question-instruction"><span className="type-label">{questionTypeLabel(question.type)}</span><h1>{question.prompt.en}</h1>{settings.chineseHints && <p>{question.prompt.zh}</p>}<button className="prompt-audio" onClick={() => onPlay(question.prompt.en)}><Icon name="speaker" />听声音</button></div>{question.sortItem && <div className="sort-item-card"><img src={assetUrl(question.sortItem.assetKey)} alt="" /><strong>{question.sortItem.label}</strong><span>选一个合适的分类</span></div>}{question.sentenceFrame && <div className="sentence-frame">{question.sentenceFrame.split('___')[0]}<span>{answered ? question.options.find((option) => option.id === question.correctOptionId)?.en : '?'}</span>{question.sentenceFrame.split('___')[1]}</div>}{story && <div className="story-strip">{question.story?.map((scene, index) => <button key={scene.assetKey + index} onClick={() => onPlay(scene.en)}><img src={assetUrl(scene.assetKey)} alt="" />{scene.secondaryAssetKey && <img src={assetUrl(scene.secondaryAssetKey)} alt="" />}<small>{String(index + 1).padStart(2, '0')}</small></button>)}</div>}{sceneKey && <div className={'question-scene ' + (find ? 'find-scene' : '')}>{question.scene.objects?.map((key, index) => <button key={key + index} className={'scene-object object-' + index} onClick={() => onAnswer(question.options.find((option) => option.assetKey === key)?.id || question.correctOptionId)}><img src={assetUrl(key)} alt="" /></button>)}{!question.scene.objects && <img src={assetUrl(sceneKey)} alt="场景目标" className="scene-feature" />}</div>}{question.type === 'action_game' && <div className="action-stage"><PetImage pet={pet} state={answered ? question.action?.animationKey === 'sleep' ? 'sleep' : 'play' : 'idle'} /><span>♫</span></div>}{question.type === 'match' && <button className={"match-source " + (matchReady ? "selected" : "")} aria-pressed={matchReady} onClick={() => { setMatchReady(true); onPlay(question.pairSource?.audioText || question.prompt.en); }}><span>♫</span><strong>声音卡</strong><small>先听一听，再点图片</small></button>}<div className={'answer-options ' + (find ? 'scene-options-hidden ' : '') + (count ? 'count-options ' : '') + (story ? 'story-options ' : '') + (question.type === 'action_game' ? 'action-options' : '')}>{question.options.map((option) => <button key={option.id} data-option-id={option.id} className={'answer-option ' + (answered && option.id === question.correctOptionId ? 'correct ' : '') + (hinted && option.id === question.correctOptionId ? 'hint-highlight' : '')} onClick={() => chooseOption(option.id)} disabled={answered} aria-label={option.en || option.label}>{count ? <><div className="counted-objects">{Array.from({ length: Math.max(1, option.count || 1) }, (_, index) => <img key={index} src={assetUrl(option.assetKey)} alt="" />)}</div><span>{option.label}</span></> : <><div className="option-image"><img src={assetUrl(option.assetKey)} alt="" />{question.type === 'action_game' && <span>{option.id === 'jump' ? '↟' : option.id === 'wave' ? '👋' : option.id === 'sleep' ? '☾' : '✦'}</span>}</div><strong>{option.label}</strong>{question.type === 'speak_repeat' && <small>点图片也可以</small>}</>}</button>)}</div>{question.type === 'speak_repeat' && <button className="mic-optional" onClick={() => onPlay(question.speech?.text || question.prompt.en)}>🎙️ 跟着说一说 <small>也可以只听和点图</small></button>}</div>;
}

function questionTypeLabel(type) {
  return ({ listen_pick: 'LISTEN & PICK', look_listen: 'LOOK & LISTEN', find_it: 'FIND IT', match: 'MATCH', odd_one_out: 'ODD ONE OUT', count_choose: 'COUNT & CHOOSE', sort: 'SORT', sentence_builder: 'SENTENCE BUILDER', phonics_sound: 'SOUND PLAY', story_check: 'STORY CHECK', action_game: 'ACTION GAME', speak_repeat: 'SPEAK & REPEAT' })[type] || 'LET’S PLAY';
}

function CareOverlay({ care, pet, onPlay, onClose, onAnswer, onContinueTeaching, onFinish, onRepeat }) {
  const [selectedObject, setSelectedObject] = useState(false);
  const [actionPlaced, setActionPlaced] = useState(false);
  const item = care.item;
  useEffect(() => { setSelectedObject(false); setActionPlaced(false); }, [care.stage, item.id]);
  if (care.stage === 'teaching') {
    const word = demoCurriculum.vocabulary[item.teachIds[care.wordIndex]];
    return <div className="overlay-backdrop care-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant={'care-' + item.action} /></div><section className="care-overlay"><button className="overlay-close" onClick={onClose}>×</button><div className="care-pet-stage"><PetImage pet={pet} state={item.needType === 'energy' ? 'sleep' : item.needType === 'play' ? 'play' : 'idle'} /></div><div className="mini-kicker">FIRST, LET’S LEARN</div><h1>{word.en}</h1><p>{word.zh} · {care.wordIndex + 1}/{item.teachIds.length}</p><img className="care-teach-image" src={assetUrl(word.assetKey)} alt={word.zh} /><button className="audio-round" onClick={() => onPlay(word.en)}><Icon name="speaker" /></button><button className="primary-button" onClick={onContinueTeaching}>听好了，继续 <span>→</span></button></section></div>;
  }
  if (care.stage === 'question') return <div className="overlay-backdrop care-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant={'care-' + item.action} /></div><section className="care-overlay care-question"><button className="overlay-close" onClick={onClose}>×</button><div className="care-pet-stage"><PetImage pet={pet} state={item.needType === 'hunger' ? 'eat' : item.needType === 'energy' ? 'sleep' : 'happy'} /></div><div className="mini-kicker">{item.en.toUpperCase()} TOGETHER</div><h1>{item.line}</h1><p>{item.prompt}</p><button className="care-repeat" onClick={onRepeat}><Icon name="speaker" />再听一次</button><div className="care-choice-row">{item.options.map((key) => <button key={key} className={care.hinted && key === item.correctAssetKey ? 'hint-highlight' : ''} onClick={() => onAnswer(key)}><img src={assetUrl(key)} alt="" /><span>{demoCurriculum.vocabulary[key]?.zh || key}</span></button>)}</div><small className="care-alternative">选中后，再点下方按钮完成互动</small></section></div>;
  const targets = { feed: ['🥣', '食盆'], groom: ['🐾', '小伙伴'], play: ['🐾', '小伙伴'], dress: ['🐾', '小伙伴'], sleep: ['🛏️', '小床'], happy: ['🐾', '小伙伴'] };
  const target = targets[item.action] || targets.happy;
  return <div className="overlay-backdrop care-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant={'care-' + item.action} /></div><section className="care-overlay care-finish"><button className="overlay-close" onClick={onClose}>×</button><div className="care-finish-stage"><PetImage pet={pet} state={item.needType === 'energy' ? 'sleep' : item.action === 'groom' ? 'wash' : item.action === 'feed' ? 'eat' : item.action === 'play' ? 'play' : 'happy'} /><div className="care-finish-sparkles">✦　✧　✦</div></div><div className="mini-kicker">WE DID IT TOGETHER</div><h1>{item.response}</h1><p>{item.actionPrompt}</p><div className="care-puzzle"><button className={'care-object-chip ' + (selectedObject ? 'selected' : '')} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', item.assetKey)} onClick={() => setSelectedObject(true)}><img src={assetUrl(item.assetKey)} alt="" /><span>{item.en}</span></button><span className="puzzle-arrow">→</span><button className={'care-drop-target ' + (actionPlaced ? 'placed' : '')} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); setActionPlaced(true); }} onClick={() => selectedObject && setActionPlaced(true)}><span>{actionPlaced ? '✓' : target[0]}</span><small>{actionPlaced ? '完成啦' : target[1]}</small></button></div><small className="care-place-hint">先点 {item.en}，再点{target[1]}；也可以拖过去</small><button className="primary-button" disabled={!actionPlaced} onClick={onFinish}>完成照护 <span>→</span></button><button className="quiet-button" onClick={onClose}>稍后再说</button></section></div>;
}

function DialogueOverlay({ node, pet, muted, onPlay, onChoose, onClose }) {
  return <div className="dialogue-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant="home" /></div><section className="dialogue-card"><button className="dialogue-close" onClick={onClose}>×</button><div className="dialogue-pet"><PetImage pet={pet} state={node.animationKey?.includes('sleep') ? 'sleep' : node.animationKey?.includes('celebrate') ? 'celebrate' : node.animationKey?.includes('ball') ? 'play' : 'happy'} /><span>✦</span></div><div className="dialogue-copy"><span className="mini-kicker">{node.needType ? 'A LITTLE REQUEST' : 'YOUR PET SAYS'}</span><h2>{node.fallbackText}</h2>{node.zhHint && <p>{node.zhHint}</p>}<button className="dialogue-repeat" onClick={() => onPlay(node.fallbackText, { rate: 0.72 })}><Icon name="speaker" />再听一次 · 慢一点</button></div><div className="dialogue-options">{node.options?.map((option) => <button key={option.id} className={option.action === 'later' ? 'later-option' : ''} onClick={() => onChoose(option)}>{option.action === 'accept' || option.action === 'start_lesson' ? <span className="option-heart">♡</span> : null}{option.fallbackText}<b>→</b></button>)}</div><small className="dialogue-footer">可以一起玩，也可以等一会儿</small>{muted && <span className="muted-hint">声音已静音 · 点图片和按钮继续</span>}</section></div>;
}
