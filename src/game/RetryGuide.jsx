import { assetUrl } from '../assets/manifest.js';
import './retryGuide.css';

// The two clips use the words the child actually saw. The surrounding prompt
// explains which detail matters, e.g. the number of fish or the colour of a hat.
export function RetryGuide({ selected, correct, hint, hints, muted, play }) {
  if (!correct || !hint) return null;
  const chinese = hints && hint.zh;
  const clue = chinese || hint.en;
  function clip(word, title, right) {
    const text = <><small>{title}</small><b lang="en">{word.en}</b>{hints && <span>{word.label}</span>}</>;
    const className = right ? 'retry-target' : 'retry-picked';
    return muted ? <div className={className}>{text}</div> :
      <button className={className} type="button" onClick={() => play(word.en, { rate: .68 })}>
        {text}<img src={assetUrl('icon.speaker')} alt="慢速听" />
      </button>;
  }
  return <section className="retry-guide" aria-label={selected ? '错题讲解' : '解题提示'}>
    <div className="retry-reason">
      <span role="status" lang={chinese ? 'zh-CN' : 'en'}>{clue}</span>
      {!muted && <button type="button" aria-label="听提示" onClick={() => play(clue, { lang: chinese ? 'zh-CN' : 'en-US', rate: .78 })}>
        <img src={assetUrl('icon.speaker')} alt="" />
      </button>}
    </div>
    {selected && <div className="retry-pair">
      {clip(selected, '刚才选了', false)}
      {clip(correct, '再找找它', true)}
    </div>}
  </section>;
}
