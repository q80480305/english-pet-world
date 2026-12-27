import { useId, useState } from 'react';
import { petSpriteAsset } from '../assets/manifest.js';

const appearances = {
  puppy: { light: '#ffe1a0', mid: '#eda045', shade: '#ca682d', dark: '#98502b', cream: '#fff4dc', line: '#99512f', ear: '#cc7651', accent: '#38afd0' },
  cat: { light: '#fff5e9', mid: '#c1b5ab', shade: '#887c79', dark: '#62575a', cream: '#fff8ee', line: '#65565a', ear: '#df9294', accent: '#ed8d97' },
  rabbit: { light: '#fffefa', mid: '#f6e6df', shade: '#dfc6bf', dark: '#b48780', cream: '#fff9f1', line: '#a77a79', ear: '#ef9da0', accent: '#df7180' },
  hamster: { light: '#ffe8b6', mid: '#e9a654', shade: '#ca743b', dark: '#a7522d', cream: '#fff4da', line: '#9e562e', ear: '#d77b61', accent: '#e9a042' },
  turtle: { light: '#b9ee63', mid: '#6fc24c', shade: '#489a43', dark: '#287041', cream: '#e8db99', line: '#286843', ear: '#73c94d', accent: '#f0bd54' },
  bird: { light: '#fff08d', mid: '#ffca3f', shade: '#f1a721', dark: '#c87919', cream: '#fff5c7', line: '#b87520', ear: '#ffd654', accent: '#ed8922' },
};

const names = { puppy: '小狗', cat: '小猫', rabbit: '兔子', hamster: '仓鼠', turtle: '小乌龟', bird: '小鸟' };

function Face({ species, state, palette }) {
  const sleeping = state === 'sleep';
  const surprised = state === 'surprised';
  const joyful = ['happy', 'celebrate', 'play', 'eat', 'wash', 'comfort'].includes(state);
  const eyeY = species === 'bird' ? 91 : 87;

  return (
    <g className="pet-face">
      {sleeping ? (
        <g fill="none" stroke={palette.line} strokeLinecap="round" strokeWidth="4">
          <path d="M67 89q12 11 24 0" /><path d="M109 89q12 11 24 0" />
        </g>
      ) : joyful ? (
        <g fill="none" stroke={palette.line} strokeLinecap="round" strokeWidth="4.5">
          <path d="M67 88q12-15 24 0" /><path d="M109 88q12-15 24 0" />
        </g>
      ) : (
        <g>
          <ellipse cx="79" cy={eyeY} rx={surprised ? 13 : 11} ry={surprised ? 16 : 14} fill="#563c31" />
          <ellipse cx="121" cy={eyeY} rx={surprised ? 13 : 11} ry={surprised ? 16 : 14} fill="#563c31" />
          <ellipse cx="76" cy={eyeY - 5} rx="4" ry="5.5" fill="#fff" />
          <ellipse cx="118" cy={eyeY - 5} rx="4" ry="5.5" fill="#fff" />
          <circle cx="84" cy={eyeY + 5} r="2" fill="#fff" opacity=".95" />
          <circle cx="126" cy={eyeY + 5} r="2" fill="#fff" opacity=".95" />
          {surprised && <g fill="none" stroke={palette.line} strokeLinecap="round" strokeWidth="2.4"><path d="M68 67q10-5 17-1" /><path d="M115 66q8-5 17 1" /></g>}
        </g>
      )}

      {species !== 'bird' && species !== 'turtle' && (
        <g fill="#f58d91" opacity=".68"><ellipse cx="58" cy="108" rx="10" ry="6" /><ellipse cx="142" cy="108" rx="10" ry="6" /></g>
      )}

      {species === 'puppy' && (
        <g>
          <ellipse cx="91" cy="112" rx="16" ry="11" fill="#fff1d9" opacity=".9" />
          <ellipse cx="109" cy="112" rx="16" ry="11" fill="#fff1d9" opacity=".9" />
          <path d="M88 105q12-7 24 0" fill="none" stroke="#fff9e8" strokeWidth="2.4" strokeLinecap="round" opacity=".9" />
        </g>
      )}

      {species === 'bird' ? (
        <path d="M91 105q9-6 18 0l-9 14z" fill="#ed8b20" stroke="#bd711f" strokeWidth="2.2" strokeLinejoin="round" />
      ) : species === 'turtle' ? (
        <path d="M94 104l7 6-7 6-7-6z" fill="#f4ba5c" stroke={palette.line} strokeWidth="2" strokeLinejoin="round" />
      ) : (
        <ellipse cx="100" cy="103" rx={species === 'puppy' ? 7.5 : 6} ry="5" fill={species === 'puppy' ? '#54372f' : palette.accent} stroke={species === 'puppy' ? '#54372f' : palette.line} strokeWidth="1.4" />
      )}

      {surprised ? (
        <ellipse cx="100" cy="120" rx="7" ry="10" fill="#75433b" />
      ) : sleeping ? (
        <path d="M100 111q-7 8-14 2" fill="none" stroke={palette.line} strokeWidth="2.5" strokeLinecap="round" />
      ) : (
        <path d={joyful ? 'M100 111q-9 14-18 1m18-1q9 14 18 1' : 'M100 110v5q-7 8-14 1m14-1q7 8 14 1'} fill="none" stroke={palette.line} strokeLinecap="round" strokeWidth="2.7" />
      )}

      {species === 'cat' && <g fill="none" stroke="#78696a" strokeLinecap="round" strokeWidth="2.2"><path d="M60 102l15 2m-15 6 14-1m51-5 15-2m-14 8 14 1" /></g>}
      {(species === 'rabbit' || species === 'hamster') && <path d="M93 124q7-7 14 0v8q-7 5-14 0z" fill="#fff8ee" stroke="#d8b2a9" strokeWidth="1.3" />}
      {species === 'puppy' && <path d="M82 126q18 8 36 0" fill="none" stroke="#d88b4c" strokeWidth="2.2" opacity=".8" />}
      <path d="M66 52q9-15 20-17" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
    </g>
  );
}

function RenderDetails({ species, palette }) {
  const warmStroke = species === 'turtle' ? '#d8f59a' : '#fff9e9';
  return (
    <g className="pet-render-details" pointerEvents="none">
      <path d="M66 77q5-12 15-17" fill="none" stroke={warmStroke} strokeWidth="3.2" strokeLinecap="round" opacity=".62" />
      <path d="M57 132q7 7 14 8m72-8q-7 7-14 8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".34" />
      {species === 'puppy' && <g fill="none" stroke="#fff5df" strokeLinecap="round" opacity=".68"><path d="M70 70q-6 9-4 19" strokeWidth="2.5" /><path d="M133 70q6 9 4 19" strokeWidth="2.5" /><path d="M77 149q9 5 18 5" strokeWidth="2.2" /></g>}
      {species === 'cat' && <g fill="none" stroke="#fff" strokeLinecap="round" opacity=".58"><path d="M72 66l10 8m46-8-10 8" strokeWidth="2.2" /><path d="M78 150q8 5 15 5" strokeWidth="2.4" /></g>}
      {species === 'rabbit' && <g fill="none" stroke="#fff" strokeLinecap="round" opacity=".6"><path d="M72 22q10 12 14 29" strokeWidth="2.4" /><path d="M128 22q-10 12-14 29" strokeWidth="2.4" /><path d="M74 147q10 5 19 5" strokeWidth="2.3" /></g>}
      {species === 'hamster' && <g fill="none" stroke="#fff8e2" strokeLinecap="round" opacity=".72"><path d="M60 60q5 5 9 13m71-13q-5 5-9 13" strokeWidth="2.4" /><path d="M75 145q10 6 19 6" strokeWidth="2.5" /></g>}
      {species === 'turtle' && <g fill="none" stroke="#ecffb7" strokeLinecap="round" opacity=".72"><path d="M72 117q10-10 22-13" strokeWidth="2.5" /><path d="M79 145q8 5 15 5" strokeWidth="2.2" /></g>}
      {species === 'bird' && <g fill="none" stroke="#fff8b9" strokeLinecap="round" opacity=".72"><path d="M73 76q7-10 15-13" strokeWidth="2.7" /><path d="M61 143q8-7 15-9" strokeWidth="2.3" /><path d="M124 143q8-7 15-9" strokeWidth="2.3" /></g>}
      <circle cx="103" cy="101" r="1.8" fill="#fff" opacity=".62" />
      <path d="M91 169q9 4 18 0" fill="none" stroke={palette.line} strokeWidth="1.7" strokeLinecap="round" opacity=".26" />
    </g>
  );
}

export function PetArtwork({ species = 'puppy', state = 'idle', className = '', label }) {
  const id = useId().replace(/:/g, '');
  const spriteUrl = petSpriteAsset(species, state);
  const [failedSpriteUrl, setFailedSpriteUrl] = useState('');
  const palette = appearances[species] || appearances.puppy;
  const isSleeping = state === 'sleep';
  const imageClass = 'pet-image pet-illustration pet-' + species + ' pet-state-' + state + ' ' + className;

  if (failedSpriteUrl !== spriteUrl) {
    return <img className={imageClass} src={spriteUrl} alt={label || names[species] || '宠物伙伴'} onError={() => setFailedSpriteUrl(spriteUrl)} />;
  }

  return (
    <svg className={imageClass} viewBox="0 0 200 200" role="img" aria-label={label || names[species] || '宠物伙伴'}>
      <defs>
        <radialGradient id={id + '-fur'} cx="30%" cy="17%" r="88%"><stop stopColor={palette.light} /><stop offset=".42" stopColor={palette.mid} /><stop offset=".78" stopColor={palette.shade} /><stop offset="1" stopColor={palette.dark} /></radialGradient>
        <radialGradient id={id + '-face'} cx="30%" cy="16%" r="92%"><stop stopColor={palette.light} /><stop offset=".56" stopColor={palette.mid} /><stop offset="1" stopColor={palette.shade} /></radialGradient>
        <linearGradient id={id + '-cream'} x1=".1" y1="0" x2=".65" y2="1"><stop stopColor="#fffef8" /><stop offset="1" stopColor={palette.cream} /></linearGradient>
        <linearGradient id={id + '-shell'} x1=".15" y1="0" x2=".75" y2="1"><stop stopColor="#c2ec66" /><stop offset=".55" stopColor="#7bc34a" /><stop offset="1" stopColor="#367948" /></linearGradient>
        <radialGradient id={id + '-glow'}><stop stopColor="#fff" stopOpacity=".82" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <filter id={id + '-blur'} x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="4" /></filter>
        <filter id={id + '-lift'} x="-20%" y="-20%" width="140%" height="155%"><feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#60432d" floodOpacity=".2" /></filter>
      </defs>

      <ellipse cx="100" cy="183" rx="48" ry="8" fill="#38563d" opacity=".23" filter={'url(#' + id + '-blur)'} />

      {species === 'puppy' && <path d="M137 142q24 9 23-7-1-9-13-8" fill="none" stroke={palette.dark} strokeWidth="9" strokeLinecap="round" />}
      {species === 'cat' && <path d="M134 145q38 8 35-25-2-19-18-17-13 2-7 14 9 15 1 19-4 2-11 1z" fill="none" stroke={palette.dark} strokeWidth="8" strokeLinecap="round" />}
      {species === 'rabbit' && <ellipse cx="132" cy="156" rx="16" ry="12" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="2.2" />}

      {species === 'turtle' ? (
        <g filter={'url(#' + id + '-lift)'}>
          <path d="M62 125q-9 18-17 20 0 13 15 12 13-1 17-16m61-16q9 18 17 20 0 13-15 12-13-1-17-16" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="2.8" strokeLinejoin="round" />
          <ellipse cx="100" cy="131" rx="47" ry="34" fill={'url(#' + id + '-shell)'} stroke="#286843" strokeWidth="3.2" />
          <path d="M100 98v66M57 127q21 7 43 3 24 4 43-4M68 107q10 15 32 22 21-8 31-22M69 151q13-14 31-22 20 9 31 22" fill="none" stroke="#387a43" strokeWidth="3.2" strokeLinecap="round" opacity=".88" />
          <path d="M72 115q-6 9-5 19m63-18q6 9 5 19" fill="none" stroke="#b5e76a" strokeWidth="2" strokeLinecap="round" opacity=".8" />
          <ellipse cx="100" cy="151" rx="29" ry="20" fill={'url(#' + id + '-cream)'} stroke="#9d9e5b" strokeWidth="2" />
          <path d="M83 144q17 9 34 0m-31 12q14 8 28 1" fill="none" stroke="#c3b36f" strokeWidth="1.5" opacity=".75" />
          <ellipse cx="100" cy="93" rx="39" ry="36" fill={'url(#' + id + '-face)'} stroke={palette.line} strokeWidth="3" />
          <ellipse cx="71" cy="146" rx="10" ry="6" fill={'url(#' + id + '-glow)'} opacity=".65" />
          <Face species={species} state={state} palette={palette} />
        </g>
      ) : species === 'bird' ? (
        <g filter={'url(#' + id + '-lift)'}>
          <path d="M73 129q-21 10-24 31 18 2 33-15m45-16q21 10 24 31-18 2-33-15" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="100" cy="143" rx="42" ry="36" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="3" />
          <ellipse cx="100" cy="155" rx="25" ry="20" fill={'url(#' + id + '-cream)'} />
          <path d="M72 68q-10-28 4-33 17 8 21 28m31 5q10-28-4-33-17 8-21 28" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M89 55q-5-24 5-29 10 15 5 30m10-1q1-24 12-27 7 17-3 31" fill={palette.accent} stroke={palette.line} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="100" cy="88" rx="42" ry="40" fill={'url(#' + id + '-face)'} stroke={palette.line} strokeWidth="3" />
          <path d="M85 177l-4 5m34-5 4 5" stroke="#d8831c" strokeWidth="4.5" strokeLinecap="round" />
          <Face species={species} state={state} palette={palette} />
        </g>
      ) : (
        <g filter={'url(#' + id + '-lift)'}>
          <ellipse cx="100" cy="144" rx={species === 'hamster' ? 44 : 41} ry="35" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="3" />
          <ellipse cx="76" cy="165" rx="15" ry="8.5" fill={'url(#' + id + '-cream)'} stroke={palette.line} strokeWidth="1.8" />
          <ellipse cx="124" cy="165" rx="15" ry="8.5" fill={'url(#' + id + '-cream)'} stroke={palette.line} strokeWidth="1.8" />
          <path d="M75 164q6 4 12 0m29 0q6 4 12 0" fill="none" stroke="#d3b59b" strokeWidth="1.3" strokeLinecap="round" />

          {species === 'rabbit' ? (
            <g>
              <path d="M82 67Q48 3 64 5q27 2 37 61M118 67q34-64 18-62-27 2-37 61" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="3" strokeLinejoin="round" />
              <path d="M82 53Q67 17 68 18q18 7 24 39m26-4q15-36 14-35-18 7-24 39" fill={palette.ear} opacity=".88" />
              <path d="M90 48q10-11 20 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".82" />
            </g>
          ) : species === 'cat' ? (
            <g>
              <path d="M58 79l4-49q3-13 14-3l27 27m39 25-4-49q-3-13-14-3l-27 27" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="3" strokeLinejoin="round" />
              <path d="M67 58l1-17q2-8 8-2l15 14m42 5-1-17q-2-8-8-2l-15 14" fill={palette.ear} opacity=".9" />
              <path d="M70 47q10 7 16 13m44-13q-10 7-16 13" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".72" />
            </g>
          ) : species === 'hamster' ? (
            <g>
              <ellipse cx="62" cy="65" rx="14" ry="17" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="2.5" />
              <ellipse cx="138" cy="65" rx="14" ry="17" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="2.5" />
              <ellipse cx="62" cy="66" rx="7" ry="9" fill={palette.ear} /><ellipse cx="138" cy="66" rx="7" ry="9" fill={palette.ear} />
            </g>
          ) : (
            <g>
              <path d="M68 62Q42 55 43 82q1 29 23 31 12-16 5-51z" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M132 62q26-7 25 20-1 29-23 31-12-16-5-51z" fill={'url(#' + id + '-fur)'} stroke={palette.line} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M58 73q-8 7-4 20 3 8 10 9m78-29q8 7 4 20-3 8-10 9" fill="none" stroke={palette.ear} strokeWidth="4" strokeLinecap="round" opacity=".76" />
            </g>
          )}

          <circle cx="100" cy="86" r="46" fill={'url(#' + id + '-face)'} stroke={palette.line} strokeWidth="3" />
          {species === 'puppy' && <path d="M97 43q5-3 8 1l-4 23-5-7z" fill="#fff3d7" opacity=".9" />}
          {species === 'cat' && <g fill="none" stroke="#766a6b" strokeWidth="4" strokeLinecap="round"><path d="M93 47l-5 8m12-9-2 10m11-9 5 8" /><path d="M66 82l9 5m51-5-9 5" opacity=".85" /></g>}
          {species === 'hamster' && <g><ellipse cx="61" cy="108" rx="18" ry="15" fill={'url(#' + id + '-cream)'} stroke="#d49a69" strokeWidth="1.5" /><ellipse cx="139" cy="108" rx="18" ry="15" fill={'url(#' + id + '-cream)'} stroke="#d49a69" strokeWidth="1.5" /><circle cx="69" cy="109" r="1.4" fill="#d18b67"/><circle cx="131" cy="109" r="1.4" fill="#d18b67"/></g>}
          {species === 'puppy' && <g><path d="M73 132q27 14 54 0l-3 12q-24 12-48 0z" fill={palette.accent} stroke="#2389a5" strokeWidth="2" /><circle cx="100" cy="145" r="7" fill="#ffd14e" stroke="#be7c2e" strokeWidth="1.8" /></g>}
          {species === 'rabbit' && <path d="M91 62q9 8 18 0l-1 11q-8 5-16 0z" fill="#dc7180" stroke="#b85868" strokeWidth="1.5" />}
          <Face species={species} state={state} palette={palette} />
        </g>
      )}

      <RenderDetails species={species} palette={palette} />
      <ellipse cx="82" cy="58" rx="13" ry="7" fill={'url(#' + id + '-glow)'} transform="rotate(-34 82 58)" opacity=".72" />
      {isSleeping && <text x="151" y="39" className="pet-sleep-z" fill="#fff" stroke="#76a6d7" strokeWidth="1.1">z</text>}
    </svg>
  );
}
