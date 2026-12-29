import { assetUrl } from '../assets/manifest.js';

export function Art({ word }) {
  if (word.image) return <img src={assetUrl(word.image)} alt={word.zh} />;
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
  return <span className="book-glyph" aria-label={word.zh} role="img">{word.symbol}</span>;
}
