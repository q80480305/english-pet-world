import { useState } from 'react';
import { CareInteraction } from './CareInteraction.jsx';
import { assetUrl } from '../assets/manifest.js';
import { demoCurriculum } from '../content/demoCurriculum.js';
import { IslandSceneCanvas } from './IslandSceneCanvas.jsx';
import { PetPortrait } from './PetPortrait.jsx';
import { RetryGuide } from './RetryGuide.jsx';
import './careScene.css';

const ACTION_COPY = {
  feed: { title: 'Snack time!', target: 'food bowl', emoji: '🥣', petState: 'eat', color: 'feed' },
  groom: { title: 'Fresh and clean!', target: 'your pet', emoji: '🫧', petState: 'wash', color: 'clean' },
  play: { title: 'Let’s play!', target: 'your pet', emoji: '🎾', petState: 'play', color: 'play' },
  dress: { title: 'A little style!', target: 'your pet', emoji: '🎀', petState: 'happy', color: 'dress' },
  sleep: { title: 'Rest time!', target: 'cozy bed', emoji: '🌙', petState: 'sleep', color: 'rest' },
  happy: { title: 'Together time!', target: 'your pet', emoji: '💛', petState: 'happy', color: 'together' },
};

const careHints = {
  feed: { zh: 'hungry 是肚子饿了。找能放进碗里吃的 pet food。', en: 'I’m hungry. I need pet food in my bowl.' },
  groom: { zh: 'brush 有一排刷毛，可以把毛梳顺。找找带手柄的小刷子。', en: 'Find the brush with bristles. Brush my fur.' },
  play: { zh: 'ball 是球。找圆圆的、能滚来滚去的玩具。', en: 'A ball is round. Let’s roll it!' },
  dress: { zh: '两顶都是 hat。注意颜色，blue 是蓝色，red 是红色。', en: 'Look at the colour. Find the blue hat.' },
  sleep: { zh: 'sleepy 是困了。找能躺下睡觉的小床 bed。', en: 'I’m sleepy. I can sleep in a bed.' },
  happy: { zh: '朋友见面，用 hello 打招呼。', en: 'Wave and say hello!' },
};

function careWord(key) {
  const word = demoCurriculum.vocabulary[key];
  return word && { en: word.en, label: word.zh };
}

function Pet({ pet, state, className = '', wrong }) {
  return <PetPortrait alignBottom pet={pet} state={state || 'idle'} className={className}
    motion={{ scene: 'teaching', action: wrong ? 'curious' : undefined, sequence: wrong }} label={pet?.name || '宠物伙伴'} />;
}

function SceneBackdrop({ action }) {
  return <div className="activity-world-scene care-scene-backdrop" aria-hidden="true"><IslandSceneCanvas variant={'care-' + action} /></div>;
}

function StageHeader({ title, onClose, step }) {
  return <header className="care-scene-header">
    <button className="care-scene-close" type="button" aria-label="稍后再说" onClick={onClose}>×</button>
    <div className="care-scene-stage-title"><span className="care-scene-paw">🐾</span><strong>{title}</strong><small>{step}</small></div>
    <span className="care-scene-header-sun" aria-hidden="true">✦</span>
  </header>;
}

function PetArea({ pet, state, line, zh, onRepeat, muted, wrong }) {
  return <div className="care-scene-pet-area">
    <div className="care-scene-bubble">
      <span className="care-scene-bubble-mark">“</span>
      <strong>{line}</strong>
      {zh && <small>{zh}</small>}
      {!muted && <button type="button" className="care-scene-repeat" aria-label="再听一次" onClick={onRepeat}><img src={assetUrl('icon.speaker')} alt="" />再听一次</button>}
    </div>
    <div className="care-scene-pet-ground">
      <span className="care-scene-pet-shadow" />
      <Pet pet={pet} state={state} wrong={wrong} className="care-scene-pet" />
      <span className="care-scene-pet-sparkle sparkle-one">✦</span><span className="care-scene-pet-sparkle sparkle-two">✧</span>
    </div>
  </div>;
}

function TeachingStage({ care, pet, word, item, onClose, onPlay, onContinueTeaching, settings }) {
  const copy = ACTION_COPY[item.action] || ACTION_COPY.happy;
  return <div className={'care-scene-root care-scene-' + copy.color}>
    <SceneBackdrop action={item.action} />
    <StageHeader title={copy.title} onClose={onClose} step={'认识新词 ' + (care.wordIndex + 1) + ' / ' + item.teachIds.length} />
    <main className="care-scene-layout care-scene-teaching-layout">
      <PetArea pet={pet} state={copy.petState} line={item.line} zh={settings.chineseHints ? item.zh : ''} onRepeat={() => onPlay(item.line)} muted={settings.muted} />
      <section className="care-scene-learning-card" aria-label="学习单词">
        <div className="care-scene-card-ribbon">{settings.muted ? 'LOOK & SAY' : <>LISTEN &amp; LOOK <span>🔊</span></>}</div>
        <div className="care-scene-word-art"><span className="care-scene-art-orbit" /><img src={assetUrl(word.assetKey)} alt="" /><span className="care-scene-art-star">✦</span></div>
        <strong className="care-scene-word-en">{word.en}</strong>
        {settings.chineseHints && <span className="care-scene-word-zh">{word.zh}</span>}
        <span className="care-scene-word-hint">{settings.muted ? '看图，试着说一说' : '听一听，再跟着说一说'}</span>
        <button className="care-scene-main-button" type="button" onClick={onContinueTeaching}>{care.wordIndex + 1 >= item.teachIds.length ? '开始小挑战' : '下一个词'}<span>→</span></button>
      </section>
    </main>
  </div>;
}

function QuestionStage({ care, pet, item, onClose, onPlay, onRepeat, onAnswer, settings }) {
  const copy = ACTION_COPY[item.action] || ACTION_COPY.happy;
  const [showHint, setShowHint] = useState(false);
  const guided = care.hinted || showHint;
  return <div className={'care-scene-root care-scene-' + copy.color}>
    <SceneBackdrop action={item.action} />
    <StageHeader title={copy.title} onClose={onClose} step={settings.muted ? '看一看，选一选' : '听一听，选一选'} />
    <main className="care-scene-layout care-scene-question-layout">
      <PetArea pet={pet} state={copy.petState} wrong={care.wrong} line={item.line} zh={settings.chineseHints ? item.zh : ''} onRepeat={() => onPlay(item.line)} muted={settings.muted} />
      <section className="care-scene-choice-panel" aria-label={item.prompt}>
        <div className="care-scene-panel-heading"><span className="care-scene-mini-icon">{copy.emoji}</span><div><span className="care-scene-eyebrow">YOUR TURN</span><h1>{item.prompt}</h1><p>{settings.muted
          ? settings.chineseHints ? '看看图片，帮帮小伙伴吧。' : 'Look and help your pet.'
          : settings.chineseHints ? '听听小伙伴的话，帮帮它吧。' : 'Listen and help your pet.'}</p></div></div>
        {settings.muted ? !guided && <button type="button" className="care-scene-play-prompt" onClick={() => setShowHint(true)}>看提示</button>
          : <button type="button" className="care-scene-play-prompt" onClick={onRepeat}><img src={assetUrl('icon.speaker')} alt="" />再听一次</button>}
        <div className="care-scene-options">{item.options.map((key, index) => {
          const word = demoCurriculum.vocabulary[key];
          const label = word?.en || key.replaceAll('-', ' ');
          return <button key={key} type="button" className={'care-scene-option option-color-' + (index % 4) + (care.hinted && key === item.correctAssetKey ? ' is-hinted' : '')} onClick={() => onAnswer(key)} aria-label={label + (settings.chineseHints && word?.zh ? '，' + word.zh : '')}>
            <span className="care-scene-option-number">{index + 1}</span><img src={assetUrl(key)} alt="" /><strong>{label}</strong>{settings.chineseHints && word?.zh && <small>{word.zh}</small>}
          </button>;
        })}</div>
        {guided ? <RetryGuide selected={careWord(care.wrong)} correct={careWord(item.correctAssetKey)}
          hints={settings.chineseHints} muted={settings.muted} hint={careHints[item.action]} play={onPlay} />
          : <p className="care-scene-soft-hint">{settings.muted ? '看看题目，点一点图片' : '点一点你听到的东西'}</p>}
      </section>
    </main>
  </div>;
}

export function CareOverlay({ care, pet, inventory = [], settings = {}, onPlay = () => {}, onClose = () => {}, onAnswer = () => {}, onContinueTeaching = () => {}, onFinish = () => {}, onRepeat = () => {}, onPlace }) {
  const item = care?.item;
  if (!item) return null;
  const word = demoCurriculum.vocabulary[item.teachIds?.[care.wordIndex]] || demoCurriculum.vocabulary[item.assetKey] || { en: item.en, zh: item.zh || item.en, assetKey: item.assetKey };
  const safeSettings = { chineseHints: settings.chineseHints !== false, muted: Boolean(settings.muted) };
  if (care.stage === 'teaching') return <TeachingStage care={care} pet={pet} word={word} item={item} onClose={onClose} onPlay={onPlay} onContinueTeaching={onContinueTeaching} settings={safeSettings} />;
  if (care.stage === 'question') return <QuestionStage care={care} pet={pet} item={item} onClose={onClose} onPlay={onPlay} onRepeat={onRepeat} onAnswer={onAnswer} settings={safeSettings} />;
  if (care.stage === 'action') {
    const copy = ACTION_COPY[item.action] || ACTION_COPY.happy;
    return <div className={'care-scene-root care-interactive care-scene-' + copy.color}>
      <SceneBackdrop action={item.action} />
      <StageHeader title={copy.title} onClose={onClose} step="一起完成照护" />
      <CareInteraction key={item.id} care={care} pet={pet} inventory={inventory} settings={safeSettings}
        onPlay={onPlay} onFinish={onFinish} onPlace={onPlace} />
    </div>;
  }
  return null;
}

export default CareOverlay;
