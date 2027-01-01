import { useRef } from 'react';
import { assetUrl, petSpecies, petSpritePose } from '../assets/manifest.js';
import { PetArtwork } from './PetArtwork.jsx';
import { getEquippedCosmetic } from './petSystem.js';
import { PetMotion } from './motion/PetMotion.jsx';

// Brim contact anchors in the shared 256 × 256 portrait frame.
const HAT_FIT = {
  puppy: [139, 49, 132],
  cat: [132, 55, 105],
  rabbit: [132, 94, 94],
  hamster: [132, 55, 112],
  turtle: [134, 71, 134],
  bird: [134, 68, 125],
};

const SLEEP_FIT = {
  puppy: [39, 60, 13],
  cat: [16, 37, 8],
  rabbit: [15, 32, 8],
  hamster: [16, 37, 8],
  turtle: [18, 23, 8],
  bird: [16, 37, 8],
};

export function PetPortrait({ pet, state, className = '', label, alignBottom = false, motion }) {
  const hat = useRef(null);
  const cosmetic = getEquippedCosmetic(pet);
  const species = pet?.species || pet?.id || 'puppy';
  const animation = state || pet?.animationState || 'idle';
  const [center, y, size] = HAT_FIT[species] || HAT_FIT.puppy;
  const sleeping = petSpritePose(animation) === 'sleep' || animation === 'sleeping';
  const feeding = animation === 'eat' || animation === 'eating';
  let x = center;
  let brimY = y;
  let angle = -6;
  if (feeding) {
    x += species === 'puppy' ? 24 : 5;
    brimY += species === 'puppy' ? 16 : 11;
    angle = -2;
  } else if (species === 'puppy' && ['play', 'playing', 'comfort', 'sad'].includes(animation)) {
    const playing = animation === 'play' || animation === 'playing';
    x += playing ? 28 : 18;
    brimY += playing ? 13 : 7;
    angle = 2;
  } else if (sleeping) {
    const [shift, drop, rotation] = SLEEP_FIT[species] || SLEEP_FIT.puppy;
    x += shift;
    brimY += drop;
    angle = rotation;
  }

  const rest = `translate(${x} ${brimY}) rotate(${angle}) scale(${size / 352}) translate(-186 -276)`;
  return (
    <span className={'pet-portrait ' + className} data-species={species}>
      <PetArtwork species={species} state={animation} className="pet-portrait-image" label={label || pet?.name || '宠物伙伴'} />
      {motion && petSpecies.includes(species) &&
        <PetMotion species={species} motion={motion} alignBottom={alignBottom} hat={hat} size={size} />}
      {cosmetic && (
        <svg
          key={cosmetic.id + (motion?.action === 'dress' ? '-' + motion.sequence : '')}
          className="pet-portrait-accessory"
          viewBox="0 0 256 256"
          preserveAspectRatio={alignBottom ? 'xMidYMax meet' : 'xMidYMid meet'}
          aria-hidden="true"
          data-cosmetic-id={cosmetic.id}
          data-asset-key={cosmetic.assetKey}
        >
          {/* Keep the brim's underside tangent to the forehead and preserve the rendered cap proportions. */}
          <g ref={hat} data-rest={rest} transform={rest}>
            <path className="pet-hat-contact-shadow" d="M75 251 Q179 270 298 259 Q204 327 75 251Z" />
            <image href={assetUrl(cosmetic.assetKey)} width="352" height="352" />
          </g>
        </svg>
      )}
    </span>
  );
}
