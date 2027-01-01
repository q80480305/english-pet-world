import { recoverBookPlaces, scoreBookAnswer } from './game/bookPractice.js';
import { BookCollection } from './game/BookCollection.jsx';
import { BookPlayer } from './game/Books.jsx';
import { bookModeName, chooseCourse, courseTitle, defaultVolumeId, initialCourse } from './content/curriculum/library.js';
import { activeBook } from './content/curriculum/books.js';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { preload } from 'react-dom';
import { assetUrl, petSpriteAsset } from './assets/manifest.js';
import { IslandSceneCanvas } from './game/IslandSceneCanvas.jsx';
import { PetArtwork } from './game/PetArtwork.jsx';
import { WardrobePage } from './game/WardrobePage.jsx';
import { PetPortrait } from './game/PetPortrait.jsx';
import CareOverlay from './game/CareOverlay.jsx';
import { ParentGate, ParentPage } from './game/Parents.jsx';
import { LessonOverlay } from './game/LessonOverlay.jsx';
import { AudioProvider } from './audio/audioProvider.js';
import { careActivities, demoCurriculum, getLessonQuestions } from './content/demoCurriculum.js';
import { PetDialogueDirector } from './game/dialogueSystem.js';
import { createPet, getPetNeedSummary, getPetMood, satisfyPetNeed, tickPetNeeds, choosePetCosmetic, removePetCosmetic, triggerDressUpInterest, PET_SPECIES } from './game/petSystem.js';
import { CARE_REWARD_COOLDOWN_MS, beginLearningSession, completeLesson, createInitialProgress, enqueueReviewVocabulary, findRelatedRetryQuestion, getDueReviewIds, getLearningSummary, grantCoins, markVocabularyIntroduced, recordAnswer } from './game/progressSystem.js';
import { answeredCount, createLessonSession, latestLessonSession, lessonPlaces, resumeLessonSession, saveLessonSession } from './game/lessonSession.js';
import { exportSave, getStorageHealth, loadGame, resetGameStorage, saveGame } from './persistence/storage.js';

import { CARE_CATEGORIES, careProducts, carePrompt, ownsProduct } from './game/shopCatalog.js';
import { ShopPage } from './game/ShopPage.jsx';

const NAV_ITEMS = [['home', '宠物屋', 'home'], ['learn', '学英语', 'learn'], ['shop', '小商店', 'shop'], ['wardrobe', '衣柜', 'wardrobe'], ['collection', '词卡', 'collection']];

function localDateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function initialSnapshot() {
  return {
    appVersion: 1, pets: [], activePetId: null,
    wallet: { coins: 0, earnedTotal: 0, spentTotal: 0, dayKey: null, todayEarned: 0 }, inventory: { items: [] },
    settings: { muted: false, volume: 0.85, speechRate: 0.88, chineseHints: true, invitesEnabled: true, reminderFrequency: 'normal', remindersEnabled: true, microphoneEnabled: false, dailyMinutes: 20, difficulty: 'normal' },
    dailySeconds: {},
    progress: createInitialProgress(), dialogueState: null,
    textbook: initialCourse({ books: [], publicProgress: {} }),
    firstVisitPending: true, lastActiveAt: Date.now(),
  };
}

function restorePreschool(session) {
  const lesson = demoCurriculum.lessons.find(item => item.id === session?.lessonId);
  if (!lesson) return null;
  const bank = getLessonQuestions(lesson.id);
  return resumeLessonSession(session, lesson, bank.length, bank.map(q => q.id));
}

function finishPreschool(snapshot, lesson, now) {
  const { progress, rewardCoins } = completeLesson(snapshot.progress, lesson, now);
  return {
    ...snapshot, progress: saveLessonSession(progress, null, { finished: true }),
    wallet: grantCoins(snapshot.wallet, rewardCoins, now).wallet,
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
  const lastSnapshotRef = useRef(null);
  const [saveAllowed, setSaveAllowed] = useState(false);
  const [page, setPage] = useState('home');
  const [invitedReview, setInvitedReview] = useState(false);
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
  const [speechFailed, setSpeechFailed] = useState(false);
  const [storageHealth, setStorageHealth] = useState(() => getStorageHealth());
  const audioRef = useRef(null);
  const directorRef = useRef(null);
  const toastTimerRef = useRef(null);
  const purchaseLockRef = useRef(false);
  const automaticInviteRef = useRef(false);
  const activityTrackingRef = useRef({ active: false, needsActive: false });
  const activePet = snapshot?.pets?.find((pet) => pet.id === snapshot.activePetId) || null;
  if (activePet && !onboarding && (page === 'home' || page === 'shop')) {
    preload(petSpriteAsset(activePet.species, 'happy'), { as: 'image', fetchPriority: 'low' });
  }
  const summary = useMemo(() => getLearningSummary(snapshot?.progress || createInitialProgress()), [snapshot?.progress]);
  const lesson = activity?.lessonId ? demoCurriculum.lessons.find((item) => item.id === activity.lessonId) : null;
  const allLessonQuestions = lesson ? getLessonQuestions(lesson.id) : [];
  const questions = activity?.questionIds
    ? activity.questionIds.map((id) => allLessonQuestions.find((item) => item.id === id)).filter(Boolean)
    : allLessonQuestions;
  const question = activity?.stage === 'question' ? questions[activity.questionIndex] : null;

  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    if (page !== 'learn') setInvitedReview(false);
    if (page === 'wardrobe') setToast('');
  }, [page, onboarding]);

  useEffect(() => {
    let mounted = true;
    loadGame().then((stored) => {
      if (!mounted) return;
      const defaults = initialSnapshot();
      const next = stored ? {
        ...defaults,
        ...stored,
        settings: {
          ...defaults.settings,
          ...(stored.settings || {}),
          difficulty: ['beginner', 'normal', 'advanced'].includes(stored.settings?.difficulty) ? stored.settings.difficulty : 'normal',
        },
        textbook: recoverBookPlaces(initialCourse(stored.textbook), stored.progress?.rewardedQuestionIds),
        dailySeconds: stored.dailySeconds || {},
        progress: { ...createInitialProgress(), ...(stored.progress || {}) },
      } : defaults;
      const resumedActivity = restorePreschool(next.progress.currentSession);
      if (window.location.hash === '#/textbooks') {
        if (!usesBook(next.textbook) || next.textbook.mode === 'extension') {
          next.textbook = chooseCourse(next.textbook, activeBook(next.textbook)?.textbookId || defaultVolumeId);
        }
        setPage('learn');
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } else if (resumedActivity && !usesBook(next.textbook)) {
        setActivity(resumedActivity);
        setPage('learn');
        next.progress = saveLessonSession(next.progress, createLessonSession(resumedActivity));
      }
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
  useEffect(() => { setSpeechFailed(false); }, [page, snapshot?.settings.muted]);

  useLayoutEffect(() => {
    if (!loaded || !snapshot || !saveAllowed) return undefined;
    const previous = lastSnapshotRef.current;
    lastSnapshotRef.current = snapshot;
    const flush = previous?.textbook !== snapshot.textbook ||
      previous?.progress.currentSession !== snapshot.progress.currentSession ||
      previous?.inventory !== snapshot.inventory || previous?.activePetId !== snapshot.activePetId;
    const persist = () => {
      saveGame(snapshot, { keepLatest: true, flush }).then(() => { setStorageHealth(getStorageHealth()); setSaveMessage(''); })
        .catch((error) => { setStorageHealth(getStorageHealth()); setSaveMessage(error.message); });
    };
    // Commit purchases and wardrobe changes before a timer tick can cancel them.
    if (previous && (flush || previous.wallet !== snapshot.wallet || previous.pets !== snapshot.pets)) {
      persist();
      return;
    }
    const timer = window.setTimeout(persist, 300);
    return () => window.clearTimeout(timer);
  }, [snapshot, loaded, saveAllowed]);

  useEffect(() => {
    activityTrackingRef.current = {
      active: Boolean(activePet && !onboarding && page !== 'parents' && page !== 'parentGate' && activity?.stage !== 'paused'),
      needsActive: Boolean(activePet && !onboarding && page === 'home' && !activity && !care),
    };
  }, [activePet?.id, activity?.stage, care, onboarding, page]);

  useEffect(() => {
    if (!loaded) return undefined;
    let previous = Date.now();
    let activeRemainder = 0;
    let needsRemainder = 0;
    const resetVisibleTime = () => { previous = Date.now(); };
    document.addEventListener('visibilitychange', resetVisibleTime);
    const timer = window.setInterval(() => {
      const now = Date.now();
      const elapsed = Math.max(0, now - previous);
      previous = now;
      if (document.visibilityState !== 'visible') return;
      if (activityTrackingRef.current.active) activeRemainder += elapsed;
      if (activityTrackingRef.current.needsActive) needsRemainder += elapsed;
      const activeSeconds = Math.floor(activeRemainder / 1000);
      const needsElapsed = needsRemainder >= 60_000 ? needsRemainder : 0;
      if (activeSeconds > 0 || needsElapsed > 0) {
        activeRemainder %= 1000;
        if (needsElapsed) needsRemainder %= 60_000;
        const dayKey = localDateKey(new Date(now));
        setSnapshot((current) => {
          if (!current) return current;
          return {
            ...current,
            dailySeconds: activeSeconds > 0
              ? { ...(current.dailySeconds || {}), [dayKey]: (Number(current.dailySeconds?.[dayKey]) || 0) + activeSeconds }
              : current.dailySeconds,
            pets: needsElapsed ? current.pets.map((pet) => pet.id === current.activePetId ? tickPetNeeds(pet, needsElapsed, { active: true, visible: true, now }) : pet) : current.pets,
          };
        });
      }
    }, 1000);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', resetVisibleTime); };
  }, [loaded]);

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
  const setLessonActivity = (nextActivity) => {
    const resolved = typeof nextActivity === 'function' ? nextActivity(activity) : nextActivity;
    setActivity(resolved);
    // The last correct answer is already saved. Pausing its feedback screen
    // must not recreate an unfinished lesson.
    if (resolved?.earned !== undefined) return;
    const session = createLessonSession(resolved);
    updateSnapshot(current => ({ ...current, progress: saveLessonSession(current.progress, session) }));
  };
  const speechTurn = useRef(0);
  const play = useCallback(async (text, options = {}) => {
    if (!text) return;
    const turn = ++speechTurn.current;
    setIsSpeaking(true);
    try {
      const result = await audioRef.current?.speak(text, options);
      if (turn === speechTurn.current && (result?.played || result?.fallback)) {
        setSpeechFailed(Boolean(result.fallback));
      }
      return result;
    } finally {
      if (turn === speechTurn.current) setIsSpeaking(false);
    }
  }, []);
  const stopVoice = useCallback(() => audioRef.current?.stop(), []);
  const saveTextbook = textbook => updateSnapshot({ textbook });
  const answerBookQuestion = session => {
    const now = Date.now();
    const result = scoreBookAnswer(snapshot, session, now);
    if (!result) return '';
    updateSnapshot(current => {
      if (current === snapshot) return result.snapshot;
      return scoreBookAnswer(current, session, now)?.snapshot || current;
    });
    return result.message;
  };
  const openTextbooks = () => {
    const state = snapshot.textbook;
    if (!usesBook(state) || state.mode === 'extension') {
      saveTextbook(chooseCourse(state, activeBook(state)?.textbookId || defaultVolumeId));
    }
    setInvitedReview(false);
    setPage('learn');
  };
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
      openDialogue(node);
    }
  };
  const askPet = () => {
    const book = usesBook(snapshot.textbook) ? activeBook(snapshot.textbook) : null;
    const node = directorRef.current?.getNext({
      pet: activePet, remindersEnabled: snapshot.settings.remindersEnabled,
      lessonCompleted: Boolean(book ? book.completed : snapshot.progress.lastLessonCompletedAt),
      reviewDue: book ? book.mistakes.some(i => i < book.completed) : getDueReviewIds(snapshot.progress).length > 0,
      now: Date.now(),
    });
    if (node) {
      updateSnapshot((current) => ({ ...current, dialogueState: directorRef.current.getState() }));
      openDialogue(node);
    } else openDialogue({ id: 'learning-invitation', trigger: 'learning_milestone', fallbackText: "Let's learn a new word!", options: [{ id: 'learn', fallbackText: 'Learn together', action: 'start_lesson' }, { id: 'review', fallbackText: 'Review a word', action: 'start_review' }, { id: 'later', fallbackText: 'Later', action: 'later' }], relatedVocabularyIds: [] });
  };

  const continueLesson = saved => {
    const resumed = restorePreschool(saved);
    if (!resumed) return false;
    if (resumed.stage === 'paused') resumed.stage = resumed.stageBeforePause;
    setLessonActivity(resumed);
    setPage('learn');
    const selectedLesson = demoCurriculum.lessons.find(item => item.id === resumed.lessonId);
    const bank = getLessonQuestions(resumed.lessonId);
    const id = resumed.questionIds?.[resumed.questionIndex];
    const current = id ? bank.find(q => q.id === id) : bank[resumed.questionIndex];
    play(resumed.stage === 'teaching' ? selectedLesson.teachingWords[resumed.wordIndex]?.en
      : resumed.answered ? resumed.feedback : current?.prompt.en);
    return true;
  };
  const startLesson = (lessonId) => {
    const selectedLesson = demoCurriculum.lessons.find((item) => item.id === lessonId);
    if (!selectedLesson) return;
    if (continueLesson(lessonPlaces(snapshot.progress)[lessonId])) return;
    const nextActivity = { kind: 'lesson', lessonId, stage: 'teaching', wordIndex: 0, questionIndex: 0, hinted: false, answered: false, feedback: '' };
    setActivity(nextActivity);
    updateSnapshot((current) => {
      const progress = markVocabularyIntroduced(beginLearningSession(current.progress), [selectedLesson.teachingWords[0]?.id].filter(Boolean));
      return { ...current, progress: saveLessonSession(progress, createLessonSession(nextActivity)) };
    });
    setPage('learn');
    play(selectedLesson.teachingWords[0]?.en);
  };
  const resumeLesson = () => continueLesson(latestLessonSession(snapshot.progress));
  const startReview = () => {
    const places = lessonPlaces(snapshot.progress);
    if (continueLesson(places.review)) return;
    const vocabularyId = getDueReviewIds(snapshot.progress)[0];
    if (!vocabularyId) return;
    const eligibleQuestions = demoCurriculum.questions.filter((item) => item.vocabularyIds?.includes(vocabularyId))
      .filter((item) => snapshot.progress.completedLessonIds.includes(item.lessonId) || places[item.lessonId]);
    const firstQuestion = eligibleQuestions[0];
    if (!firstQuestion) {
      notify('这个词的课堂练习暂时还没有可用题目。');
      return;
    }
    const selectedLesson = demoCurriculum.lessons.find((item) => item.id === firstQuestion.lessonId);
    const questionIds = eligibleQuestions.filter((item) => item.lessonId === selectedLesson.id).map((item) => item.id);
    const returnLessonId = latestLessonSession(snapshot.progress)?.lessonId;
    const reviewActivity = {
      kind: 'lesson',
      lessonId: selectedLesson.id,
      stage: 'question',
      wordIndex: 0,
      questionIndex: 0,
      hinted: false,
      answered: false,
      feedback: '',
      questionIds,
      reviewVocabularyId: vocabularyId,
      returnLessonId,
    };
    setActivity(reviewActivity);
    updateSnapshot((current) => ({
      ...current,
      progress: saveLessonSession(beginLearningSession(current.progress), createLessonSession(reviewActivity)),
    }));
    setPage('learn');
    play(firstQuestion.prompt.en);
  };
  const beginQuestions = () => {
    setLessonActivity((current) => ({ ...current, stage: 'question', questionIndex: 0, hinted: false, answered: false, feedback: '' }));
    if (questions[0]) play(questions[0].prompt.en);
  };
  const answerQuestion = (optionId) => {
    if (!question || activity.answered || !question.options.some(option => option.id === optionId)) return;
    const correct = optionId === question.correctOptionId;
    const finalAnswer = correct && !activity.reviewVocabularyId && activity.questionIndex === questions.length - 1;
    const now = Date.now();
    const reward = correct && !snapshot.progress.rewardedQuestionIds.includes(question.id)
      ? grantCoins(snapshot.wallet, question.rewardCoins || 1) : null;
    updateSnapshot((current) => {
      const progress = recordAnswer(current.progress, question, { correct, hinted: activity.hinted, selectedOption: question.options.find((option) => option.id === optionId), now });
      const baseReward = correct && !current.progress.rewardedQuestionIds.includes(question.id) ? question.rewardCoins || 1 : 0;
      const coinGrant = baseReward ? grantCoins(current.wallet, baseReward, now) : null;
      if (coinGrant?.earned) progress.rewardedQuestionIds.push(question.id);
      const answered = { ...current, progress, wallet: coinGrant?.wallet || current.wallet };
      return finalAnswer ? finishPreschool(answered, lesson, now) : answered;
    });
    if (correct) {
      if (activePet) updatePet(activePet.id, (pet) => ({ ...pet, animationState: question.action?.animationKey === 'sleep' ? 'sleep' : question.action?.animationKey === 'jump' ? 'play' : 'happy', lastInteractionAt: Date.now() }));
      const feedback = question.responseEn || 'Great job! You found it!';
      setLessonActivity((current) => ({ ...current, answered: true, feedback, wrongOptionId: undefined,
        ...(finalAnswer ? { earned: snapshot.progress.claimedLessonRewards.includes(lesson.id) ? 0 : lesson.rewardCoins } : {}),
        coinFeedback: reward?.earned ? '+' + reward.earned + ' 金币' : '本题已领过金币',
      }));
      play(feedback);
    } else {
      const feedback = 'Let’s try together!';
      const retryQuestion = findRelatedRetryQuestion(question, allLessonQuestions);
      setLessonActivity((current) => {
        const retry = { ...current, hinted: true, feedback, wrongOptionId: optionId };
        if (!retryQuestion) return retry;
        const currentQuestionIds = current.questionIds || getLessonQuestions(current.lessonId).map((item) => item.id);
        if (currentQuestionIds.slice(0, current.questionIndex + 1).includes(retryQuestion.id)) {
          return retry;
        }
        if (currentQuestionIds[current.questionIndex + 1] === retryQuestion.id) return retry;
        const nextQuestionIds = currentQuestionIds.filter((id) => id !== retryQuestion.id);
        nextQuestionIds.splice(Math.min(current.questionIndex + 1, nextQuestionIds.length), 0, retryQuestion.id);
        return { ...retry, questionIds: nextQuestionIds };
      });
      play(question.hint?.en || 'Good try! Listen again.', { rate: snapshot.settings.difficulty === 'beginner' ? 0.68 : 0.84 });
    }
  };
  const nextQuestion = () => {
    if (!activity?.answered) return;
    if (activity.questionIndex + 1 < questions.length) {
      const index = activity.questionIndex + 1;
      setLessonActivity((current) => ({ ...current, questionIndex: index, answered: false, hinted: false,
        feedback: '', wrongOptionId: undefined, coinFeedback: undefined }));
      play(questions[index].prompt.en);
      return;
    }
    if (activity.reviewVocabularyId) {
      const savedSession = lessonPlaces(snapshot.progress)[activity.returnLessonId];
      const restoredActivity = restorePreschool(savedSession);
      updateSnapshot((current) => ({
        ...current,
        progress: saveLessonSession(current.progress, createLessonSession(restoredActivity), { finished: true }),
      }));
      setActivity(restoredActivity);
      setPage('learn');
      notify(restoredActivity ? '复习完成，我们回到刚才的小课堂。' : '复习完成！');
      play('Great review!');
      return;
    }
    // Legacy saves could be sitting on the final feedback before completion.
    const earned = activity.earned ?? (snapshot.progress.claimedLessonRewards.includes(lesson.id) ? 0 : lesson.rewardCoins);
    if (activity.earned === undefined) updateSnapshot(current => finishPreschool(current, lesson, Date.now()));
    setActivity({ kind: 'lesson', lessonId: lesson.id, stage: 'reward', earned });
    if (activePet) updatePet(activePet.id, (pet) => ({ ...pet, animationState: 'celebrate', affection: Math.min(100, pet.affection + 5) }));
    play(earned ? 'Great learning! You earned coins!' : 'Great learning!');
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
    setLessonActivity((current) => current ? { ...current, stageBeforePause: current.stage, stage: 'paused' } : current);
  };
  const resumeActivity = () => setLessonActivity((current) => current ? { ...current, stage: current.stageBeforePause || 'teaching' } : current);
  const teachNextWord = () => {
    const index = activity.wordIndex + 1;
    if (index >= lesson.teachingWords.length) {
      beginQuestions();
      return;
    }
    const nextWord = lesson.teachingWords[index];
    setLessonActivity((current) => ({ ...current, wordIndex: index, hinted: false, answered: false, feedback: '' }));
    updateSnapshot((current) => ({
      ...current,
      progress: markVocabularyIntroduced(current.progress, [nextWord.id]),
    }));
    play(nextWord.en);
  };

  const startCare = (careId, productId) => {
    const item = careActivities.find((entry) => entry.id === careId);
    if (!item || !activePet) return;
    const preferred = careId === 'dressUp' ? activePet.equippedCosmetics?.at(-1) : snapshot.inventory.preferred?.[careId];
    setCare({ item, stage: 'teaching', wordIndex: 0, answered: false, hinted: false,
      productId: productId || preferred });
    setPage('home');
    play(item.line);
  };
  const answerCare = (assetKey) => {
    if (!care || care.stage !== 'question') return;
    if (assetKey !== care.item.correctAssetKey) {
      setCare((current) => ({ ...current, hinted: true, wrong: assetKey }));
      play(care.item.prompt, { rate: .72 });
      return;
    }
    updateSnapshot((current) => ({
      ...current,
      progress: enqueueReviewVocabulary(current.progress, care.item.relatedVocabularyIds, Date.now()),
    }));
    setCare((current) => ({ ...current, stage: 'action', answered: true }));
    const tool = careProducts(care.item.id, snapshot.inventory.items).find(t => t.id === care.productId);
    play(carePrompt(care.item, tool));
  };
  const finishCare = (product) => {
    if (care?.stage !== 'action' || !care.answered || !activePet) return;
    const owned = product && snapshot.inventory.items.includes(product.id) &&
      CARE_CATEGORIES[product.category]?.careId === care.item.id;
    const now = Date.now();
    const lastRewardAt = snapshot.progress.careRewardAt?.[care.item.id] || 0;
    const canEarnCoins = now - lastRewardAt >= CARE_REWARD_COOLDOWN_MS;
    const careGrant = canEarnCoins ? grantCoins(snapshot.wallet, 3, now) : null;
    updateSnapshot(current => {
      const pets = current.pets.map(pet => {
        if (pet.id !== activePet.id) return pet;
        const cared = satisfyPetNeed(pet, care.item.needType, now);
        if (owned && product.category === 'dress') cared.equippedCosmetics = [product.id];
        return cared;
      });
      const preferred = { ...current.inventory.preferred, [care.item.id]: owned ? product.id : null };
      const progress = current.progress;
      const eligible = now - (progress.careRewardAt?.[care.item.id] || 0) >= CARE_REWARD_COOLDOWN_MS;
      return { ...current, pets, inventory: { ...current.inventory, preferred },
        progress: eligible ? { ...progress, careRewardAt: { ...progress.careRewardAt, [care.item.id]: now } } : progress,
        wallet: eligible ? grantCoins(current.wallet, 3, now).wallet : current.wallet };
    });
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
      if (usesBook(snapshot.textbook)) {
        setInvitedReview(Boolean(activeBook(snapshot.textbook)?.completed));
        setPage('learn');
        return;
      }
      startReview(); return;
    }
    if (option.action === 'start_lesson') {
      if (usesBook(snapshot.textbook)) { setPage('learn'); return; }
      if (resumeLesson()) return;
      const target = demoCurriculum.lessons.find((item) => !snapshot.progress.completedLessonIds.includes(item.id)) || demoCurriculum.lessons[0];
      startLesson(target.id);
    }
  };

  const purchase = (item) => {
    if (purchaseLockRef.current) return;
    const alreadyOwned = ownsProduct(item, snapshot.inventory.items, snapshot.pets);
    if (alreadyOwned) { notify('这个物品已经在宠物屋啦。'); return; }
    if (snapshot.wallet.coins < item.price) { notify('金币还不够，完成一节小课可以得到金币。'); return; }
    purchaseLockRef.current = true;
    updateSnapshot((current) => {
      const nowOwned = ownsProduct(item, current.inventory.items, current.pets);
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
  const useProduct = (item) => {
    if (!ownsProduct(item, snapshot.inventory.items, snapshot.pets)) return;
    if (item.category === 'pet') {
      const pet = snapshot.pets.find(p => p.species === item.petSpecies);
      updateSnapshot({ activePetId: pet.id });
      setPage('home');
      return;
    }
    startCare(CARE_CATEGORIES[item.category].careId, item.id);
  };
  const equip = (item) => {
    if (!activePet || (item && !snapshot.inventory.items.includes(item.id))) return;
    updatePet(activePet.id, (pet) => item ? choosePetCosmetic(pet, item.id) : removePetCosmetic(pet));
    if (item) play(item.name);
  };
  const toggleSetting = (key, value) => updateSnapshot((current) => {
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
    try {
      await resetGameStorage({ confirmed: true });
    } catch {
      notify('重置失败，请稍后再试。');
      return;
    }
    const fresh = initialSnapshot();
    directorRef.current = new PetDialogueDirector({ settings: fresh.settings });
    automaticInviteRef.current = false;
    setSnapshot(fresh);
    setActivity(null);
    setCare(null);
    setDialogue(null);
    setSelectedSpecies('puppy');
    setCollectionFilter('all');
    setShopCategory('all');
    setPage('home');
    setParentUnlocked(false);
    setOnboarding('welcome');
    setSaveAllowed(true);
  };

  if (!loaded) return <div className="loading-screen"><div className="loading-orbit"><span>🐾</span></div><p>小伙伴正在准备游戏…</p></div>;
  const voiceUnavailable = speechFailed || audioRef.current?.isAvailable() === false;
  // A temporary device failure must never change the family's saved preference.
  const lessonSettings = voiceUnavailable ? { ...snapshot.settings, muted: true } : snapshot.settings;
  const sceneStyle = { '--island-scene': `url("${import.meta.env.BASE_URL}assets/scenes/island-plaza.svg")` };
  const currentBook = usesBook(snapshot.textbook) && snapshot.textbook.mode !== 'extension' ? activeBook(snapshot.textbook) : null;
  if (onboarding && page === 'home') return <WelcomeScreen book={currentBook} onBooks={openTextbooks} onboarding={onboarding} selectedSpecies={selectedSpecies} setSelectedSpecies={setSelectedSpecies} onStart={() => setOnboarding('petSelect')} onAdopt={finishOnboarding} onParent={openParent} onSpeak={play} sceneStyle={sceneStyle} />;

  return <div className={'app-shell app-page-' + page} style={sceneStyle}>
    {!onboarding && <aside className="sidebar">
      <div className="brand-mark"><span className="brand-paw">🐾</span><div><strong>萌宠乐园</strong><small>ENGLISH PET WORLD</small></div></div>
      <div className="sidebar-pet"><PetPortrait pet={activePet} state="idle" /><div><strong>{activePet?.name}</strong><small>{PET_SPECIES[activePet?.species]?.name}</small></div></div>
      <nav aria-label="主导航">{NAV_ITEMS.map(([id, label, icon]) => <button key={id} className={'nav-button ' + (page === id ? 'active' : '')} onClick={() => setPage(id)}><Icon name={icon} /><span>{label}</span></button>)}</nav>
      <button className="parent-nav" onClick={openParent}><Icon name="parents" /><span>家长区</span></button>
      <div className="sidebar-note"><span>🌱</span><p>慢慢来，每个<br />新词都值得庆祝。</p></div>
    </aside>}
    <main className="main-area">
      {page !== 'home' && !activity && !care && !dialogue && <div className={'page-world-scene scene-' + page} aria-hidden="true"><IslandSceneCanvas className="page-world-canvas" variant={page === 'learn' ? 'learn' : page === 'shop' ? 'shop' : page === 'wardrobe' ? 'wardrobe' : page === 'collection' ? 'plaza' : 'room'} /></div>}
      {onboarding && (page === 'learn' || page === 'collection') && <div className="book-guest-nav">
        <button onClick={() => setPage('home')}>← 返回首页</button>
        <span className="coin-pill" aria-label={snapshot.wallet.coins + ' 金币'}>
          <img src={assetUrl('coin')} alt="" />{snapshot.wallet.coins}
        </span>
        <button onClick={openParent}>家长入口</button>
      </div>}
      {!onboarding && <header className="topbar">
        {page === 'wardrobe' ? <h1 className="wardrobe-heading">小伙伴衣柜</h1> : <>
        <div className="mobile-brand"><span>🐾</span><strong>萌宠乐园</strong></div>
        <div className="course-status"><span className="status-dot" />{courseLabel(snapshot.textbook)} <span className="demo-pill">{usesBook(snapshot.textbook) ? '独立进度' : '原创启蒙'}</span></div>
        </>}
        <div className="top-actions">
          <button className="coin-pill" aria-label={'商店，' + snapshot.wallet.coins + ' 金币'} onClick={() => setPage('shop')}><img src={assetUrl('coin')} alt="" />{snapshot.wallet.coins}</button>
          <button className={'sound-toggle ' + (snapshot.settings.muted ? 'muted' : '')} aria-label={snapshot.settings.muted ? '打开声音' : '静音'} onClick={() => toggleSetting('muted', !snapshot.settings.muted)}><Icon name={snapshot.settings.muted ? 'pause' : 'speaker'} /></button>
          {page === 'home' && <button className="home-settings" onClick={openParent}><span aria-hidden="true">⚙</span>设置</button>}
        </div>
      </header>}
      {page === 'home' && <HomePage textbook={snapshot.textbook} pet={activePet} pets={snapshot.pets} wallet={snapshot.wallet} progress={snapshot.progress} summary={summary} showScene={!activity && !care && !dialogue} onSwitchPet={(id) => updateSnapshot((current) => ({ ...current, activePetId: id }))} onCare={startCare} onLearn={askPet} onBooks={openTextbooks} onGo={setPage} onParent={openParent} onSpeak={lessonSettings.muted ? null : play} />}
      {page === 'learn' && usesBook(snapshot.textbook) && <BookPlayer voiceUnavailable={voiceUnavailable} onCorrect={answerBookQuestion} reviewOnly={invitedReview} onEndReview={() => setInvitedReview(false)} state={snapshot.textbook} save={saveTextbook} play={play} onStop={stopVoice} settings={snapshot.settings} pet={activePet} onExtension={setPage} />}
      {page === 'learn' && !usesBook(snapshot.textbook) && <LearnPage onBooks={openTextbooks} progress={snapshot.progress} onStartLesson={startLesson} onResumeLesson={resumeLesson} onReview={startReview} />}
      {page === 'shop' && <ShopPage coins={snapshot.wallet.coins} inventory={snapshot.inventory.items} pets={snapshot.pets}
        activePet={activePet} category={shopCategory} setCategory={setShopCategory} onBuy={purchase} onUse={useProduct} onSpeak={play} />}
      {page === 'wardrobe' && <WardrobePage pet={activePet} pets={snapshot.pets} inventory={snapshot.inventory.items} settings={snapshot.settings}
        onChange={equip} onSpeak={play} onTry={() => startCare('dressUp')}
        onShop={() => { setShopCategory('dress'); setPage('shop'); }} onSwitchPet={(id) => updateSnapshot((current) => ({ ...current, activePetId: id }))} />}
      {page === 'collection' && currentBook && <BookCollection book={currentBook} review={snapshot.textbook.mode === 'review'}
        hints={snapshot.settings.chineseHints !== false} play={lessonSettings.muted ? null : play} onLearn={() => setPage('learn')} />}
      {page === 'collection' && !currentBook && <CollectionPage progress={snapshot.progress} filter={collectionFilter} setFilter={setCollectionFilter} onSpeak={(word) => play(word)} />}
      {page === 'parentGate' && <ParentGate guest={Boolean(onboarding)} answer={parentAnswer} setAnswer={setParentAnswer} onUnlock={() => setParentUnlocked(true)} unlocked={parentUnlocked} onBack={() => setPage('home')} onEnter={() => setPage('parents')} />}
      {page === 'parents' && parentUnlocked && <ParentPage guest={Boolean(onboarding)} onTextbook={saveTextbook} snapshot={snapshot} summary={summary} storageHealth={storageHealth} saveMessage={saveMessage} onSetting={toggleSetting} onExport={exportProgress} onReset={resetProgress} onBack={() => setPage('home')} />}
      {page === 'parents' && !parentUnlocked && <ParentGate guest={Boolean(onboarding)} answer={parentAnswer} setAnswer={setParentAnswer} onUnlock={() => setParentUnlocked(true)} unlocked={false} onBack={() => setPage('home')} onEnter={() => setPage('parents')} />}
    </main>
    {!onboarding && <nav className="mobile-nav" aria-label="主导航">
      {NAV_ITEMS.map(([id, label, icon]) => <button key={id} className={page === id ? 'active' : ''} onClick={() => setPage(id)}><Icon name={icon} size={21} /><span>{label}</span></button>)}
      <button className={page === 'parents' || page === 'parentGate' ? 'active' : ''} onClick={openParent}><Icon name="parents" size={21} /><span>家长</span></button>
    </nav>}
      {activity && <LessonOverlay activity={activity} lesson={lesson} question={question} questionCount={questions.length} settings={lessonSettings} pet={activePet} onPlay={play} onBeginQuestions={beginQuestions} onAnswer={answerQuestion} onNext={nextQuestion} onClose={endActivity} onPause={pauseActivity} onResume={resumeActivity} onTeachNext={teachNextWord} onHint={() => { setLessonActivity((current) => ({ ...current, hinted: true })); play(question?.prompt.en, { rate: snapshot.settings.difficulty === 'beginner' ? 0.68 : 0.84 }); }} onToggleMute={voiceUnavailable ? undefined : () => toggleSetting('muted', !snapshot.settings.muted)} speaking={isSpeaking} />}
    {care && <CareOverlay care={care} inventory={snapshot.inventory.items} pet={activePet} settings={lessonSettings} onPlay={play} onClose={() => { stopVoice(); setCare(null); }} onAnswer={answerCare} onContinueTeaching={() => { const index = care.wordIndex + 1; if (index >= care.item.teachIds.length) { setCare((current) => ({ ...current, stage: 'question' })); play(care.item.prompt); } else { setCare((current) => ({ ...current, wordIndex: index })); play(demoCurriculum.vocabulary[care.item.teachIds[index]]?.en); } }} onFinish={finishCare} onRepeat={() => play(care.item.prompt)} />}
    {dialogue && <DialogueOverlay node={dialogue} pet={activePet} muted={lessonSettings.muted} onPlay={play} onChoose={handleDialogue} onClose={() => { setDialogue(null); audioRef.current?.stop(); }} />}
    {toast && <div className="toast" role="status">{toast}</div>}
  </div>;
}

function courseLabel(state) {
  if (state?.mode === 'extension') return '宠物拓展';
  if (!usesBook(state)) return '学前听说预备';
  return state?.mode === 'review' ? '教材复习' : bookModeName(activeBook(state));
}

function usesBook(state) {
  if (state?.mode === 'preschool') return false;
  return Boolean(activeBook(state)) || state?.mode === 'extension';
}

function WelcomeScreen({ book, onBooks, onboarding, selectedSpecies, setSelectedSpecies, onStart, onAdopt, onParent, onSpeak, sceneStyle }) {
  const [greeting, setGreeting] = useState(0);
  const selected = PET_SPECIES[selectedSpecies];
  if (onboarding === 'welcome') {
    for (const pet of Object.values(PET_SPECIES)) {
      const pose = selectedSpecies === pet.id ? 'happy' : 'idle';
      preload(petSpriteAsset(pet.id, pose), { as: 'image', fetchPriority: 'low' });
    }
  }

  return (
    <div className="welcome-screen" style={sceneStyle}>
      <IslandSceneCanvas className="welcome-scene-layer" species={selectedSpecies} state="happy" label="海岛乐园和萌宠" />
      {onboarding === 'welcome' && <button className="welcome-books" onClick={onBooks}><Icon name="learn" /> 新教材课堂</button>}
      <button className="welcome-parent" onClick={onParent}>
        <Icon name="parents" />家长入口
      </button>
      <div className="welcome-content">
        <div className="welcome-copy">
          <div className="eyebrow"><span />PLAY · LISTEN · GROW</div>
          <h1>英语萌宠<br /><em>乐园</em></h1>
          <p>{book ? book.metadata.title + ' · ' + book.metadata.bookLevel : '和小伙伴一起，听见第一个英语词。'}</p>
          <div className="welcome-badges">
            <span>🎧 先听一听</span>
            <span>🧸 再玩一玩</span>
            <span>🌱 慢慢长大</span>
          </div>
        </div>
        <div className="welcome-art">
          <PetPortrait pet={{ species: selectedSpecies }} state="happy" className="welcome-art-pet"
            label={selected.zhName} motion={{ scene: 'welcome', action: 'happy', sequence: greeting }} />
          <div className="speech-pop">Hello! {onboarding !== 'welcome' && 'I’m ' + selected.name + '!'} <span>👋</span></div>
        </div>
      </div>
      {onboarding === 'welcome' ? (
        <button className="primary-button welcome-start" onClick={onStart}>
          开始玩 <span>→</span>
        </button>
      ) : (
        <section className="adopt-panel">
          <div className="adopt-heading">
            <span aria-hidden="true">♥</span>
            <div>
              <h2>选一位小伙伴</h2>
              <p aria-live="polite">{selected.name} · {selected.personality}</p>
            </div>
          </div>
          <div className="species-grid">
            {Object.values(PET_SPECIES).map((pet) => (
              <button
                key={pet.id}
                aria-pressed={selectedSpecies === pet.id}
                className={'species-card ' + (selectedSpecies === pet.id ? 'selected' : '')}
                onClick={() => {
                  setSelectedSpecies(pet.id);
                  setGreeting(n => n + 1);
                  onSpeak(pet.name);
                }}
              >
                <PetImage pet={pet} state={selectedSpecies === pet.id ? 'happy' : 'idle'} />
                <strong>{pet.name}</strong>
                <small>{pet.zhName}</small>
              </button>
            ))}
          </div>
          <button className="primary-button adopt-button" onClick={() => onAdopt(selectedSpecies)}>
            和它一起开始 <span>→</span>
          </button>
        </section>
      )}
      <div className="welcome-footer">
        <span>{book ? courseTitle(book.lessons[book.completed] || book.lessons[0]) : '新教材课堂 · 四套教材八册'}</span>
      </div>
    </div>
  );
}

function HomePet({ pet }) {
  const [stroke, setStroke] = useState(null);
  const [heart, setHeart] = useState(false);
  useEffect(() => {
    if (!stroke) return;
    const timeout = window.setTimeout(() => setHeart(false), 1400);
    return () => window.clearTimeout(timeout);
  }, [stroke]);

  function greet(e) {
    // The pet may be standing to either side of the middle of the island.
    const feet = e.currentTarget.querySelector('[data-renderer] .pet-contact');
    const bounds = (feet || e.currentTarget).getBoundingClientRect();
    const direction = e.detail && e.clientX < bounds.left + bounds.width/2 ? -1 : 1;
    setStroke(last => ({ direction, sequence: (last?.sequence || 0) + 1 }));
    setHeart(true);
  }
  // A saved care result describes the last interaction. The island pet is
  // free to wander again, even after the user has put it to bed.
  return <button type="button" className="home-world-pet" aria-label={'摸摸' + pet.name}
    title={'摸摸' + pet.name} onClick={greet}>
    <PetPortrait pet={pet} state={heart ? 'happy' : 'idle'}
      motion={{ scene: 'home', action: stroke ? 'pet' : undefined, ...stroke }} />
    {heart && <span key={stroke.sequence} className="pet-stroke" aria-hidden="true">♥</span>}
    {!heart && <span className="pet-touch-hint" aria-hidden="true">摸摸我</span>}
  </button>;
}

function HomePage({ textbook, pet, pets, wallet, progress, summary, showScene = true, onSwitchPet, onCare, onLearn, onBooks, onGo, onParent, onSpeak }) {
  const labels = { hunger: ['food', '饥饿'], cleanliness: ['clean', '洁净'], play: ['play', '游玩'], energy: ['energy', '精力'], connection: ['connection', '陪伴'], dressUp: ['dress', '装扮'] };
  const needs = getPetNeedSummary(pet);
  const low = needs.find((need) => need.band === 'gentle_reminder' || need.band === 'needs_attention');
  const invitation = low && careActivities.find((item) => item.needType === low.type);
  const book = usesBook(textbook) && textbook.mode !== 'extension' ? activeBook(textbook) : null;
  const heading = courseLabel(textbook);
  const upcoming = book && (textbook.mode === 'review' ? book.lessons[0] : book.lessons[book.completed]);
  const next = demoCurriculum.lessons.find((item) => !progress.completedLessonIds.includes(item.id)) || demoCurriculum.lessons[0];

  return (
    <div className="page home-page">
      <section className="home-world" aria-label="萌宠海岛">
        {showScene && <IslandSceneCanvas className="home-world-scene" species={pet?.species} state={pet?.animationState || 'idle'} label="海岛乐园" variant="home" />}
        <div className="home-world-top">
          <div className="home-player-chip">
            <PetPortrait pet={pet} state="idle" />
            <span><strong>{pet?.name}</strong><small>⭐ Lv.1</small></span>
          </div>
        </div>
        <div className="home-world-title"><strong>英语萌宠乐园</strong><small>English Pet World</small></div>
        <div className="home-world-callout"><span>🐾</span><span>点一点，摸摸{pet?.name}</span></div>
        {showScene && pet && <HomePet key={pet.id} pet={pet} />}
        <button className="home-world-bubble" onClick={() => {
          if (onSpeak) onSpeak(invitation?.line || 'Can we learn together?');
          else if (invitation) onCare(invitation.id);
          else onGo('learn');
        }}>
          <span>{invitation?.line || 'Can we learn together?'}</span>
          <small>{onSpeak ? '点我听一听　🔊' : invitation ? '去照顾 →' : '一起学习 →'}</small>
        </button>
        <nav className="home-world-actions" aria-label="快捷活动">
          <button className="world-action-study" onClick={() => onGo('learn')}><Icon name="learn" size={25} /><span>{book ? '教材' : '学习'}</span></button>
          <button className="world-action-care" onClick={() => onCare('hunger')}><Icon name="feed" size={25} /><span>喂食</span></button>
          <button className="world-action-play" onClick={() => onCare('play')}><Icon name="play" size={25} /><span>玩耍</span></button>
          <button className="world-action-dress" onClick={() => onGo('wardrobe')}><Icon name="dress" size={25} /><span>装扮</span></button>
          <button className="world-action-shop" onClick={() => onGo('shop')}><Icon name="shop" size={25} /><span>商店</span></button>
        </nav>
      </section>

      <section className="home-dashboard">
        <div className="home-dashboard-main">
          <section className="learn-card">
            <div className="learn-card-top"><div className="learn-icon"><Icon name="learn" size={20} /></div><span>LET’S LEARN</span><div className="progress-mini">{book ? book.completed + "/" + book.lessons.length : usesBook(textbook) ? heading : progress.completedLessonIds.length + "/" + demoCurriculum.lessons.length}</div></div>
            <h2>{book ? book.metadata.title + ' · ' + book.metadata.bookLevel : heading}</h2>
            <p>{book ? upcoming ? courseTitle(upcoming) : '主课已完成 · 练习与复习' : usesBook(textbook) ? '独立练习' : next.titleZh + ' · 约 5 分钟'}</p>
            <button className="learn-cta" onClick={() => onGo('learn')}>{book ? '进入教材课堂' : '开始小课堂'} <span>→</span></button>
            {!book && <button className="home-book-link" onClick={onBooks}>打开新教材课堂 →</button>}
            <div className="learn-dots">{!usesBook(textbook) && demoCurriculum.lessons.map((item, index) => <span key={item.id} className={progress.completedLessonIds.includes(item.id) ? 'done' : index === progress.completedLessonIds.length ? 'current' : ''} />)}</div>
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

      <section className="bottom-strip">
        <div className="pet-switcher">
          <span className="strip-label">我的伙伴</span>
          {pets.map((item) => <button key={item.id} className={item.id === pet?.id ? 'chosen' : ''} onClick={() => onSwitchPet(item.id)}><PetPortrait pet={item} state="idle" /></button>)}
          <button className="add-pet" aria-label="去商店找新伙伴" onClick={() => onGo('shop')}>+</button>
        </div>
        <button className="progress-link" onClick={onParent}><span className="progress-star">✦</span><span><small>我的学习旅程</small><strong>{book ? '本册已学 ' + book.completed + ' 课' : summary.mastered + ' 个词已经掌握'}</strong></span><b>→</b></button>
      </section>
    </div>
  );
}
function LearnPage({ onBooks, progress, onStartLesson, onResumeLesson, onReview }) {
  const due = getDueReviewIds(progress);
  const places = lessonPlaces(progress);
  const latest = latestLessonSession(progress);
  const lessons = demoCurriculum.lessons;
  const total = lessons.reduce((n, lesson) => n + lesson.questionIds.length, 0);
  const answered = lessons.reduce((n, lesson) => n + (progress.completedLessonIds.includes(lesson.id)
    ? lesson.questionIds.length : answeredCount(places[lesson.id])), 0);
  return <div className="page learning-page">
    <button className="book-action to-textbooks" onClick={onBooks}>新教材课堂 · 四套教材八册 →</button>
    <div className="page-heading">
      <div><div className="eyebrow">A SMALL STEP EVERY DAY <span /></div>
        <h1>英语小课堂</h1><p>先听一听、看一看，再和小伙伴一起答题。</p>
      </div>
      <div className="learning-progress-badge">
        <strong>{progress.completedLessonIds.length}</strong><span>/ {lessons.length} 课完成</span>
      </div>
    </div>
    <section className="course-meter" aria-label="启蒙课进度">
      <div><strong>已完成 {answered} / {total} 题</strong><span>未完成 {total - answered} 题</span></div>
      <progress value={answered} max={total} aria-label="启蒙课已完成题数" />
      {latest && !latest.reviewVocabularyId && <button className="course-continue" onClick={onResumeLesson}>
        <span>继续上次的小课堂 · {lessons.find(l => l.id === latest.lessonId)?.titleZh}</span><b>继续 →</b>
      </button>}
    </section>
    <div className="curriculum-warning"><span>🌱</span><div><strong>学前听说预备 · 原创启蒙</strong>
      <p>听声音，找图片，和小伙伴一起开口说。</p></div><span className="demo-pill">启蒙</span>
    </div>
    {(due.length > 0 || places.review) && <button className="review-banner" onClick={onReview}>
      <span>🔁</span><div><strong>有几个旧词想和你再见面</strong>
        <small>{places.review ? '已复习 ' + answeredCount(places.review) + ' / ' + places.review.questionIds.length + ' 题'
          : due.length + ' 个词可以轻松复习'}</small>
      </div><b>{places.review ? '继续复习' : '开始复习'} →</b>
    </button>}
    <div className="unit-heading"><div><span>UNIT 01</span><h2>Hello, Little World!</h2><p>你好，小小世界</p></div><div className="unit-sprout">🌿</div></div>
    <div className="lesson-list">{lessons.map((item, index) => {
      const done = progress.completedLessonIds.includes(item.id);
      const locked = !done && index > progress.completedLessonIds.length;
      const saved = places[item.id];
      const count = answeredCount(saved);
      const length = saved?.questionIds?.length || item.questionIds.length;
      return <article key={item.id} className={'lesson-row ' + (done ? 'complete ' : '') + (locked ? 'locked' : '')}>
        <div className="lesson-number">{done ? '✓' : String(index + 1).padStart(2, '0')}</div>
        <div className="lesson-art"><img src={assetUrl(item.assetKey)} alt="" /></div>
        <div className="lesson-copy">
          <span>LESSON {String(index + 1).padStart(2, '0')} · {item.estimatedMinutes} 分钟</span>
          <h3>{item.titleZh}</h3>
          <p>{item.title} · {item.newVocabularyIds.length} 个新词</p>
          <p className="course-status-line">{done ? '已完成' : saved ? '进行中' : '未完成'} · {done ? item.questionIds.length : count} / {item.questionIds.length} 题</p>
          {saved && done && <p>复习 {count} / {length} 题</p>}
        </div>
        <div className="lesson-word-preview">{item.teachingWords.slice(0, 3).map(word =>
          <img key={word.id} src={assetUrl(word.assetKey)} title={word.en} alt="" />)}</div>
        <button disabled={locked} onClick={() => onStartLesson(item.id)}>
          {locked ? '未解锁' : saved ? '继续' : done ? '再玩一次' : '开始'} <span>→</span>
        </button>
      </article>;
    })}</div>
    <p className="lesson-footnote">学前练习单独记录 · 家长区可切换教材</p>
  </div>;
}

function CollectionPage({ progress, filter, setFilter, onSpeak }) {
  const learned = new Set(Object.keys(progress.vocabulary || {}));
  const words = Object.values(demoCurriculum.vocabulary).filter((word) => filter === 'all' || (filter === 'learned' ? learned.has(word.id) : !learned.has(word.id)));
  return <div className="page collection-page"><div className="page-heading"><div><div className="eyebrow">WORDS WE HAVE MET <span /></div><h1>我的词卡花园</h1><p>点一点图片，听听这个词怎么说。</p></div><div className="learning-progress-badge"><strong>{learned.size}</strong><span>个词见过面</span></div></div><div className="shop-tabs"><button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>全部词卡</button><button className={filter === 'learned' ? 'active' : ''} onClick={() => setFilter('learned')}>见过的词</button><button className={filter === 'new' ? 'active' : ''} onClick={() => setFilter('new')}>还没遇见</button></div><div className="word-grid">{words.map((word) => <button key={word.id} className={'word-card ' + (learned.has(word.id) ? 'learned' : '')} onClick={() => onSpeak(word.en)}><div><img src={assetUrl(word.assetKey)} alt="" />{learned.has(word.id) && <span className="learned-check">✓</span>}</div><strong>{word.en}</strong><small>{word.zh}</small><span className="word-sound">▶ 听一听</span></button>)}</div><p className="lesson-footnote">学前与宠物拓展词卡 · 不影响教材进度</p></div>;
}

function DialogueOverlay({ node, pet, muted, onPlay, onChoose, onClose }) {
  const sleepy = node.needType === 'energy' || node.animationKey?.includes('sleep');
  const state = sleepy ? 'sleep' : node.animationKey === 'celebrate' ? 'celebrate'
    : node.animationKey === 'show_ball' ? 'play' : 'happy';
  const action = sleepy ? 'sleep' : state === 'play' ? 'play' : node.animationKey === 'curious' ? undefined : 'happy';
  return <div className="dialogue-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant="home" /></div><section className="dialogue-card"><button className="dialogue-close" onClick={onClose}>×</button>
    <div className="dialogue-pet">
      <PetPortrait pet={pet} state={state} motion={{ scene: 'dialogue', action, sequence: node.id }} />
      <span aria-hidden="true">✦</span>
    </div>
    <div className="dialogue-copy"><span className="mini-kicker">{node.needType ? 'A LITTLE REQUEST' : 'YOUR PET SAYS'}</span><h2>{node.fallbackText}</h2>{node.zhHint && <p>{node.zhHint}</p>}{!muted && <button className="dialogue-repeat" onClick={() => onPlay(node.fallbackText, { rate: 0.72 })}><Icon name="speaker" />再听一次 · 慢一点</button>}</div><div className="dialogue-options">{node.options?.map((option) => <button key={option.id} className={option.action === 'later' ? 'later-option' : ''} onClick={() => onChoose(option)}>{option.action === 'accept' || option.action === 'start_lesson' ? <span className="option-heart">♡</span> : null}{option.fallbackText}<b>→</b></button>)}</div><small className="dialogue-footer">可以一起玩，也可以等一会儿</small>{muted && <span className="muted-hint">可以点图片和按钮继续</span>}</section></div>;
}
