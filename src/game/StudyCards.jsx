import { assetUrl } from '../assets/manifest.js';
import { pendingTargets, questionProgress, studyStatus } from '../content/curriculum/studyProgress.js';
import { Art } from './BookArt.jsx';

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

function ComparisonCard({ word, correct, speak, hints, reverse }) {
  return <div className={correct ? 'study-right' : 'study-other'}>
    <strong>{correct ? '✓ 这一题' : '刚才选的'}</strong>
    {!word.dialogue && <div className={correct ? 'book-model' : ''}><Art word={word} /></div>}
    <ReadLine en={reverse ? word.sentence : word.en} zh={hints && (reverse ? word.translation : word.zh)} speak={speak} />
    {hints && word.clue && <span>{word.clue}</span>}
    {word.sentence && <ReadLine en={reverse ? word.en : word.sentence} zh={hints && (reverse ? word.zh : word.translation)} speak={speak} />}
  </div>;
}

export function Explanation({ card, choice, type, hints, speak, explain }) {
  return <section className="study-explain" aria-label="错题讲解">
    <ComparisonCard word={card} correct speak={speak} hints={hints} reverse={type === 'ask'} />
    <ComparisonCard word={choice} speak={speak} hints={hints} reverse={type === 'ask'} />
    {hints && card.clue && <button className="book-repeat" onClick={explain}>
      <img src={assetUrl('icon.speaker')} alt="" /> 听讲解
    </button>}
  </section>;
}
