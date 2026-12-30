import { useState } from 'react';
import { courseTitle } from '../content/curriculum/library.js';
import { learnedCards, pendingTargets, studyStatus } from '../content/curriculum/studyProgress.js';
import { Art } from './BookArt.jsx';

export function BookCollection({ book, review, play, onLearn, hints = true }) {
  const [filter, setFilter] = useState('all');
  const current = !review && book.completed <= book.location && book.lessons[book.completed];
  const rows = book.lessons.slice(0, book.completed + (current ? 1 : 0)).map((lesson, index) => {
    const sets = lesson.sets?.filter(set => studyStatus(book, index, set.id).done) || [];
    const extra = lesson.sets ? learnedCards(book, index).filter(w => !lesson.words.some(card => card.id === w.id)) : [];
    const misses = new Set([...pendingTargets(book, index), ...sets.flatMap(set => pendingTargets(book, index, set))]);
    return { lesson, index, sets, extra, misses, cards: [...lesson.words, ...extra] };
  }).reverse();
  const filters = [['all', '全部词卡']];
  if (rows.some(row => row.extra.length)) filters.push(['extra', '补充词卡']);
  if (rows.some(row => row.cards.some(w => row.misses.has(w.en)))) filters.push(['review', '再练一练']);
  return <div className="page book-page">
    <div className="book-map">
      <header className="book-header">
        <div><small>{book.metadata.title} · {book.metadata.bookLevel}</small><h1>本册词卡</h1></div>
        <button className="book-exit" onClick={onLearn}>回到教材</button>
      </header>
      {!rows.length && <p>学过的词卡会出现在这里。</p>}
      {filters.length > 1 && <div className="card-filters" role="group" aria-label="筛选本册词卡">
        {filters.map(([value, label]) => <button key={value} aria-pressed={filter === value}
          onClick={() => setFilter(value)}>{label}</button>)}
      </div>}
      {rows.map(({ lesson, index, sets, extra, misses, cards }) => {
        const shown = filter === 'extra' ? extra : filter === 'review' ? cards.filter(w => misses.has(w.en)) : cards;
        if (!shown.length && filter !== 'all') return null;
        return <section className="book-unit card-unit" key={lesson.lessonId + index}>
          <small>{index === book.completed ? '当前课' : '已学'} · {courseTitle(lesson)} {lesson.section}</small>
          <h2>{lesson.opening?.title || lesson.title}</h2>
          {filter === 'all' && lesson.opening?.lines.map(({ en }) => <button className="book-repeat" key={en} onClick={() => play(en)}>🔊 {en}</button>)}
          {filter === 'all' && lesson.opening && <strong>词卡练习 · {lesson.title}</strong>}
          <div className="course-cards">
            {shown.map(word => <button key={word.id || word.en} onClick={() => play(word.en)}>
              <Art word={word} /><strong lang="en">{word.en}</strong>{hints && <span>{word.zh}</span>}
              {misses.has(word.en) && <small>再练一练</small>}
            </button>)}
          </div>
          {filter === 'all' && lesson.patterns.map(sentence => <button key={sentence} className="book-repeat" onClick={() => play(sentence)}>🔊 {sentence}</button>)}
          {filter === 'all' && sets.filter(set => set.kind === 'reply').map(set => <details className="study-menu" key={set.id}>
            <summary>练过的对话</summary>
            {set.words.map(word => <div key={word.id}>
              <button className="book-repeat" onClick={() => play(word.sentence)}>🔊 {word.sentence}</button>
              <button className="book-repeat" onClick={() => play(word.en)}>🔊 {word.en}</button>
            </div>)}
          </details>)}
        </section>;
      })}
    </div>
  </div>;
}
