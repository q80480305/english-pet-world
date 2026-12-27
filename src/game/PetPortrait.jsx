import { assetUrl } from '../assets/manifest.js';
import { PetArtwork } from './PetArtwork.jsx';

const COSMETIC_ASSETS = {
  'hat-blue': 'blue-hat',
  'hat-red': 'red-hat',
};

export function getEquippedCosmetic(pet) {
  const cosmeticId = pet?.equippedCosmetics?.at(-1);
  const assetKey = COSMETIC_ASSETS[cosmeticId];
  return assetKey ? { id: cosmeticId, assetKey } : null;
}

export function PetPortrait({ pet, state, className = '', label }) {
  const cosmetic = getEquippedCosmetic(pet);
  const species = pet?.species || pet?.id || 'puppy';

  return (
    <span className={'pet-portrait ' + className} data-species={species}>
      <PetArtwork species={species} state={state || pet?.animationState || 'idle'} className="pet-portrait-image" label={label || pet?.name || '宠物伙伴'} />
      {cosmetic && <img className="pet-portrait-accessory" src={assetUrl(cosmetic.assetKey)} alt="" aria-hidden="true" />}
    </span>
  );
}
