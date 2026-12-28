import { useEffect, useState } from 'react';
import { assetUrl } from '../assets/manifest.js';
import { demoCurriculum } from '../content/demoCurriculum.js';
import { IslandSceneCanvas } from './IslandSceneCanvas.jsx';
import { PET_COSMETICS } from './petSystem.js';
import { PetPortrait } from './PetPortrait.jsx';
import './careScene.css';

const ACTION_COPY = {
  feed: { title: 'Snack time!', target: 'food bowl', emoji: '🥣', petState: 'eat', color: 'feed' },
  groom: { title: 'Fresh and clean!', target: 'your pet', emoji: '🫧', petState: 'wash', color: 'clean' },
  play: { title: 'Let’s play!', target: 'your pet', emoji: '🎾', petState: 'play', color: 'play' },
  dress: { title: 'A little style!', target: 'your pet', emoji: '🎀', petState: 'happy', color: 'dress' },
  sleep: { title: 'Rest time!', target: 'cozy bed', emoji: '🌙', petState: 'sleep', color: 'rest' },
  happy: { title: 'Together time!', target: 'your pet', emoji: '💛', petState: 'happy', color: 'together' },
};

function Pet({ pet, state, className = '' }) {
  return <PetPortrait alignBottom pet={pet} state={state || 'idle'} className={className} label={pet?.name || '宠物伙伴'} />;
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

function PetArea({ pet, state, line, zh, onRepeat, muted }) {
  return <div className="care-scene-pet-area">
    <div className="care-scene-bubble">
      <span className="care-scene-bubble-mark">“</span>
      <strong>{line}</strong>
      {zh && <small>{zh}</small>}
      <button type="button" className="care-scene-repeat" aria-label="再听一次" onClick={onRepeat}><img src={assetUrl('icon.speaker')} alt="" />{muted ? '看一看' : '再听一次'}</button>
    </div>
    <div className="care-scene-pet-ground">
      <span className="care-scene-pet-shadow" />
      <Pet pet={pet} state={state} className="care-scene-pet" />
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
        <div className="care-scene-card-ribbon">LISTEN &amp; LOOK <span>🔊</span></div>
        <div className="care-scene-word-art"><span className="care-scene-art-orbit" /><img src={assetUrl(word.assetKey)} alt="" /><span className="care-scene-art-star">✦</span></div>
        <strong className="care-scene-word-en">{word.en}</strong>
        {settings.chineseHints && <span className="care-scene-word-zh">{word.zh}</span>}
        <span className="care-scene-word-hint">听一听，再跟着说一说</span>
        <button className="care-scene-main-button" type="button" onClick={onContinueTeaching}>{care.wordIndex + 1 >= item.teachIds.length ? '开始小挑战' : '下一个词'}<span>→</span></button>
      </section>
    </main>
  </div>;
}

function QuestionStage({ care, pet, item, onClose, onPlay, onRepeat, onAnswer, settings }) {
  const copy = ACTION_COPY[item.action] || ACTION_COPY.happy;
  return <div className={'care-scene-root care-scene-' + copy.color}>
    <SceneBackdrop action={item.action} />
    <StageHeader title={copy.title} onClose={onClose} step="听一听，选一选" />
    <main className="care-scene-layout care-scene-question-layout">
      <PetArea pet={pet} state={copy.petState} line={item.line} zh={settings.chineseHints ? item.zh : ''} onRepeat={() => onPlay(item.line)} muted={settings.muted} />
      <section className="care-scene-choice-panel" aria-label={item.prompt}>
        <div className="care-scene-panel-heading"><span className="care-scene-mini-icon">{copy.emoji}</span><div><span className="care-scene-eyebrow">YOUR TURN</span><h1>{item.prompt}</h1><p>{settings.chineseHints ? '听听小伙伴的话，帮帮它吧。' : 'Listen and help your pet.'}</p></div></div>
        <button type="button" className="care-scene-play-prompt" onClick={onRepeat}><img src={assetUrl('icon.speaker')} alt="" />{settings.muted ? '看提示' : '再听一次'}</button>
        <div className="care-scene-options">{item.options.map((key, index) => {
          const word = demoCurriculum.vocabulary[key];
          const label = word?.en || key.replaceAll('-', ' ');
          return <button key={key} type="button" className={'care-scene-option option-color-' + (index % 4) + (care.hinted && key === item.correctAssetKey ? ' is-hinted' : '')} onClick={() => onAnswer(key)} aria-label={label + (settings.chineseHints && word?.zh ? '，' + word.zh : '')}>
            <span className="care-scene-option-number">{index + 1}</span><img src={assetUrl(key)} alt="" /><strong>{label}</strong>{settings.chineseHints && word?.zh && <small>{word.zh}</small>}
          </button>;
        })}</div>
        <p className="care-scene-soft-hint">{care.hinted ? 'Good try! 再听一次，慢慢找。' : '点一点你听到的东西'}</p>
      </section>
    </main>
  </div>;
}

function ActionStage({ care, pet, item, onClose, onPlay, onFinish, settings, onPlace }) {
  const copy = ACTION_COPY[item.action] || ACTION_COPY.happy;
  const [selected, setSelected] = useState(false);
  const [placed, setPlaced] = useState(false);
  useEffect(() => { setSelected(false); setPlaced(false); }, [item.id, care.stage]);
  const trial = placed && item.action === 'dress'
    ? PET_COSMETICS.find((entry) => entry.assetKey === item.correctAssetKey)
    : null;
  const previewPet = trial ? { ...pet, equippedCosmetics: [trial.id] } : pet;
  const placeItem = () => {
    if (!selected || placed) return;
    setPlaced(true);
    onPlace?.({ itemId: item.id, assetKey: item.correctAssetKey, action: item.action });
  };
  const handleDrop = (event) => {
    event.preventDefault();
    if (event.dataTransfer.getData('text/plain') !== item.correctAssetKey) return;
    setSelected(true);
    if (!placed) {
      setPlaced(true);
      onPlace?.({ itemId: item.id, assetKey: item.correctAssetKey, action: item.action });
    }
  };
  return <div className={'care-scene-root care-scene-' + copy.color}>
    <SceneBackdrop action={item.action} />
    <StageHeader title={copy.title} onClose={onClose} step="一起完成照护" />
    <main className="care-scene-layout care-scene-action-layout">
      <PetArea pet={previewPet} state={placed ? copy.petState : 'happy'} line={placed ? item.response : item.actionPrompt} zh={settings.chineseHints ? (placed ? (trial ? '试戴成功！' : '做得真棒！') : '把物品放到小伙伴身边。') : ''} onRepeat={() => onPlay(placed ? item.response : item.actionPrompt)} muted={settings.muted} />
      <section className="care-scene-action-panel" aria-label="完成照护互动">
        <div className="care-scene-panel-heading"><span className="care-scene-mini-icon">{copy.emoji}</span><div><span className="care-scene-eyebrow">LET’S DO IT</span><h1>{placed ? 'Great job!' : item.actionPrompt}</h1><p>{settings.chineseHints ? (placed ? '小伙伴很开心。' : '点一下物品，再点目标位置。') : (placed ? 'Your pet is happy!' : 'Tap an item, then tap the target.')}</p></div></div>
        <div className="care-scene-action-playfield">
          <button type="button" className={'care-scene-action-item' + (selected ? ' is-selected' : '')} draggable onClick={() => setSelected(true)} onDragStart={(event) => { event.dataTransfer.setData('text/plain', item.correctAssetKey); setSelected(true); }} aria-label={'选择 ' + (demoCurriculum.vocabulary[item.correctAssetKey]?.en || item.en)}>
            <span className="care-scene-action-pedestal"><img src={assetUrl(item.correctAssetKey)} alt="" /></span><strong>{demoCurriculum.vocabulary[item.correctAssetKey]?.en || item.en}</strong><small>{selected ? '已拿起来' : '点我'}</small>
          </button>
          <span className="care-scene-action-arrow" aria-hidden="true">➜</span>
          <button type="button" className={'care-scene-target' + (placed ? ' is-placed' : '')} onClick={placeItem} onDragOver={(event) => event.preventDefault()} onDrop={handleDrop} aria-label={placed ? '照护互动已完成' : '放到' + copy.target}>
            <span className="care-scene-target-orbit">{placed ? '✓' : copy.emoji}</span><strong>{placed ? '完成啦！' : copy.target}</strong><small>{placed ? 'Lovely!' : selected ? '点这里' : '目标位置'}</small>
          </button>
        </div>
        <div className={'care-scene-success-line' + (placed ? ' is-visible' : '')} aria-live="polite">{placed ? '✦ ' + item.response : ' '}</div>
        <button className="care-scene-main-button" type="button" disabled={!placed} onClick={onFinish}>{placed ? '完成照护' : '先完成互动'}<span>→</span></button>
        {!placed && <button type="button" className="care-scene-speak-action" onClick={() => onPlay(item.actionPrompt)}><img src={assetUrl('icon.speaker')} alt="" />再听一次</button>}
      </section>
    </main>
  </div>;
}

export function CareOverlay({ care, pet, settings = {}, onPlay = () => {}, onClose = () => {}, onAnswer = () => {}, onContinueTeaching = () => {}, onFinish = () => {}, onRepeat = () => {}, onPlace }) {
  const item = care?.item;
  if (!item) return null;
  const word = demoCurriculum.vocabulary[item.teachIds?.[care.wordIndex]] || demoCurriculum.vocabulary[item.assetKey] || { en: item.en, zh: item.zh || item.en, assetKey: item.assetKey };
  const safeSettings = { chineseHints: settings.chineseHints !== false, muted: Boolean(settings.muted) };
  if (care.stage === 'teaching') return <TeachingStage care={care} pet={pet} word={word} item={item} onClose={onClose} onPlay={onPlay} onContinueTeaching={onContinueTeaching} settings={safeSettings} />;
  if (care.stage === 'question') return <QuestionStage care={care} pet={pet} item={item} onClose={onClose} onPlay={onPlay} onRepeat={onRepeat} onAnswer={onAnswer} settings={safeSettings} />;
  if (care.stage === 'action') return <ActionStage care={care} pet={pet} item={item} onClose={onClose} onPlay={onPlay} onFinish={onFinish} onPlace={onPlace} settings={safeSettings} />;
  return null;
}

export default CareOverlay;
