import { courseTitle } from '../content/curriculum/library.js';
import { reviewTargets } from '../content/curriculum/books.js';
import { learnedCards, pendingTargets, studyStatus } from '../content/curriculum/studyProgress.js';
import { Art } from './BookArt.jsx';

export function BookCollection({ book, review, play, onLearn }) {
  const current = !review && book.completed <= book.location && book.lessons[book.completed];
  const rows = book.lessons.slice(0, book.completed + (current ? 1 : 0));
  return <div className="page book-page">
    <div className="book-map">
      <header className="book-header">
        <div><small>{book.metadata.title} · {book.metadata.bookLevel}</small><h1>本册词卡</h1></div>
        <button className="book-exit" onClick={onLearn}>回到教材</button>
      </header>
      {!rows.length && <p>学过的词卡会出现在这里。</p>}
      {rows.map((lesson, index) => {
        const sets = lesson.sets?.filter(set => studyStatus(book, index, set.id).done) || [];
        const extra = lesson.sets ? learnedCards(book, index).filter(w => !lesson.words.some(card => card.id === w.id)) : [];
        const misses = [...reviewTargets(book, index), ...sets.flatMap(set => pendingTargets(book, index, set))];
        return <section className="book-unit card-unit" key={lesson.lessonId + index}>
          <small>{index === book.completed ? '当前课' : '已学'} · {courseTitle(lesson)} {lesson.section}</small>
          <h2>{lesson.opening?.title || lesson.title}</h2>
          {lesson.opening?.lines.map(({ en }) => <button className="book-repeat" key={en} onClick={() => play(en)}>🔊 {en}</button>)}
          {lesson.opening && <strong>词卡练习 · {lesson.title}</strong>}
          <div className="course-cards">
            {[...lesson.words, ...extra].map(word => <button key={word.id || word.en} onClick={() => play(word.en)}>
              <Art word={word} /><strong lang="en">{word.en}</strong><span>{word.zh}</span>
              {misses.includes(word.en) && <small>再练一练</small>}
            </button>)}
          </div>
          {lesson.patterns.map(sentence => <button key={sentence} className="book-repeat" onClick={() => play(sentence)}>🔊 {sentence}</button>)}
          {sets.filter(set => set.kind === 'reply').map(set => <details className="study-menu" key={set.id}>
            <summary>练过的对话</summary>
            {set.words.map(word => <div key={word.id}>
              <button className="book-repeat" onClick={() => play(word.sentence)}>🔊 {word.sentence}</button>
              <button className="book-repeat" onClick={() => play(word.en)}>🔊 {word.en}</button>
            </div>)}
          </details>)}
        </section>;
      }).reverse()}
    </div>
  </div>;
}
