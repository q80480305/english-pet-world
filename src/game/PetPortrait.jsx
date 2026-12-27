import { assetUrl } from '../assets/manifest.js';
import { PetArtwork } from './PetArtwork.jsx';

const COSMETIC_ASSETS = {
  'hat-blue': { assetKey: 'blue-hat' },
  'hat-red': { assetKey: 'red-hat' },
};

// Positions are in the pet artwork's 256 × 256 coordinate space. The hat
// artwork has a transparent square canvas too, so its brim can follow the
// forehead while its crown stays between each species' ears.
const HAT_FIT = {
  puppy: { x: 81, y: 15, width: 94, height: 70, angle: -8 },
  cat: { x: 80, y: 14, width: 96, height: 70, angle: -9 },
  rabbit: { x: 83, y: 11, width: 90, height: 66, angle: -7 },
  hamster: { x: 83, y: 19, width: 90, height: 67, angle: -8 },
  turtle: { x: 83, y: 27, width: 86, height: 64, angle: -6 },
  bird: { x: 83, y: 21, width: 86, height: 62, angle: -8 },
};

export function getEquippedCosmetic(pet) {
  const cosmeticId = pet?.equippedCosmetics?.at(-1);
  const cosmetic = COSMETIC_ASSETS[cosmeticId];
  return cosmetic ? { id: cosmeticId, ...cosmetic } : null;
}

export function PetPortrait({ pet, state, className = '', label }) {
  const cosmetic = getEquippedCosmetic(pet);
  const species = pet?.species || pet?.id || 'puppy';
  const hatFit = HAT_FIT[species] || HAT_FIT.puppy;

  return (
    <span className={'pet-portrait ' + className} data-species={species}>
      <PetArtwork species={species} state={state || pet?.animationState || 'idle'} className="pet-portrait-image" label={label || pet?.name || '宠物伙伴'} />
      {cosmetic && (
        <svg className="pet-portrait-accessory" viewBox="0 0 256 256" aria-hidden="true" data-cosmetic-id={cosmetic.id} data-asset-key={cosmetic.assetKey}>
          <ellipse
            className="pet-hat-contact-shadow"
            cx={hatFit.x + hatFit.width * 0.51}
            cy={hatFit.y + hatFit.height * 0.89 + 3}
            rx={hatFit.width * 0.39}
            ry="5"
          />
          <image
            href={assetUrl(cosmetic.assetKey)}
            x={hatFit.x}
            y={hatFit.y}
            width={hatFit.width}
            height={hatFit.height}
            preserveAspectRatio="none"
            transform={'rotate(' + hatFit.angle + ' ' + (hatFit.x + hatFit.width / 2) + ' ' + (hatFit.y + hatFit.height / 2) + ')'}
          />
        </svg>
      )}
    </span>
  );
}
