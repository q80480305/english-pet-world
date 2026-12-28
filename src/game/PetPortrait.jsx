import { assetUrl, petSpritePose } from '../assets/manifest.js';
import { PetArtwork } from './PetArtwork.jsx';
import { getEquippedCosmetic } from './petSystem.js';

// Brim contact anchors in the shared 256 × 256 portrait frame.
const HAT_FIT = {
  puppy: [139, 49, 132],
  cat: [132, 55, 105],
  rabbit: [132, 94, 94],
  hamster: [132, 55, 112],
  turtle: [134, 71, 134],
  bird: [134, 68, 125],
};

export function PetPortrait({ pet, state, className = '', label, alignBottom = false }) {
  const cosmetic = getEquippedCosmetic(pet);
  const species = pet?.species || pet?.id || 'puppy';
  const animation = state || pet?.animationState || 'idle';
  const [center, y, size] = HAT_FIT[species] || HAT_FIT.puppy;
  const tilted = petSpritePose(animation) === 'sleep' && species !== 'puppy';
  const feeding = (animation === 'eat' || animation === 'eating') && species !== 'puppy';
  const x = center + (tilted ? 12 : feeding ? 5 : 0);
  const brimY = y + (feeding ? 11 : 0);
  const angle = tilted ? 8 : feeding ? -2 : -6;

  return (
    <span className={'pet-portrait ' + className} data-species={species}>
      <PetArtwork species={species} state={animation} className="pet-portrait-image" label={label || pet?.name || '宠物伙伴'} />
      {cosmetic && (
        <svg
          className="pet-portrait-accessory"
          viewBox="0 0 256 256"
          preserveAspectRatio={alignBottom ? 'xMidYMax meet' : 'xMidYMid meet'}
          aria-hidden="true"
          data-cosmetic-id={cosmetic.id}
          data-asset-key={cosmetic.assetKey}
        >
          {/* Keep the brim's underside tangent to the forehead and preserve the rendered cap proportions. */}
          <g transform={`translate(${x} ${brimY}) rotate(${angle}) scale(${size / 352}) translate(-186 -276)`}>
            <path className="pet-hat-contact-shadow" d="M75 251 Q179 270 298 259 Q204 327 75 251Z" />
            <image href={assetUrl(cosmetic.assetKey)} width="352" height="352" />
          </g>
        </svg>
      )}
    </span>
  );
}
