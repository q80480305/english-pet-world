import { assetUrl } from '../assets/manifest.js';
import { studyIcons } from '../content/curriculum/studyIcons.js';

export function Art({ word }) {
  if (word.image) return <img src={assetUrl(word.image)} aria-label={word.zh} alt={word.zh} />;
  if (word.dialogue) return <img src={assetUrl('pet.cat.happy')} alt="可可" />;
  if (!word.symbol) return <span>{word.zh}</span>;
  if (/^\d+$/.test(word.symbol)) {
    return <span className="number-cue" role="img" aria-label={word.zh}>
      <b>{word.symbol}</b>
      <span aria-hidden="true">{Array.from({ length: Number(word.symbol) }, (_, i) => <i key={i} />)}</span>
    </span>;
  }
  if (['big', 'small', 'short', 'long'].includes(word.id)) {
    return <span aria-label={word.zh} role="img" className={'size-cue ' + word.id} />;
  }
  const icons = studyIcons[word.id];
  if (icons) return <span className="study-art" aria-label={word.zh} role="img">
    {icons.map((file, i) => <img key={i} src={assetUrl('/assets/study/' + file)} alt="" />)}
  </span>;
  if (word.symbol.startsWith('📅')) {
    return <span aria-label={word.zh} role="img" className="weekday-cue">{word.symbol.slice(-1)}</span>;
  }
  return <span className="book-glyph" aria-label={word.zh} role="img">{word.symbol}</span>;
}
