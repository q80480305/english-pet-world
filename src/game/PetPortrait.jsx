import { assetUrl, petSpritePose } from '../assets/manifest.js';
import { PetArtwork } from './PetArtwork.jsx';
import { getEquippedCosmetic } from './petSystem.js';

// Forehead contact point, cap size and tilt in the 256 × 256 sprite frame.
// Both shop caps share the same brim. Sleeping heads roll towards the ground.
const HAT_FIT = {
  puppy: {
    idle: [151, 59, 114, 82, -12], happy: [146, 56, 112, 80, -10],
    surprised: [140, 49, 103, 70, -15], sleep: [122, 92, 113, 90, -7],
  },
  cat: {
    idle: [162, 76, 92, 78, -12], happy: [156, 70, 91, 76, -10],
    surprised: [166, 66, 92, 76, -15], sleep: [148, 117, 94, 76, -20],
  },
  rabbit: {
    idle: [164, 100, 86, 71, -10], happy: [161, 97, 86, 71, -9],
    surprised: [163, 91, 88, 72, -12], sleep: [144, 111, 82, 68, -17],
  },
  hamster: {
    idle: [139, 83, 86, 74, -9], happy: [142, 77, 87, 72, -9],
    surprised: [139, 80, 82, 71, -15], sleep: [128, 111, 87, 70, -12],
  },
  turtle: {
    idle: [104, 95, 91, 72, -11], happy: [112, 90, 90, 74, -11],
    surprised: [118, 76, 79, 64, -15], sleep: [94, 115, 85, 72, -5],
  },
  bird: {
    idle: [122, 88, 89, 76, -10], happy: [124, 86, 88, 76, -10],
    surprised: [128, 75, 87, 75, -13], sleep: [114, 100, 89, 74, -13],
  },
};

export function PetPortrait({ pet, state, className = '', label, alignBottom = false }) {
  const cosmetic = getEquippedCosmetic(pet);
  const species = pet?.species || pet?.id || 'puppy';
  const animation = state || pet?.animationState || 'idle';
  const [x, y, width, height, angle] = (HAT_FIT[species] || HAT_FIT.puppy)[petSpritePose(animation)];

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
          {/* Anchor the underside of the brim at (170, 254) in the 352px shop artwork. */}
          <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${width / 352} ${height / 352}) translate(-170 -254)`}>
            <path className="pet-hat-contact-shadow" d="M52 245 Q158 240 309 262 Q287 288 211 276 Q78 271 52 245Z" />
            <image href={assetUrl(cosmetic.assetKey)} width="352" height="352" />
          </g>
        </svg>
      )}
    </span>
  );
}
