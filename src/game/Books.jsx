import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../assets/manifest.js';
import { activeBook, allowed, recordMiss, reviewTargets } from '../content/curriculum/books.js';
import { Art } from './BookArt.jsx';
import { bookModeName, chooseCourse, courseTitle, library, saveBook, series } from '../content/curriculum/library.js';
import { completePractice, createPractice } from './bookPractice.js';
import './books.css';

function DialoguePreview({ scene, play, hints, active }) {
  return <section className="book-opening">
    <strong>听对话 · {scene.title}</strong>
    {scene.lines.map((line, i) => <button key={i} className={active === i ? 'is-playing' : ''}
      onClick={() => play(line.en)}>
      <img src={assetUrl(i % 2 ? 'pet.cat.happy' : 'pet.puppy.happy')} alt={i % 2 ? '可可' : '皮皮'} />
      <span><b lang="en">{line.en}</b>{hints && <small>{line.zh}</small>}</span>
      <img src={assetUrl('icon.speaker')} alt="听一听" />
    </button>)}
  </section>;
}

function CourseMap({ book, review, start, message, onEndReview, state, save, play, onBooks, guest, hints }) {
  const next = book.lessons[book.completed];
  const limited = next && book.completed > book.location;
  return <div className="page book-page">
    <div className="book-map">
      <header className="book-header">
        <div><small>{review ? '教材复习' : bookModeName(book)} · {book.metadata.bookLevel}</small>
          <h1>{book.metadata.title}</h1></div>
        <strong>{book.completed} / {book.lessons.length} 课</strong>
      </header>
      {!review && <div className="book-switch">
        <label>切换教材
          <select value={book.textbookId} onChange={e => save(chooseCourse(state, e.target.value))}>
            {!book.metadata.sources && <option value={book.textbookId}>{book.metadata.title}</option>}
            {series.map(item => <optgroup key={item.id} label={item.name + ' · ' + item.editor}>
              {library.filter(volume => volume.candidateId === item.id).map(volume =>
                <option key={volume.textbookId} value={volume.textbookId}>{item.name} · {volume.metadata.bookLevel}</option>)}
            </optgroup>)}
          </select>
        </label>
        {!guest && <button onClick={() => onBooks('collection')}>本册词卡</button>}
      </div>}
      {message && <div role="status" className="book-success">{message}</div>}
      {onEndReview && <button className="book-action" onClick={onEndReview}>回到本册目录</button>}
      {review && !book.completed && <p>学完第一课后，就可以在这里复习。</p>}
      {!review && limited && <p>已经学到家长设置的位置啦。可以选一课再玩一次。</p>}
      {!review && !next && <p>本册全部完成啦，可以和小伙伴一起复习。</p>}
      {!review && next && !limited && <section className="book-feature">
        <small>第 {book.completed + 1} 课 {next.section && ' · ' + next.section}</small>
        <h2>{courseTitle(next)}</h2>
        {next.opening && <DialoguePreview key={next.lessonId} scene={next.opening} play={play} hints={hints} />}
        <button className="book-action" onClick={() => start(book.completed)}>{book.completed ? '继续学习' : '开始第一课'} →</button>
        <p>词卡练习 · {next.title}</p>
        <div className="course-cards">
          {next.words.map(word => <button key={word.en} onClick={() => play(word.en)} aria-label={'听 ' + word.en}>
            <Art word={word} /><strong lang="en">{word.en}</strong><span>{word.zh}</span>
          </button>)}
        </div>
        {next.patterns[0] && <button className="book-repeat" onClick={() => play(next.patterns[0])}>🔊 {next.patterns[0]}</button>}
      </section>}
      <h2 className="book-toc-heading">{review ? '已学课程' : '本册目录'}</h2>
      {book.lessons.map((lesson, i) => {
        const done = i < book.completed;
        if (review && !done) return null;
        const missed = reviewTargets(book, i);
        const unlocked = allowed(book, i, done);
        return <section key={i} className={'book-unit ' + (done ? 'done' : unlocked ? 'current' : 'locked')}>
          <button className="book-row" disabled={!unlocked} onClick={() => start(i, done)}>
            <span className="book-number">{done ? '✓' : i + 1}</span>
            <span className="book-row-copy"><small>{courseTitle(lesson)} {lesson.section}</small>
              <strong>{lesson.opening?.title || lesson.title}</strong></span>
            <span className="book-row-action">{done ? '整课复习' : unlocked ? '开始 →' : '未解锁'}</span>
          </button>
          {missed.length > 0 && <button className="book-retry" onClick={() => start(i, true, true)}>错题复习 · {missed.length} 项 →</button>}
        </section>;
      })}
    </div>
  </div>;
}

const instructions = {
  teach: '听一听，跟着说',
  listen: '听声音，选图片',
  match: '看图片，听一听哪个声音配得上',
  pet: '听小伙伴说一句话，帮它找图卡',
};

export function BookPlayer({ state, save, onCorrect, play, onExtension, settings = {}, pet, onStop, reviewOnly, onEndReview }) {
  const book = activeBook(state);
  const [session, setSession] = useState(null);
  const [lineIndex, setLineIndex] = useState(-1);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState('');
  const [fallback, setFallback] = useState(false);
  const [pictureHint, setPictureHint] = useState(false);
  const voice = useRef(0);
  const review = state.mode === 'review' || reviewOnly;
  const visual = settings.muted || fallback || pictureHint;
  useEffect(() => () => { voice.current++; onStop?.(); }, [onStop]);
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [session?.index, session?.opening, book?.textbookId]);
  if (state.mode === 'extension') return <div className="page book-page"><div className="book-map">
    <header className="book-header"><h1>宠物拓展</h1></header>
    <p>照护、商店和词卡可以自由练习，不影响教材进度。</p>
    {[['home','宠物照护'],['shop','商店'],['collection','词卡']].map(([id,title]) =>
      <button className="book-action" key={id} onClick={() => onExtension(id)}>{title} →</button>)}
  </div></div>;
  if (!book) return null;

  async function speak(text) {
    const id = ++voice.current;
    const result = await play(text);
    if (voice.current === id && result?.fallback) setFallback(true);
  }
  async function readDialogue(scene, only) {
    const id = ++voice.current;
    for (const [i, line] of scene.lines.entries()) {
      if (only !== undefined && only !== line.en) continue;
      setLineIndex(i);
      const result = await play(line.en);
      if (voice.current !== id) return;
      if (result?.fallback) setFallback(true);
      if (!result?.played) break;
    }
    setLineIndex(-1);
  }

  function show(next) {
    setLineIndex(-1);
    setMessage('');
    setPictureHint(false);
    setSelected('');
    setSession(next);
    const round = next?.rounds[next.step];
    if (round && round.type !== 'match') speak(round.prompt);
    else {
      voice.current++;
      onStop?.();
      if (round && settings.chineseHints !== false && next.rounds[next.step - 1]?.type !== 'match') {
        play('点一点喇叭，选出图片的声音。', { lang: 'zh-CN' });
      }
    }
  }
  function start(index, retry = false, mistakesOnly = false) {
    const next = createPractice(book, index, retry, mistakesOnly);
    if (!next) return;
    const opening = book.lessons[index].opening;
    if (!opening || mistakesOnly) return show(next);
    setMessage('');
    setSession({ ...next, opening: true });
    readDialogue(opening);
  }
  if (!session) return <CourseMap hints={settings.chineseHints !== false} state={state} save={next => { setMessage(''); onStop?.(); save(next); }} play={play} guest={!pet} onBooks={onExtension} onEndReview={reviewOnly && state.mode !== 'review' ? onEndReview : undefined} book={book} review={review} start={start} message={message} />;
  const { index, retry, step, rounds } = session;
  const { type, target, card, prompt, choices } = rounds[step];
  const lesson = book.lessons[index];
  if (session.opening) return <div className="page book-page">
    <section className="book-stage scene-practice">
      <header>
        <button className="book-exit" onClick={() => show(null)}>← 目录</button>
        <strong>{courseTitle(lesson)} {lesson.section}</strong>
      </header>
      <DialoguePreview scene={lesson.opening} play={en => readDialogue(lesson.opening, en)}
        hints={settings.chineseHints !== false} active={lineIndex} />
      <small>{visual ? '可以看图，和小伙伴一起练习' : '点一句听一听，试着跟小伙伴说一说'}</small>
      <button className="book-repeat" onClick={() => readDialogue(lesson.opening)}>
        <img src={assetUrl('icon.speaker')} alt="" /> 再听对话
      </button>
      <button className="book-action" onClick={() => show({ ...session, opening: false })}>练习词卡 →</button>
    </section>
  </div>;
  const match = type === 'match';
  function advance(answer) {
    if (type !== 'teach' && answer !== target) {
      save(saveBook(state, recordMiss(book, index, target)));
      if (retry && !session.missedAgain.includes(target)) {
        setSession({ ...session, missedAgain: [...session.missedAgain, target] });
      }
      setMessage('再听一次，慢慢来');
      setSelected('');
      speak(prompt);
      return;
    }
    const feedback = type === 'teach' ? '' : onCorrect?.(session);
    if (step + 1 < rounds.length) {
      show({ ...session, step: step + 1 });
    } else {
      if (!onCorrect) save(saveBook(state, completePractice(book, session)));
      show(null);
      setMessage((retry ? '复习完成！' : '本课完成！') + (feedback || ''));
      return;
    }
    if (feedback) setMessage(feedback);
  }
  const isTeaching = type === 'teach';
  return <div className="page book-page">
    <section className="book-stage">
      <header>
        <button className="book-exit" onClick={() => show(null)}>← 目录</button>
        <div><small>{courseTitle(lesson)} {lesson.section}</small><strong>{retry ? '复习 · ' : ''}{lesson.title}</strong></div>
        <small>{step + 1} / {rounds.length}</small>
      </header>
      <progress aria-label="本课进度" value={step + 1} max={rounds.length} />
      {!isTeaching && <div role="status" className="book-feedback">{message || (retry ? '复习中' : '每题首次答对 +1 金币')}</div>}
      {type === 'pet' && <img className="book-buddy" alt="小伙伴" src={assetUrl('pet.' + (pet?.species || 'puppy') + '.happy')} />}
      <h2>{visual && !isTeaching ? '找出相同的图卡' : instructions[type]}</h2>
      {visual && !isTeaching && <small>{settings.muted ? '静音中' : pictureHint ? '图片提示' : '暂时没有语音'} · 看图配对也可以完成</small>}
      {(isTeaching || match || visual) && <div className="book-model"><Art word={card} />
        {isTeaching && <><strong lang="en">{target}</strong>{settings.chineseHints !== false && <span>{card.zh}</span>}</>}
      </div>}
      {!match && <button className="book-repeat" onClick={() => speak(prompt)}>
        <img src={assetUrl('icon.speaker')} alt="" /> 再听一次
      </button>}
      {type === 'pet' && <strong className="book-sentence" lang="en">{prompt}</strong>}
      {isTeaching ? <button className="book-action" onClick={() => advance()}>{rounds[step+1].type === 'teach' ? '下一个词' : '开始挑战'} →</button> :
        <div className="book-choices" key={step}>
          {choices.map((word, i) => <button key={word.en} className="book-choice" aria-pressed={match ? selected === word.en : undefined}
            aria-label={match && !visual ? '试听 ' + (i + 1) : word.zh}
            onClick={() => {
              if (!match) return advance(word.en);
              setSelected(word.en);
              setMessage('');
              speak(word.en);
            }}>
            {match && !visual ? <><img src={assetUrl('icon.speaker')} alt="" /><span>{i+1}</span></> : <Art word={word} />}
          </button>)}
        </div>}
      {match && <button className="book-action" disabled={!selected} onClick={() => advance(selected)}>✓ {visual ? '选这张图' : '选这个声音'}</button>}
      {!visual && !isTeaching && <button className="book-hint" onClick={() => setPictureHint(true)}>💡 看图提示</button>}

    </section>
  </div>;
}
