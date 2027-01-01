import { assetUrl } from '../assets/manifest.js';
import { PetPortrait } from './PetPortrait.jsx';
import { getEquippedCosmetic, PET_COSMETICS } from './petSystem.js';

export function WardrobePage({ pet, pets, inventory, onChange, onSwitchPet, onShop, onTry, onSpeak, settings }) {
  const owned = PET_COSMETICS.filter((item) => inventory.includes(item.id));
  const equipped = getEquippedCosmetic(pet);
  const prompt = 'Which hat should I wear?';
  const preview = <span className={equipped ? 'outfit-arrival' : 'outfit-rest'}>
    <PetPortrait pet={pet} state="happy" className="wardrobe-pet"
      motion={{ scene: 'wardrobe', action: equipped ? 'dress' : 'happy', sequence: equipped?.id }} />
    {equipped && <span key={equipped.id} aria-hidden="true" className="outfit-sparkles"><i>✦</i><i>♥</i><i>♥</i><i>✦</i></span>}
  </span>;

  const tryOn = (event) => {
    event.preventDefault();
    const item = owned.find((entry) => entry.id === event.dataTransfer.getData('text/plain'));
    if (item && item.id !== equipped?.id) onChange(item);
  };

  return (
    <div className="page wardrobe-page">
      <div className="wardrobe-layout">
        <section className="wardrobe-preview" aria-label="装扮预览">
          <button className="wardrobe-bubble" onClick={() => onSpeak(prompt)} disabled={settings.muted}>
            <strong>{prompt}</strong>
            {settings.chineseHints && <span>我戴哪顶帽子呢？</span>}
            {!settings.muted && <img src={assetUrl('icon.speaker')} alt="再听一次" />}
          </button>
          <div className="wardrobe-mirror" onDragOver={(event) => event.preventDefault()} onDrop={tryOn}>
            <button type="button" className="wardrobe-remove" disabled={!equipped}
              aria-label={equipped ? '给' + pet.name + '脱下' + equipped.zh : pet.name}
              onClick={() => onChange(null)}>
              {preview}
            </button>
          </div>
          <strong className="wardrobe-name">{pet.name}</strong>
        </section>
        <section className="wardrobe-items" aria-label="我的装扮">
          {owned.length ? owned.map((item) => {
            const wearing = equipped?.id === item.id;
            const action = wearing ? '脱下' : '穿上';
            return (
              <button
                key={item.id}
                className={'wardrobe-item' + (wearing ? ' equipped' : '')}
                aria-label={action + item.zh}
                aria-pressed={wearing}
                draggable={!wearing}
                onDragStart={(event) => event.dataTransfer.setData('text/plain', item.id)}
                onClick={() => onChange(wearing ? null : item)}
              >
                <img src={assetUrl(item.assetKey)} alt="" draggable="false" />
                <strong>{item.name}</strong>
                {settings.chineseHints && <small>{item.zh}</small>}
                <span className="wardrobe-action">{action}</span>
              </button>
            );
          }) : (
            <div className="empty-wardrobe">
              <img src={assetUrl('icon.wardrobe')} alt="" />
              <strong>还没有帽子</strong>
              <button className="wardrobe-action" onClick={onTry}>免费试戴</button>
              <button className="wardrobe-action" onClick={onShop}>去商店</button>
            </div>
          )}
        </section>
        {pets.length > 1 && (
          <div className="pet-selector" role="group" aria-label="切换宠物">
            {pets.map((item) => (
              <button key={item.id} aria-label={item.name} aria-pressed={item.id === pet.id} onClick={() => onSwitchPet(item.id)}>
                <PetPortrait pet={item} state="idle" />
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
