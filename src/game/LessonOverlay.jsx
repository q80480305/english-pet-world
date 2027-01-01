import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { assetUrl } from '../assets/manifest.js';
import { IslandSceneCanvas } from './IslandSceneCanvas.jsx';
import { PetPortrait } from './PetPortrait.jsx';
import { answeredCount } from './lessonSession.js';
import { RetryGuide } from './RetryGuide.jsx';
import './lessonStage.css';

const questionTypeLabel = {
  listen_pick: 'LISTEN & PICK', look_listen: 'LOOK & LISTEN', find_it: 'FIND IT',
  match: 'MATCH', odd_one_out: 'ODD ONE OUT', count_choose: 'COUNT & CHOOSE',
  sort: 'SORT', sentence_builder: 'SENTENCE BUILDER', phonics_sound: 'SOUND PLAY',
  story_check: 'STORY CHECK', action_game: 'ACTION GAME', speak_repeat: 'SPEAK & REPEAT',
};

function SoundIcon() {
  return <img className="lesson-sound-icon" src={assetUrl('icon.speaker')} alt="" />;
}

function LessonHeader({ activity, lesson, questionCount, onClose, onPause, onToggleMute, muted, questionMode }) {
  const total = questionMode ? questionCount : lesson.teachingWords.length;
  const cursor = questionMode ? activity.questionIndex + 1 : activity.wordIndex + 1;
  const completed = answeredCount(activity);
  return (
    <header className="lesson-top">
      <button className="overlay-close" onClick={onClose} aria-label="退出课堂">×</button>
      <div className="lesson-header-center lesson-progress-label">
        <span className="lesson-breadcrumb">{lesson.titleZh}</span>
        {questionMode ? <strong className="lesson-answer-count" aria-live="polite">
          <span>已完成 {completed} 题</span><span>未完成 {total - completed} 题</span>
        </strong> : <strong>先认识新朋友</strong>}
        <span className="lesson-count-pill" aria-label={'第 ' + cursor + ' 项，共 ' + total + ' 项'}>{cursor}<i>/</i>{total}</span>
      </div>
      <div className="lesson-tools">
        {onToggleMute && <button className="audio-round" onClick={onToggleMute} aria-label={muted ? '打开声音' : '静音'}><SoundIcon /></button>}
        <button className="audio-round" onClick={onPause} aria-label="暂停课堂"><span className="pause-glyph">Ⅱ</span></button>
      </div>
    </header>
  );
}

function PetSidekick({ pet, state, english, chinese, onPlay, action, sequence, muted }) {
  return (
    <aside className="lesson-pet-side">
      <div className="lesson-speech-bubble">
        <span className="speech-eyebrow">YOUR FRIEND SAYS</span>
        <strong>{english}</strong>
        {chinese && <small>{chinese}</small>}
        {!muted && <button className="speech-repeat" onClick={() => onPlay(english)} aria-label="播放小伙伴的话"><SoundIcon /></button>}
      </div>
      <div className="lesson-pet-ground"><i /><PetPortrait pet={pet} state={state}
        motion={{ scene: 'lesson', action: action || (state === 'happy' ? 'happy' : undefined), sequence }}
        className="lesson-pet-art" label={pet?.name || '小伙伴'} /></div>
      <span className="pet-name-tag">{pet?.name || 'Puppy'} <b>♥</b></span>
    </aside>
  );
}

function LessonDots({ total, current }) {
  return <div className="lesson-dots" aria-label={'第 ' + (current + 1) + ' 项，共 ' + total + ' 项'}>{Array.from({ length: total }, (_, index) => <i key={index} className={index < current ? 'done' : index === current ? 'active' : ''} />)}</div>;
}

export function LessonOverlay({ activity, lesson, question, questionCount, settings = {}, pet, onPlay, onAnswer, onNext, onClose, onPause, onResume, onTeachNext, onHint, onToggleMute, speaking }) {
  const [matchReady, setMatchReady] = useState(false);
  const [micState, setMicState] = useState('idle');
  const [micError, setMicError] = useState('');
  const micStreamRef = useRef(null);
  const audioContextRef = useRef(null);
  const frameRef = useRef(0);
  const micTimeoutRef = useRef(0);
  const questionPanel = useRef(null);

  useLayoutEffect(() => {
    const panel = questionPanel.current;
    if (!panel) return;
    // Portrait scrolls the overlay. In landscape only the question panel scrolls.
    panel.scrollTop = 0;
    panel.closest('.lesson-backdrop').scrollTop = 0;
  }, [question?.id]);

  useLayoutEffect(() => {
    const panel = questionPanel.current;
    if (!panel || (!activity.answered && !activity.hinted)) return;
    const feedback = panel.querySelector(activity.answered ? '.question-bottom' : '.retry-guide');
    const reveal = () => feedback?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    reveal();
    window.addEventListener('resize', reveal);
    return () => window.removeEventListener('resize', reveal);
  }, [question?.id, activity.answered, activity.hinted, activity.wrongOptionId, settings.muted]);

  useEffect(() => {
    setMatchReady(false);
    setMicState('idle');
    setMicError('');
    stopMicrophone();
  }, [question?.id]);

  useEffect(() => () => stopMicrophone(), []);

  function stopMicrophone() {
    if (typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(frameRef.current);
    window.clearTimeout(micTimeoutRef.current);
    if (micStreamRef.current) {
      for (const track of micStreamRef.current.getTracks()) track.stop();
      micStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }

  async function listenLocally() {
    if (micState === 'listening') {
      stopMicrophone();
      setMicState('done');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('当前设备无法打开麦克风，可以直接点图片继续。');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      micStreamRef.current = stream;
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) throw new Error('AudioContext unavailable');
      const context = new AudioContextConstructor();
      audioContextRef.current = context;
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      setMicState('listening');
      setMicError('');
      micTimeoutRef.current = window.setTimeout(() => {
        stopMicrophone();
        setMicState('done');
      }, 8_000);
      const detectVoice = () => {
        analyser.getByteTimeDomainData(samples);
        let energy = 0;
        for (const sample of samples) {
          const normalized = (sample - 128) / 128;
          energy += normalized * normalized;
        }
        if (Math.sqrt(energy / samples.length) > 0.045) {
          stopMicrophone();
          setMicState('heard');
          return;
        }
        frameRef.current = window.requestAnimationFrame(detectVoice);
      };
      frameRef.current = window.requestAnimationFrame(detectVoice);
    } catch {
      stopMicrophone();
      setMicState('idle');
      setMicError('没有打开麦克风也没关系，点一张图片就能继续。');
    }
  }

  if (!lesson) return null;
  if (activity.stage === 'paused') {
    return <div className="overlay-backdrop lesson-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant="room" /></div><section className="pause-screen lesson-pause-screen"><PetPortrait pet={pet} state="sleep" motion={{ scene: 'lesson', action: 'sleep' }} className="pause-pet-art" label={pet?.name || '小伙伴'} /><span className="mini-kicker">TAKE YOUR TIME</span><h1>休息一下</h1><p>准备好后，继续刚才的小课堂。</p><button className="primary-button" onClick={onResume}>继续课堂 <span>→</span></button><button className="quiet-button" onClick={onClose}>回宠物屋</button></section></div>;
  }
  if (activity.stage === 'reward') {
    return <div className="overlay-backdrop lesson-backdrop"><div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant="reward" /></div><section className="reward-screen lesson-reward-screen"><button className="overlay-close" onClick={onClose} aria-label="回到宠物屋">×</button><div className="reward-burst"><span>✦</span><span>✧</span><span>✦</span><PetPortrait pet={pet} state="celebrate" motion={{ scene: 'lesson', action: 'happy' }} className="reward-pet-art" label={pet?.name || '小伙伴'} /></div><span className="mini-kicker">A LOVELY LITTLE WIN</span><h1>做得真棒！</h1><p>{lesson.titleZh} 完成了</p><div className="reward-coins"><img src={assetUrl('coin')} alt="" /><strong>+{activity.earned}</strong><span>金币</span></div><div className="reward-word-row">{lesson.teachingWords.slice(0, 5).map((word) => <span key={word.id}><img src={assetUrl(word.assetKey)} alt="" />{word.en}</span>)}</div><button className="primary-button" onClick={onClose}>回宠物屋 <span>→</span></button></section></div>;
  }

  const questionMode = activity.stage === 'question';
  const word = lesson.teachingWords[activity.wordIndex];
  const difficulty = settings.difficulty || 'normal';
  const playWithDifficulty = (text, options = {}) => {
    const requestedRate = Number(options.rate) || 1;
    return onPlay(text, difficulty === 'beginner' ? { ...options, rate: Math.min(requestedRate, .72) } : options);
  };
  const feedbackClass = activity.feedback ? activity.answered ? 'success' : 'gentle' : '';
  const correctPose = { sleep: 'sleep', jump: 'play' }[question?.action?.animationKey] || 'happy';
  const wrong = !activity.answered && question?.options.find(o => o.id === activity.wrongOptionId && o.id !== question.correctOptionId);
  const petAction = activity.answered ? question?.action?.animationKey === 'wave' ? 'wave'
    : correctPose === 'happy' ? 'nod' : correctPose : activity.hinted ? 'curious' : undefined;
  const questionPetState = activity.answered ? correctPose : activity.hinted ? 'surprised' : 'idle';

  return (
    <div className="overlay-backdrop lesson-backdrop">
      <div className="activity-world-scene" aria-hidden="true"><IslandSceneCanvas variant="learn" /></div>
      <section className={'lesson-overlay ' + (questionMode ? 'question-overlay' : 'teaching-overlay')}>
        <LessonHeader activity={activity} lesson={lesson} questionCount={questionCount} onClose={onClose} onPause={onPause} onToggleMute={onToggleMute} muted={settings.muted} questionMode={questionMode} />
        <div className="lesson-progress-rail"><i style={{ width: Math.round(((questionMode ? answeredCount(activity) : activity.wordIndex + 1) / Math.max(questionMode ? questionCount : lesson.teachingWords.length, 1)) * 100) + '%' }} /></div>
        {!questionMode ? (
          <main className="teaching-stage lesson-stage-layout">
            <PetSidekick pet={pet} muted={settings.muted} state={speaking ? 'happy' : 'idle'} english={word?.en || ''} chinese={settings.chineseHints ? word?.zh : ''} onPlay={() => playWithDifficulty(word?.en)} />
            <div className="teaching-main">
              <div className="lesson-scene-kicker"><span>{settings.muted ? 'LOOK AND SAY' : 'LISTEN AND LOOK'}</span><b>✦ NEW WORD</b></div>
              <div className="teaching-word-card">
                <span className="word-card-spark word-spark-one">✧</span><span className="word-card-spark word-spark-two">✦</span>
                <div className="teaching-art"><div className="teaching-art-blob" /><img src={word ? assetUrl(word.assetKey) : ''} alt={word?.zh || ''} /></div>
                {!settings.muted && <button className={'teaching-word-audio ' + (speaking ? 'speaking' : '')} onClick={() => playWithDifficulty(word?.en)} aria-label="播放单词发音"><SoundIcon /></button>}
              </div>
              <div className="teaching-word-copy"><h1>{word?.en}</h1>{settings.chineseHints && <p>{word?.zh}</p>}<span className="listen-hint">{settings.muted ? '看图，试着说一说' : <><i className={speaking ? 'speaking' : ''}>◖</i>听一听，再跟着说一说</>}</span></div>
            </div>
            <footer className="lesson-bottom lesson-footer-card"><LessonDots total={lesson.teachingWords.length} current={activity.wordIndex} /><button className="primary-button lesson-next-button" onClick={onTeachNext}>{activity.wordIndex + 1 >= lesson.teachingWords.length ? '开始小挑战' : '下一个词'} <span>→</span></button></footer>
          </main>
        ) : (
          <main className="question-stage-layout">
            <PetSidekick pet={pet} muted={settings.muted} action={petAction} sequence={wrong?.id || question?.id} state={questionPetState} english={activity.feedback || question?.prompt.en || ''} chinese={settings.chineseHints && activity.feedback ? '' : settings.chineseHints ? question?.prompt.zh : ''} onPlay={() => playWithDifficulty(activity.feedback || question?.prompt.en)} />
            <div ref={questionPanel} className="question-main">
              <QuestionBody question={question} answered={activity.answered} hinted={activity.hinted} settings={settings} pet={pet} onAnswer={onAnswer} onPlay={playWithDifficulty} matchReady={matchReady} setMatchReady={setMatchReady} micState={micState} micError={micError} onMic={listenLocally} />
              {activity.hinted && !activity.answered && <RetryGuide selected={wrong}
                correct={question?.options.find(o => o.id === question.correctOptionId)} hint={question?.hint}
                hints={settings.chineseHints !== false} muted={settings.muted} play={playWithDifficulty} />}
              <div className={'answer-feedback ' + feedbackClass} aria-live="polite">{activity.feedback && <><span>{activity.answered ? '✦' : '♡'}</span>{activity.feedback}{activity.answered && <b className="feedback-stars">{activity.coinFeedback || '✦ ✧ ✦'}</b>}</>}</div>
              {(!activity.hinted || activity.answered) && <div className="lesson-bottom question-bottom">
                {!settings.muted && <button className="repeat-prompt" onClick={() => playWithDifficulty(question?.prompt.en)}>
                  <SoundIcon />再听一次
                </button>}
                {activity.answered ? <button className="primary-button lesson-next-button" onClick={onNext}>
                  {activity.questionIndex + 1 >= questionCount ? '看看奖励' : '下一题'} <span>→</span>
                </button> : <button className="hint-button" onClick={onHint}>给我一点提示 <span>✧</span></button>}
              </div>}
            </div>
          </main>
        )}
      </section>
    </div>
  );
}

function QuestionBody({ question, answered, hinted, settings, pet, onAnswer, onPlay, matchReady, setMatchReady, micState, micError, onMic }) {
  if (!question) return null;
  const find = question.type === 'find_it';
  const story = question.type === 'story_check';
  const count = question.type === 'count_choose';
  const action = question.type === 'action_game';
  const beginner = settings.difficulty === 'beginner';
  const advanced = settings.difficulty === 'advanced';
  // Keep the authored positions where possible. In beginner mode the target
  // used to be the first button on every three-choice question.
  const distractor = question.options.find(option => option.id !== question.correctOptionId);
  const visibleOptions = beginner && question.options.length > 2
    ? question.options.filter(option => option.id === question.correctOptionId || option === distractor)
    : question.options;
  const visibleOptionIds = new Set(visibleOptions.map((option) => option.id));

  const chooseOption = (optionId) => {
    if (question.type === 'match' && !settings.muted && !hinted && !matchReady) {
      setMatchReady(true);
      onPlay(question.pairSource?.audioText || question.prompt.en);
      return;
    }
    onAnswer(optionId);
  };

  const handleDrop = (event, optionId) => {
    event.preventDefault();
    if (question.type === 'match') setMatchReady(true);
    onAnswer(optionId);
  };

  return (
    <div className={'question-body type-' + question.type}>
      <div className="question-instruction"><div className="question-label-row"><span className="type-label">{settings.muted && ['look_listen', 'listen_pick'].includes(question.type) ? 'LOOK & PICK' : questionTypeLabel[question.type] || 'LET’S PLAY'}</span>{!settings.muted && <button className="prompt-audio" onClick={() => onPlay(question.prompt.en)}><SoundIcon />听声音</button>}</div><h1>{question.prompt.en}</h1>{settings.chineseHints && !advanced && <p>{question.prompt.zh}</p>}{advanced && <p className="difficulty-helper">进阶挑战（可选）：试着用英语说出答案。</p>}</div>
      {question.sentenceFrame && <div className="sentence-frame"><span className="sentence-before">{question.sentenceFrame.split('___')[0]}</span><strong>{answered ? question.options.find((option) => option.id === question.correctOptionId)?.en : '?'}</strong><span>{question.sentenceFrame.split('___')[1]}</span></div>}
      {question.sortItem && <div className="sort-item-card"><img src={assetUrl(question.sortItem.assetKey)} alt="" /><strong>{question.sortItem.label}</strong><span>选一个合适的分类</span></div>}
      {story && <div className="story-strip" aria-label="故事画面">{question.story?.map((scene, index) => <button type="button" key={scene.assetKey + index} disabled={settings.muted} onClick={() => onPlay(scene.en)} aria-label={settings.muted ? scene.en : '播放故事第 ' + (index + 1) + ' 幕'}><img src={assetUrl(scene.assetKey)} alt="" />{scene.secondaryAssetKey && <img src={assetUrl(scene.secondaryAssetKey)} alt="" />}<small>{String(index + 1).padStart(2, '0')}</small></button>)}</div>}
      {question.type === 'phonics_sound' && <div className="phonics-card"><span>🔤</span><strong>{question.phoneme?.toUpperCase() || 'S'}</strong><i>◖ {question.phoneme || 's'}ss</i></div>}
      {question.scene && <div className={'question-scene ' + (find ? 'find-scene' : '')}>{question.scene.objects?.map((key, index) => {
        const option = question.options.find((item) => item.assetKey === key);
        if (option && !visibleOptionIds.has(option.id)) return null;
        return <button key={key + index} className={'scene-object object-' + index + (option?.id === question.correctOptionId ? answered ? ' correct' : hinted ? ' hint-highlight' : '' : '')} disabled={answered} onClick={() => option && onAnswer(option.id)} aria-label={option?.label || key}><img src={assetUrl(key)} alt="" /></button>;
      })}{!question.scene.objects && <img src={assetUrl(question.scene.assetKey)} alt="场景目标" className="scene-feature" />}</div>}
      {action && <div className="action-stage"><PetPortrait pet={pet} state={answered ? question.action?.animationKey === 'sleep' ? 'sleep' : 'play' : 'idle'} className="action-pet-art"
        motion={{ scene: 'lesson', action: answered ? question.action?.animationKey === 'jump' ? 'play' : question.action?.animationKey : undefined, sequence: question.id }}
        label={pet?.name || '小伙伴'} /><span>♫</span></div>}
      {question.type === 'match' && !settings.muted && <button className={'match-source ' + (matchReady ? 'selected' : '')} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', question.pairSource?.audioText || question.prompt.en)} aria-pressed={matchReady} onClick={() => { setMatchReady(true); onPlay(question.pairSource?.audioText || question.prompt.en); }}><span>♫</span><strong>声音卡</strong><small>{matchReady || hinted ? '把声音和图片配起来' : '先听一听，再点图片'}</small></button>}
      <div className={'answer-options ' + (find ? 'scene-options-hidden ' : '') + (count ? 'count-options ' : '') + (story ? 'story-options ' : '') + (action ? 'action-options' : '')}>
        {visibleOptions.map((option, index) => <button key={option.id} type="button" data-option-id={option.id} className={'answer-option answer-option-color-' + (index % 4) + (answered && option.id === question.correctOptionId ? ' correct' : '') + (hinted && option.id === question.correctOptionId ? ' hint-highlight' : '')} onClick={() => chooseOption(option.id)} onDragOver={(event) => question.type === 'match' && event.preventDefault()} onDrop={(event) => handleDrop(event, option.id)} disabled={answered} aria-label={option.en || option.label}>
          {count ? <><div className="counted-objects">{Array.from({ length: Math.max(1, option.count || 1) }, (_, itemIndex) => <img key={itemIndex} src={assetUrl(option.assetKey)} alt="" />)}</div><strong>{option.label}</strong></> : <><div className="option-image"><img src={assetUrl(option.assetKey)} alt="" />{action && <span>{option.id === 'jump' ? '↟' : option.id === 'wave' ? '👋' : option.id === 'sleep' ? '☾' : '✦'}</span>}</div>{!advanced && <strong>{option.label}</strong>}{question.type === 'speak_repeat' && !advanced && <small>点图片也可以</small>}</>}
        </button>)}
      </div>
      {question.type === 'speak_repeat' && settings.microphoneEnabled && <div className={'mic-optional mic-state-' + micState}><button type="button" onClick={onMic} disabled={micState === 'heard'}><span>{micState === 'listening' ? '◉' : micState === 'heard' ? '✓' : '🎙️'}</span>{micState === 'listening' ? '正在本机听你说…点这里结束' : micState === 'heard' ? '听到声音啦！' : micState === 'done' ? '结束聆听，可以点图片继续' : '可选：跟着说一说'}</button><small>麦克风音频只在设备本地检测声音，不保存也不上传</small>{micError && <small className="mic-error">{micError}</small>}</div>}
      {question.type === 'speak_repeat' && !settings.microphoneEnabled && !settings.muted && <button className="mic-optional" onClick={() => onPlay(question.speech?.text || question.prompt.en)}>◖ 跟着说一说 <small>也可以只听和点图</small></button>}
    </div>
  );
}

export default LessonOverlay;
