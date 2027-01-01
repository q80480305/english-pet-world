import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { assetUrl } from '../assets/manifest.js';
import { activeBook, allowed, reviewTargets } from '../content/curriculum/books.js';
import { canStudy, mainCards, markCorrected, pendingTargets, questionProgress, recordStudyMiss, savePlace, studyStatus } from '../content/curriculum/studyProgress.js';
import { Art } from './BookArt.jsx';
import { Explanation, ModelCard, ReadLine, StudyMenu } from './StudyCards.jsx';
import { explanationLines, studyGuide } from './studyGuide.js';
import { PetPortrait } from './PetPortrait.jsx';
import { bookModeName, chooseCourse, courseTitle, library, saveBook, series } from '../content/curriculum/library.js';
import { completePractice, createPractice } from './bookPractice.js';
import './books.css';

function DialoguePreview({ scene, play, hints, active }) {
  return <section className="book-opening">
    <strong>{play ? '听对话' : '看对话'} · {scene.title}</strong>
    {scene.lines.map((line, i) => <button key={i} disabled={!play} className={active === i ? 'is-playing' : ''}
      onClick={() => play(line.en)}>
      <img src={assetUrl(i % 2 ? 'pet.cat.happy' : 'pet.puppy.happy')} alt={i % 2 ? '可可' : '皮皮'} />
      <span><b lang="en">{line.en}</b>{hints && <small>{line.zh}</small>}</span>
      {play && <img src={assetUrl('icon.speaker')} alt="听一听" />}
    </button>)}
  </section>;
}

function CourseProgress({ book, review, start }) {
  const groups = [];
  let latest;
  for (const [index, lesson] of book.lessons.entries()) {
    if (review && index >= book.completed) break;
    for (const set of [undefined, ...(lesson.sets || [])]) {
      const progress = questionProgress(book, index, set);
      if (review && !progress.done) continue;
      groups.push({ ...progress, extra: !!set, index, set });
      if (!canStudy(book, index, set?.id, progress.done)) continue;
      const status = studyStatus(book, index, set?.id);
      for (const mistakes of [false, true]) {
        const place = mistakes ? status.correctionPlace : status.place;
        if (!place || (latest && latest.time >= place.updatedAt)) continue;
        if (mistakes ? !progress.done || !pendingTargets(book, index, set).length : !progress.resumable) continue;
        latest = { time: place.updatedAt, index, set, mistakes, done: progress.done, progress };
      }
    }
  }
  const total = groups.reduce((n, g) => n + g.total, 0);
  const answered = groups.reduce((n, g) => n + g.completed, 0);
  const extra = groups.filter(g => g.extra);
  if (!total) return null;
  const percent = Math.floor(100 * answered / total);
  const nextMainIndex = !review && book.completed < book.lessons.length && allowed(book, book.completed, false)
    ? book.completed : null;
  const nextMain = nextMainIndex === null ? null : groups.find(group => !group.extra && group.index === nextMainIndex);
  const nextExtra = !review && nextMainIndex === null
    ? groups.find(group => group.extra && !group.done && canStudy(book, group.index, group.set?.id, false))
    : null;
  const target = latest || (nextMain && { index: nextMain.index, set: undefined, mistakes: false, done: false, progress: nextMain }) ||
    (nextExtra && { index: nextExtra.index, set: nextExtra.set, mistakes: false, done: false, progress: nextExtra });
  const targetName = target && (target.mistakes ? '错题复习' : target.set?.title || '主课');
  const targetProgress = target?.progress;
  const targetStatus = target && (latest ? '继续上次学习' : '从这里开始学习');
  return <section className="course-meter" aria-label="本册学习进度">
    <div><strong>{review ? '已学内容' : '本册答题进度'}</strong>
      <b>{review ? answered + ' 题' : answered > 0 && !percent ? '不到 1%' : percent + '%'}</b>
    </div>
    <progress value={answered} max={total} aria-label="本册已完成题数" />
    {!review && <div><span>已完成 {answered} / {total} 题</span><span>未完成 {total - answered} 题</span></div>}
    <div><span>主课已完成 {book.completed} / {book.lessons.length} 课</span>
      {!!extra.length && <span>练习已完成 {extra.filter(g => g.done).length} / {extra.length} 组</span>}</div>
    {target && <button className="course-continue" aria-label={'继续学习，第 ' + (target.index + 1) + ' 课，' + targetName}
      onClick={() => start(target.index, target.done, target.mistakes, target.set?.id)}>
      <span className="course-continue-copy">
        <strong>继续学习</strong>
        <small>{targetStatus} · 第 {target.index + 1} 课 · {targetName}{targetProgress ? ' · ' + targetProgress.completed + ' / ' + targetProgress.total + ' 题' : ''}</small>
      </span>
      <b>{latest ? '继续 →' : '开始 →'}</b>
    </button>}
  </section>;
}

function CourseMap({ book, review, start, message, onEndReview, state, save, play, onBooks, hints, returned, pet }) {
  const next = book.lessons[book.completed];
  const limited = next && book.completed > book.location;
  const current = next && questionProgress(book, book.completed);
  return <div className="page book-page">
    <div className="book-map">
      <header className="book-header">
        <div><small>{review ? '教材复习' : bookModeName(book)} · {book.metadata.bookLevel}</small>
          <h1>{book.metadata.title}</h1></div>
        <strong>{book.completed} / {book.lessons.length} 课</strong>
      </header>
      {(!review || onBooks) && <div className="book-switch">
        {!review && <label>切换教材
          <select value={book.textbookId} onChange={e => save(chooseCourse(state, e.target.value))}>
            {!book.metadata.sources && <option value={book.textbookId}>{book.metadata.title}</option>}
            {series.map(item => <optgroup key={item.id} label={item.name + ' · ' + item.editor}>
              {library.filter(volume => volume.candidateId === item.id).map(volume =>
                <option key={volume.textbookId} value={volume.textbookId}>{item.name} · {volume.metadata.bookLevel}</option>)}
            </optgroup>)}
          </select>
        </label>}
        {onBooks && <button onClick={() => onBooks('collection')}>本册词卡</button>}
      </div>}
      {message && <div role="status" className="book-success">
        <PetPortrait pet={pet} state="happy" className="book-buddy" motion={{ scene: 'lesson', action: 'wave' }} />
        <span>{message}</span>
      </div>}
      <CourseProgress book={book} review={review} start={start} />
      {onEndReview && <button className="book-action" onClick={onEndReview}>回到本册目录</button>}
      {review && !book.completed && <p>学完第一课后，就可以在这里复习。</p>}
      {!review && limited && <p>已经学到家长设置的位置啦。可以选一课再玩一次。</p>}
      {!review && !next && <p>本册主课已完成！可以继续分组练习，或和小伙伴一起复习。</p>}
      {!review && next && !limited && <section className="book-feature">
        <small>第 {book.completed + 1} 课 {next.section && ' · ' + next.section}</small>
        <h2>{courseTitle(next)}</h2>
        {next.opening && <DialoguePreview key={next.lessonId} scene={next.opening} play={play} hints={hints} />}
        <button className="book-action" onClick={() => start(book.completed)}>{current.resumable ? '继续主课' : book.completed ? '继续学习' : '开始第一课'} · {current.answered} / {current.total} 题 →</button>
        <StudyMenu book={book} index={book.completed} start={start} returned={returned === book.completed} />
        <p>词卡练习 · {next.title}</p>
        <div className="course-cards">
          {next.words.map(word => <button key={word.en} disabled={!play} onClick={() => play(word.en)} aria-label={play ? '听 ' + word.en : undefined}>
            <Art word={word} /><strong lang="en">{word.en}</strong>{hints && <span>{word.zh}</span>}
          </button>)}
        </div>
        {next.patterns[0] && <ReadLine en={next.patterns[0]} speak={play} />}
      </section>}
      <h2 className="book-toc-heading">{review ? '已学课程' : '本册目录'}</h2>
      {book.lessons.map((lesson, i) => {
        const done = i < book.completed;
        if (review && !done) return null;
        const progress = questionProgress(book, i);
        const missed = reviewTargets(book, i);
        const unlocked = allowed(book, i, done);
        return <section key={i} className={'book-unit ' + (done ? 'done' : unlocked ? 'current' : 'locked')}>
          <button className="book-row" disabled={!unlocked} onClick={() => start(i, done)}>
            <span className="book-number">{done ? '✓' : i + 1}</span>
            <span className="book-row-copy"><small>{courseTitle(lesson)} {lesson.section}</small>
              <strong>{lesson.opening?.title || lesson.title}</strong>
              <small className="course-status-line">主课{progress.label} · {progress.completed} / {progress.total} 题</small></span>
            <span className="book-row-action">{!unlocked ? '未解锁' : progress.resumable ? done ? '继续复习' : '继续 →' : done ? '整课复习' : '开始 →'}</span>
          </button>
          {missed.length > 0 && <button className="book-retry" onClick={() => start(i, true, true)}>{studyStatus(book, i).correctionPlace && '继续'}错题复习 · {missed.length} 项 →</button>}
          {done && <StudyMenu book={book} index={i} start={start} review={review} returned={returned === i} />}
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
  sentence: '听例句，选出提到的图卡',
  clue: '听线索，猜一猜',
  example: '看图片，选一句合适的话',
  letter: '听单词，找字母',
  reply: '听一听，怎么接话？',
  ask: '听到这句回答，前一句是什么？',
};

export function BookPlayer({ state, save, onCorrect, play, onExtension, settings = {}, pet, onStop, reviewOnly, onEndReview, voiceUnavailable }) {
  const book = activeBook(state);
  const [session, setSession] = useState(null);
  const [lineIndex, setLineIndex] = useState(-1);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState('');
  const [fallback, setFallback] = useState(false);
  const [pictureHint, setPictureHint] = useState(false);
  const [wrongChoice, setWrongChoice] = useState(null);
  const [returned, setReturned] = useState(null);
  const voice = useRef(0);
  const stage = useRef(null);
  const review = state.mode === 'review' || reviewOnly;
  const hints = settings.chineseHints !== false;
  const silent = settings.muted || voiceUnavailable || fallback;
  const visual = silent || pictureHint;
  useEffect(() => { setFallback(false); }, [settings.muted]);
  useEffect(() => () => { voice.current++; onStop?.(); }, [onStop]);
  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [session?.index, session?.opening, session?.step, book?.textbookId]);
  useLayoutEffect(() => {
    const panel = stage.current;
    if (!panel || (!wrongChoice && !selected)) return;
    const shell = panel.closest('.app-shell');
    const barHeight = selector => {
      const bar = shell?.querySelector(selector);
      return bar && ['sticky', 'fixed'].includes(getComputedStyle(bar).position) ? bar.offsetHeight : 0;
    };
    // Keep the explanation in view on resume or rotation. After a choice
    // requiring confirmation, prioritise the confirm button instead.
    const reveal = () => {
      const start = panel.querySelector(selected ? '.book-choice[aria-pressed=true]' : '.study-explain');
      if (!start) return;
      const bottom = window.innerHeight - barHeight('.mobile-nav');
      const end = panel.getBoundingClientRect().bottom;
      const top = start.getBoundingClientRect().top;
      const offset = Math.min(top - barHeight('.topbar') - 8, Math.max(0, end - bottom + 8));
      if (offset) document.scrollingElement?.scrollBy?.(0, offset);
    };
    reveal();
    window.addEventListener('resize', reveal);
    return () => window.removeEventListener('resize', reveal);
  }, [wrongChoice, selected]);
  if (state.mode === 'extension') return <div className="page book-page"><div className="book-map">
    <header className="book-header"><h1>宠物拓展</h1></header>
    <p>照护、商店和词卡可以自由练习，不影响教材进度。</p>
    {[['home','宠物照护'],['shop','商店'],['collection','词卡']].map(([id,title]) =>
      <button className="book-action" key={id} onClick={() => onExtension(id)}>{title} →</button>)}
  </div></div>;
  if (!book) return null;

  async function speak(text, options) {
    if (silent) return;
    const id = ++voice.current;
    setLineIndex(-1);
    const result = await play(text, options);
    if (voice.current === id && result?.fallback) setFallback(true);
  }
  async function readDialogue(scene, only) {
    if (silent) return;
    const id = ++voice.current;
    for (const [i, line] of scene.lines.entries()) {
      if (only !== undefined && only !== line.en) continue;
      setLineIndex(i);
      const result = await play(line.en, line.options);
      if (voice.current !== id) return;
      if (result?.fallback) setFallback(true);
      if (!result?.played) break;
    }
    setLineIndex(-1);
  }

  function show(next) {
    setLineIndex(-1);
    setMessage('');
    setPictureHint(Boolean(next?.hint));
    setWrongChoice(next?.rounds[next.step].choices.find(w => w.en === next.wrong) || null);
    setSelected('');
    setSession(next);
    const round = next?.rounds[next.step];
    if (round?.type === 'teach' && round.card.dialogue) {
      readDialogue({ lines: [{ en: round.card.sentence }, { en: round.card.en }] });
    } else if (round && !['match', 'example'].includes(round.type)) {
      speak(round.prompt, round.type === 'clue' ? { lang: 'zh-CN' } : undefined);
    } else {
      voice.current++;
      onStop?.();
      if (round?.type === 'match' && hints && (next.resumed || next.rounds[next.step - 1]?.type !== 'match')) {
        speak('点一点喇叭，选出图片的声音。', { lang: 'zh-CN' });
      }
    }
  }
  function start(index, retry = false, mistakesOnly = false, setId) {
    if (review && (!retry || index >= book.completed)) return;
    const next = createPractice(book, index, retry, mistakesOnly, setId, hints);
    if (!next) return;
    setReturned(setId ? index : null);
    const opening = book.lessons[index].opening;
    if (!opening || mistakesOnly || setId || next.resumed) {
      save(saveBook(state, savePlace(book, next)));
      return show(next);
    }
    setMessage('');
    setSession({ ...next, opening: true });
    readDialogue(opening);
  }
  if (!session) return <CourseMap hints={hints} state={state} returned={returned} pet={pet}
    save={next => { setMessage(''); setReturned(null); onStop?.(); save(next); }}
    play={silent ? null : speak} onBooks={onExtension}
    onEndReview={reviewOnly && state.mode !== 'review' ? onEndReview : undefined}
    book={book} review={review} start={start} message={message} />;
  const { index, retry, step, rounds } = session;
  const { type, target, card, prompt, choices } = rounds[step];
  const lesson = book.lessons[index];
  const set = lesson.sets?.find(item => item.id === session.setId);
  if (session.opening) return <div className="page book-page">
    <section className="book-stage scene-practice">
      <header>
        <button className="book-exit" onClick={() => show(null)}>← 目录</button>
        <strong>{courseTitle(lesson)} {lesson.section}</strong>
      </header>
      <DialoguePreview scene={lesson.opening} play={silent ? null : en => readDialogue(lesson.opening, en)}
        hints={settings.chineseHints !== false} active={lineIndex} />
      <small>{visual ? '可以看图，和小伙伴一起练习' : '点一句听一听，试着跟小伙伴说一说'}</small>
      {!silent && <button className="book-repeat" onClick={() => readDialogue(lesson.opening)}>
        <img src={assetUrl('icon.speaker')} alt="" /> 再听对话
      </button>}
      <button className="book-action" onClick={() => {
        save(saveBook(state, savePlace(book, session)));
        show({ ...session, opening: false });
      }}>练习词卡 →</button>
    </section>
  </div>;
  const isTeaching = type === 'teach';
  const questionCount = rounds.length - session.targets.length;
  const completed = Math.max(0, step - session.targets.length);
  const match = type === 'match' || type === 'example';
  const confirm = match || card.dialogue;
  const previous = retry && isTeaching && Object.values(studyStatus(book, index, session.setId).errors || {})
    .filter(detail => detail?.target === target).sort((a, b) => b.wrongAt - a.wrongAt)[0];
  const previousChoice = previous && (set?.words || mainCards(lesson)).find(w => w.en === previous.answer);
  const comparison = wrongChoice || previousChoice;
  const comparisonType = wrongChoice ? type : previous?.type;
  const guide = comparison && studyGuide(card, comparison, comparisonType,
    comparisonType === 'pet' ? lesson.patterns[0] : prompt, hints);
  const promptOptions = type === 'clue' ? { lang: 'zh-CN' } : undefined;

  function explain() {
    readDialogue({ lines: explanationLines(guide, card, comparison, hints) });
  }

  function advance(answer) {
    if (!isTeaching && answer !== target) {
      const choice = choices.find(w => w.en === answer);
      if (!choice) return;
      const updated = recordStudyMiss(book, session, answer, visual || Boolean(wrongChoice));
      const attempt = { ...session, wrong: answer, hint: pictureHint };
      if (retry && !session.missedAgain.includes(target)) attempt.missedAgain = [...session.missedAgain, target];
      save(saveBook(state, savePlace(updated, attempt)));
      setSession(attempt);
      setWrongChoice(choice);
      setMessage('');
      setSelected('');
      speak(prompt, promptOptions);
      return;
    }
    const feedback = isTeaching ? '' : onCorrect?.({ ...session, assisted: visual || Boolean(wrongChoice) });
    const finished = step + 1 === rounds.length;
    if (isTeaching || !onCorrect) {
      const corrected = isTeaching ? book : markCorrected(book, session);
      save(saveBook(state, finished ? completePractice(corrected, session) : savePlace(corrected, session, step + 1)));
    }
    if (finished) {
      show(null);
      const result = retry ? '复习完成！' : set ? '本组完成！' : '本课完成！';
      setMessage(result + ' 已完成 ' + questionCount + ' / ' + questionCount + ' 题　' + (feedback || ''));
      return;
    }
    show({ ...session, step: step + 1, wrong: undefined, hint: false, resumed: false });
    if (feedback) setMessage(feedback);
  }

  const reading = { teach: '看一看，试着说', ask: '读一读，前一句是什么？', reply: '读一读，怎么接话？' };
  const instruction = type === 'letter' ? (target === 'X' ? '找出单词的最后一个字母' : '找出单词的第一个字母')
    : (silent && reading[type]) || instructions[type];
  const textHint = card.dialogue && visual && !isTeaching;
  const showPicture = visual && !isTeaching && !card.dialogue && type !== 'example';
  const showSentence = type === 'example' && (visual || wrongChoice);
  const retryText = silent ? '比一比，再选一次' : '再听一听，选一选';
  const repeat = !silent && !match && !(isTeaching && card.dialogue) && (
    <button className="book-repeat" aria-label="再听一次" onClick={() => speak(prompt, promptOptions)}>
      <img src={assetUrl('icon.speaker')} alt="" />{!wrongChoice && '再听一次'}
    </button>
  );
  const reaction = wrongChoice ? 'curious' : message ? 'nod' : undefined;
  const options = wrongChoice ? choices.filter(w => w === card || w === wrongChoice) : choices;
  return <div className="page book-page">
    <section ref={stage} className={'book-stage' + (wrongChoice ? ' book-retry-stage' : '')}>
      <header>
        <button className="book-exit" onClick={() => show(null)}>← 目录</button>
        <div><small>{courseTitle(lesson)} {lesson.section}</small>
          <strong>{retry ? '复习 · ' : ''}{set ? set.title.split(' · ')[0] : lesson.title}</strong>
        </div>
        <small>{isTeaching ? '词卡 ' + (step + 1) + ' / ' + session.targets.length : '第 ' + (completed + 1) + ' 题'}</small>
      </header>
      <div className="question-meter">
        <small>已完成 {completed} / {questionCount} 题 · 未完成 {questionCount - completed} 题</small>
        <ol aria-label="答题进度">{Array.from({ length: questionCount }, (_, n) =>
          <li key={n} className={n < completed ? 'answered' : ''} aria-current={!isTeaching && n === completed ? 'step' : undefined}
            aria-label={'第 ' + (n + 1) + ' 题' + (n < completed ? '已完成' : '未完成')}>{n < completed ? '✓' : n + 1}</li>)}</ol>
      </div>
      {!isTeaching && <div className="book-feedback">
        <PetPortrait pet={pet} state={wrongChoice ? 'surprised' : 'happy'} className="book-buddy"
          motion={{ scene: 'lesson', action: reaction, sequence: step + ':' + (wrongChoice?.en || '') }} />
        <div><span role="status">{wrongChoice ? retryText : message || (retry ? '复习中' : '每题首次答对 +1 金币')}</span>
          {!wrongChoice && <h2>{showPicture ? '找出相同的图卡' : instruction}</h2>}
        </div>
        {wrongChoice && repeat}
      </div>}
      {isTeaching && <h2>{previousChoice ? '上次的难点，一起再看看' : instruction}</h2>}
      {showPicture && !wrongChoice && <small>{settings.muted ? '静音中' : pictureHint ? '图片提示' : '暂时没有语音'} · 看图配对也可以完成</small>}
      {!comparison && (isTeaching || match || showPicture) &&
        <ModelCard word={card} teaching={isTeaching} hints={hints} speak={silent ? null : speak} examples={Boolean(set)} />}
      {comparison && <Explanation key={'guide-' + step} card={card} choice={comparison} guide={guide} review={isTeaching}
        hints={hints} speak={silent ? null : speak} explain={explain} choiceFirst={options[0] === comparison} />}
      {!wrongChoice && repeat}
      {!comparison && ['pet', 'sentence', 'clue', 'letter', 'ask', 'reply'].includes(type) &&
        <strong className="book-sentence" lang={type === 'clue' ? 'zh' : 'en'}>{prompt}</strong>}
      {textHint && !comparison && <small>接上这一句 · {type === 'ask' ? card.sentence : card.en}</small>}
      {isTeaching ? <button className="book-action" onClick={() => advance()}>
        {rounds[step+1].type === 'teach' ? card.dialogue ? '下一段' : '下一个词' : '开始挑战'} →
      </button> : <div className={'book-choices' + (card.dialogue || showSentence ? ' reply-choices' : '')} key={step}>
        {options.map((word, i) => {
          const voiceOnly = match && !visual;
          const text = ['ask', 'example'].includes(type) ? word.sentence : word.en;
          const showText = card.dialogue || showSentence || (voiceOnly && wrongChoice);
          const label = showText ? text : voiceOnly ? '试听 ' + (i + 1) : word.zh;
          return <button key={word.en} className="book-choice" aria-pressed={confirm ? selected === word.en : undefined}
            aria-label={label} onClick={() => {
              if (!confirm) return advance(word.en);
              setSelected(word.en);
              setMessage('');
              speak(text);
            }}>
            {showText || voiceOnly ? <>{!silent && <img src={assetUrl('icon.speaker')} alt="" />}
              <span lang="en">{showText ? text : i + 1}</span></> : <Art word={word} />}
          </button>;
        })}
      </div>}
      {!isTeaching && confirm && <button className="book-action" disabled={!selected} onClick={() => advance(selected)}>
        ✓ {card.dialogue || showSentence ? '选这句话' : visual ? '选这张图' : '选这个声音'}
      </button>}
      {!visual && !isTeaching && !wrongChoice && <button className="book-hint" onClick={() => {
        setPictureHint(true);
        save(saveBook(state, savePlace(book, { ...session, hint: true })));
      }}>
        {card.dialogue ? '看接话提示' : type === 'example' ? '看例句选项' : '💡 看图提示'}
      </button>}
    </section>
  </div>;
}
