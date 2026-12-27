import { useId } from 'react';

const appearances = {
  puppy: { light: '#ffd483', mid: '#ef982f', dark: '#bb5624', cream: '#fff1ce', line: '#a94d2c', inner: '#d87955' },
  cat: { light: '#f4e8df', mid: '#afa29a', dark: '#62575c', cream: '#fff7ed', line: '#65565a', inner: '#e99d9a' },
  rabbit: { light: '#fffdfa', mid: '#f3dcd8', dark: '#dfb8b4', cream: '#fff8f2', line: '#a7787c', inner: '#eea2a1' },
  hamster: { light: '#ffdc9a', mid: '#e89b42', dark: '#b85d2c', cream: '#fff1d2', line: '#a4562c', inner: '#dc8c71' },
  turtle: { light: '#a3e04b', mid: '#55ae3e', dark: '#287b43', cream: '#d4dc8e', line: '#286943', inner: '#9bdb4d' },
  bird: { light: '#ffe56c', mid: '#ffbe2c', dark: '#e98719', cream: '#fff2aa', line: '#bd711c', inner: '#ffdf60' },
};

const names = { puppy: '小狗', cat: '小猫', rabbit: '兔子', hamster: '仓鼠', turtle: '小乌龟', bird: '小鸟' };

function Face({ species, state, palette, id }) {
  const sleeping = state === 'sleep';
  const joyful = ['happy', 'celebrate', 'play'].includes(state);
  const pupilColor = species === 'bird' ? '#4d3c2f' : '#252b35';

  return (
    <g className="pet-face">
      {sleeping ? (
        <g fill="none" stroke={palette.line} strokeLinecap="round" strokeWidth="4">
          <path d="M70 92q11 10 22 0" /><path d="M108 92q11 10 22 0" />
        </g>
      ) : joyful ? (
        <g fill="none" stroke={palette.line} strokeLinecap="round" strokeWidth="4.5">
          <path d="M69 91q11-14 22 0" /><path d="M109 91q11-14 22 0" />
        </g>
      ) : (
        <g>
          <ellipse cx="80" cy="88" rx="10" ry="14" fill={pupilColor} />
          <ellipse cx="120" cy="88" rx="10" ry="14" fill={pupilColor} />
          <ellipse cx="77" cy="83" rx="3.4" ry="5" fill="#fff" />
          <ellipse cx="117" cy="83" rx="3.4" ry="5" fill="#fff" />
          <circle cx="84" cy="94" r="2.1" fill="#fff" opacity=".92" />
          <circle cx="124" cy="94" r="2.1" fill="#fff" opacity=".92" />
        </g>
      )}
      {species !== 'bird' && species !== 'turtle' && <g fill="#fa8e90" opacity=".72"><ellipse cx="58" cy="111" rx="10" ry="6" /><ellipse cx="142" cy="111" rx="10" ry="6" /></g>}
      {species === 'turtle' ? (
        <path d="M96 101l10 8-10 8-10-8z" fill="#f2b970" stroke={palette.line} strokeWidth="2.2" strokeLinejoin="round" />
      ) : species === 'bird' ? (
        <path d="M91 104q9-6 18 0l-9 13z" fill="#ef8b1e" stroke="#b96a20" strokeWidth="2" strokeLinejoin="round" />
      ) : species === 'rabbit' ? (
        <path d="M100 100q6 0 7 5-3 5-7 5-4 0-7-5 1-5 7-5z" fill="#dc8b94" />
      ) : (
        <ellipse cx="100" cy="104" rx="7.5" ry="5.5" fill={species === 'cat' ? '#df8588' : '#694038'} />
      )}
      <path d={sleeping ? 'M100 112q-8 10-16 2' : joyful ? 'M100 110q-8 14-17 1m17-1q8 14 17 1' : 'M100 109v5q-7 8-14 1m14-1q7 8 14 1'} fill="none" stroke={palette.line} strokeLinecap="round" strokeWidth="2.8" />
      {species === 'cat' && <g fill="none" stroke="#77696a" strokeLinecap="round" strokeWidth="3"><path d="M62 78l14 7" /><path d="M64 87l12 4" /><path d="M138 78l-14 7" /><path d="M136 87l-12 4" /></g>}
      {species === 'hamster' && <path d="M92 124q8-6 16 0v6q-8 5-16 0z" fill="#fff" opacity=".88" />}
      {species === 'rabbit' && <path d="M92 122q8-8 16 0-1 10-8 10-7 0-8-10z" fill="#fff" stroke="#e7c3bd" strokeWidth="1.6" />}
      {species === 'puppy' && <path d="M78 119q22 16 44 0" fill="none" stroke="#d17a38" strokeWidth="2.4" opacity=".75" />}
      <ellipse cx="65" cy="54" rx="15" ry="25" fill={'url(#' + id + '-shine)'} opacity=".65" />
    </g>
  );
}

export function PetArtwork({ species = 'puppy', state = 'idle', className = '', label }) {
  const id = useId().replace(/:/g, '');
  const palette = appearances[species] || appearances.puppy;
  const sleepy = state === 'sleep';

  return (
    <svg className={'pet-image pet-illustration pet-' + species + ' pet-state-' + state + ' ' + className} viewBox="0 0 200 200" role="img" aria-label={label || names[species] || '宠物伙伴'}>
      <defs>
        <radialGradient id={id + '-body'} cx="31%" cy="19%" r="87%"><stop stopColor={palette.light} /><stop offset=".5" stopColor={palette.mid} /><stop offset="1" stopColor={palette.dark} /></radialGradient>
        <radialGradient id={id + '-face'} cx="32%" cy="18%" r="90%"><stop stopColor={palette.light} /><stop offset=".65" stopColor={palette.mid} /><stop offset="1" stopColor={palette.dark} /></radialGradient>
        <linearGradient id={id + '-cream'} x1="0" x2="0.4" y1="0" y2="1"><stop stopColor="#fffdf4" /><stop offset="1" stopColor={palette.cream} /></linearGradient>
        <radialGradient id={id + '-shine'}><stop stopColor="#fff" stopOpacity=".82" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <filter id={id + '-shadow'} x="-40%" y="-30%" width="180%" height="190%"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      <ellipse cx="101" cy="183" rx="48" ry="8" fill="#274e3d" opacity=".22" filter={'url(#' + id + '-shadow)'} />
      {species === 'cat' && <path d="M139 145q43-7 33-50-5-21-25-17-14 4-6 17 8 10 12 20 4 15-16 22z" fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="3" strokeLinecap="round" />}
      {species === 'puppy' && <path d="M135 137q25 8 23-9-2-10-15-7" fill="none" stroke={palette.dark} strokeWidth="9" strokeLinecap="round" />}

      {species === 'bird' ? (
        <g>
          <path d="M71 146l-17 22 24-4 11 14 9-30zM127 146l17 22-24-4-11 14-9-30z" fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="100" cy="139" rx="42" ry="39" fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="3" />
          <ellipse cx="100" cy="151" rx="25" ry="21" fill={'url(#' + id + '-cream)'} />
          <path d="M72 67q-17-31 1-40 21 10 23 35M128 67q17-31-1-40-21 10-23 35" fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="100" cy="86" rx="43" ry="40" fill={'url(#' + id + '-face)'} stroke={palette.line} strokeWidth="3" />
          <Face species={species} state={state} palette={palette} id={id} />
          <path d="M82 174l-5 8m41-8 5 8" stroke="#d77818" strokeWidth="5" strokeLinecap="round" />
        </g>
      ) : species === 'turtle' ? (
        <g>
          <ellipse cx="100" cy="140" rx="47" ry="31" fill="#438d3d" stroke={palette.line} strokeWidth="3" />
          <path d="M60 126q-1-48 41-58 44 4 46 58-37 28-87 0z" fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="4" />
          <path d="M101 71l-1 78M61 111l82 0M73 88l28 16 30-17M72 137l29-18 28 18" fill="none" stroke="#286b3d" strokeWidth="4" opacity=".9" />
          <path d="M72 144q-21 7-21 23 10 11 27 1m53-24q21 7 21 23-10 11-27 1" fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="101" cy="108" rx="34" ry="32" fill={'url(#' + id + '-face)'} stroke={palette.line} strokeWidth="3" />
          <Face species={species} state={state} palette={palette} id={id} />
        </g>
      ) : (
        <g>
          {species === 'rabbit' ? (
            <g>
              <path d="M82 70Q47 5 64 6q27 0 35 62M118 70q35-65 18-64-27 0-35 62" fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="3" />
              <path d="M82 57Q64 17 68 18q18 5 24 41M118 57q18-40 14-39-18 5-24 41" fill={palette.inner} opacity=".9" />
            </g>
          ) : species === 'cat' ? (
            <g>
              <path d="M59 79l4-49q3-12 13-2l25 25M141 79l-4-49q-3-12-13-2l-25 25" fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="3" strokeLinejoin="round" />
              <path d="M67 58l1-16q1-7 7-2l14 13M133 58l-1-16q-1-7-7-2l-14 13" fill={palette.inner} opacity=".94" />
            </g>
          ) : (
            <g>
              <ellipse cx="56" cy="81" rx="20" ry="31" fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="2.5" transform="rotate(-24 56 81)" />
              <ellipse cx="144" cy="81" rx="20" ry="31" fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="2.5" transform="rotate(24 144 81)" />
              <ellipse cx="56" cy="82" rx="10" ry="18" fill={palette.inner} opacity=".8" transform="rotate(-24 56 82)" />
              <ellipse cx="144" cy="82" rx="10" ry="18" fill={palette.inner} opacity=".8" transform="rotate(24 144 82)" />
            </g>
          )}
          <ellipse cx="101" cy="144" rx={species === 'hamster' ? 43 : 39} ry={species === 'hamster' ? 37 : 34} fill={'url(#' + id + '-body)'} stroke={palette.line} strokeWidth="3" />
          <ellipse cx="78" cy="165" rx="14" ry="8" fill={'url(#' + id + '-cream)'} stroke={palette.line} strokeWidth="1.5" />
          <ellipse cx="124" cy="165" rx="14" ry="8" fill={'url(#' + id + '-cream)'} stroke={palette.line} strokeWidth="1.5" />
          <circle cx="101" cy="85" r="46" fill={'url(#' + id + '-face)'} stroke={palette.line} strokeWidth="3" />
          {species === 'hamster' && <g><circle cx="61" cy="111" r="14" fill={'url(#' + id + '-cream)'} /><circle cx="141" cy="111" r="14" fill={'url(#' + id + '-cream)'} /></g>}
          {species === 'puppy' && <path d="M70 129q31 11 62 0" fill="none" stroke="#c77835" strokeWidth="2.4" opacity=".7" />}
          {species === 'cat' && <g fill="none" stroke="#766a68" strokeLinecap="round" strokeWidth="3"><path d="M69 62l8 11m-12-1 10 10m46-20-8 11m12-1-10 10" /></g>}
          <Face species={species} state={state} palette={palette} id={id} />
          {species === 'puppy' && <g><path d="M65 139q36 21 72 0l-4 12q-34 18-64 0z" fill="#39afd3" stroke="#187da0" strokeWidth="2" /><circle cx="101" cy="154" r="7" fill="#ffd14b" stroke="#bd7929" strokeWidth="2" /></g>}
          {species === 'rabbit' && <path d="M92 62q9 6 18 0l-1 12q-8 5-16 0z" fill="#e7576d" stroke="#ba3e58" strokeWidth="2" />}
        </g>
      )}
      <ellipse cx="74" cy="47" rx="15" ry="8" fill={'url(#' + id + '-shine)'} transform="rotate(-36 74 47)" />
      {sleepy && <text x="148" y="42" className="pet-sleep-z">z</text>}
    </svg>
  );
}
