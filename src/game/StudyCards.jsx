import { assetUrl } from '../assets/manifest.js';
import { pendingTargets, questionProgress, studyStatus } from '../content/curriculum/studyProgress.js';
import { Art } from './BookArt.jsx';
import { focusRange } from './studyGuide.js';

export function StudyMenu({ book, index, start, review, returned }) {
  const all = book.lessons[index].sets;
  if (!all) return null;
  const sets = all.filter(set => !review || studyStatus(book, index, set.id).done);
  if (!sets.length) return null;
  const done = sets.filter(set => studyStatus(book, index, set.id).done).length;
  const count = sets.reduce((sum, set) => sum + set.words.length * 2, 0);
  const mistakes = sets.reduce((sum, set) => sum + pendingTargets(book, index, set).length, 0);
  return <details className="study-menu" open={returned || mistakes > 0}>
    <summary>
      <span>{review ? '分组复习' : '更多练习'} · {count} 题</span>
      <small>已完成 {done} / {sets.length} 组{mistakes > 0 && ' · 待复习 ' + mistakes + ' 项'}</small>
    </summary>
    {sets.map(set => {
      const status = studyStatus(book, index, set.id);
      const progress = questionProgress(book, index, set);
      const missed = pendingTargets(book, index, set);
      const [title, subject] = set.title.split(' · ');
      return <div key={set.id} className="study-entry">
        <button className="study-start" onClick={() => start(index, Boolean(status.done), false, set.id)}>
          <Art word={set.words[0]} />
          <span><strong>{title}</strong><small>{subject}</small>
            <small className="course-status-line">{progress.label} · {progress.completed} / {progress.total} 题</small></span>
          <b>{progress.resumable ? status.done ? '继续复习' : '继续 →' : status.done ? '✓ 再练' : '开始 →'}</b>
        </button>
        {status.done && missed.length > 0 && <button className="book-retry" onClick={() => start(index, true, true, set.id)}>
          {status.correctionPlace && '继续'}错题复习 · {missed.length} 项 →
        </button>}
      </div>;
    })}
  </details>;
}

export function ReadLine({ en, zh, speak }) {
  if (!speak) return <span className="study-read study-silent">
    <span lang="en">{en}</span>{zh && <small>{zh}</small>}
  </span>;
  return <button className="study-read" onClick={() => speak(en)}>
    <img src={assetUrl('icon.speaker')} alt="点读" />
    <span lang="en">{en}</span>
    {zh && <small>{zh}</small>}
  </button>;
}

export function ModelCard({ word, speak, hints, teaching, examples }) {
  if (word.dialogue) return <div className="study-dialogue">
    <ReadLine en={word.sentence} zh={hints && word.translation} speak={speak} />
    <ReadLine en={word.en} zh={hints && word.zh} speak={speak} />
    {hints && <small>{word.clue}</small>}
  </div>;
  return <>
    <div className="book-model">
      <Art word={word} />
      {teaching && <><strong lang="en">{word.en}</strong>{hints && <span>{word.zh}</span>}</>}
    </div>
    {teaching && examples && <>
      {hints && <small>{word.clue}</small>}
      {word.example && <ReadLine en={word.example} speak={speak} />}
      <ReadLine en={word.sentence} zh={hints && word.translation} speak={speak} />
    </>}
  </>;
}

export function GuideLine({ guide }) {
  const { line, focus, type } = guide;
  const range = focusRange(line, focus, type);
  return <strong className="guide-line" lang={type === 'clue' && !focus && /[一-龥]/.test(line) ? 'zh-CN' : 'en'}>
    {range ? <>{line.slice(0, range[0])}<mark>{line.slice(...range)}</mark>{line.slice(range[1])}</> : line}
  </strong>;
}

function ComparisonCard({ word, correct, speak, hints, guide, review }) {
  const { reverse, type } = guide;
  const letterExample = type === 'letter' && word.example;
  const extra = letterExample || (reverse ? word.en : word.sentence);
  const translation = letterExample ? '' : reverse ? word.zh : word.translation;
  return <div className={correct ? 'study-right' : 'study-other'}>
    <strong>{correct ? '✓ 这一题' : review ? '上次选的' : '刚才选的'}</strong>
    {!word.dialogue && <div className={correct ? 'book-model' : ''}><Art word={word} /></div>}
    <ReadLine en={correct ? guide.target : guide.selected} zh={hints && (reverse ? word.translation : word.zh)} speak={speak} />
    {extra && <details>
      <summary>{word.dialogue ? '看对话' : letterExample || reverse ? '看单词' : '看例句'}</summary>
      {hints && word.clue && <span>{word.clue}</span>}
      <ReadLine en={extra} zh={hints && translation} speak={speak} />
    </details>}
  </div>;
}

export function Explanation({ card, choice, guide, hints, speak, explain, review, choiceFirst }) {
  const slow = speak && (en => speak(en, { rate: .72 }));
  return <section className="study-explain" aria-label="错题讲解">
    <header className="study-reason">
      <div role="status"><GuideLine guide={guide} /><span lang={hints ? 'zh-CN' : 'en'}>{guide.reason}</span></div>
      {speak && <button className="book-repeat" onClick={explain}>
        <img src={assetUrl('icon.speaker')} alt="" /> 听讲解
      </button>}
    </header>
    {(choiceFirst ? [choice, card] : [card, choice]).map(word =>
      <ComparisonCard key={word.en} word={word} correct={word === card} speak={slow} hints={hints} guide={guide} review={review} />
    )}
  </section>;
}
