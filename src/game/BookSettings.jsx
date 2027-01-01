import { useState } from 'react';
import { activeBook, reviewTargets } from '../content/curriculum/books.js';
import { lessonErrors, pendingCount, questionNames, questionProgress } from '../content/curriculum/studyProgress.js';
import { assetUrl } from '../assets/manifest.js';
import { bookModeName, chooseCourse, library, saveBook, series, sourceLabel } from '../content/curriculum/library.js';
import { demoCurriculum } from '../content/demoCurriculum.js';
import { studyGuide } from './studyGuide.js';
import { GuideLine } from './StudyCards.jsx';
import './books.css';

function BookSources({ book }) {
  const { metadata: data } = book;
  return <details className="book-info">
    <summary>版本与公开来源</summary>
    <p>{data.subject || data.title} · {data.bookLevel} · {data.edition}</p>
    <p>{data.publisher} · {data.editor} 主编<br />{data.system} · {data.startGrade}起点</p>
    <p>ISBN　{data.isbn || '未核实'}</p>
    {data.sources && <>
      <p>核对日期 {data.checkedAt}。目录序页指电子课本网的阅读顺序，可能与纸书页码不同。单元名称和顺序参考目录，小课、选词和例句由游戏设计。</p>
      <p>已核对本册目录。{data.sources.length > 2 ? '下方列出了补充核对的板块和可见预览。' : '本册依据单元主题选词。'}纸书逐页词表、全部句型与习题尚待核实。</p>
      <p>游戏内使用设备语音。{!data.listening && '暂未核实本册官方听力入口。'}</p>
      {data.sources.map(([title, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer">{title} ↗</a>)}
      <a href={assetUrl('/assets/study/CREDITS.txt')} target="_blank" rel="noopener noreferrer">图卡署名 · Twemoji 和许可 ↗</a>
    </>}
  </details>;
}

export function StudyRecord({ book, index, errors, inline = false }) {
  const lesson = book.lessons[index];
  return <section className="study-record">
    {!inline && <strong>第 {index + 1} 课 · {lesson.opening?.title || lesson.title}</strong>}
    {errors.map(({ groupId, type, title, prompt, count, wrongAt, hinted, corrected, pending, card, choice }) => {
      const guide = studyGuide(card, choice, type, prompt);
      const { reverse } = guide;
      return <details key={JSON.stringify([groupId, type, card.id || card.en])}>
        <summary>{questionNames[type]} · {guide.target}
          <small>{pending ? '待复习' : '已复习'} · {count} 次再试</small>
        </summary>
        <small>{title} · {new Date(wrongAt).toLocaleDateString('zh-CN')} · {hinted ? '使用提示' : '独立尝试'}{corrected && ' · 已改对'}</small>
        <p className="study-record-reason">
          {['match', 'example'].includes(type) && <span>题图　{prompt}</span>}
          <GuideLine guide={guide} />{guide.reason}
        </p>
        {[[card, '正确项'], [choice, '上次选了']].map(([word, label]) =>
          <div key={label}>
            <b>{label}　{reverse ? word.sentence : word.en} · {reverse ? word.translation : word.zh}</b>
            {word.clue && <p>{word.clue}。</p>}
            {word.sentence && <p>{reverse ? word.en : word.sentence}　{reverse ? word.zh : word.translation}</p>}
          </div>)}
      </details>;
    })}
  </section>;
}

function Directory({ book, update }) {
  const next = book.lessons[book.completed];
  const limited = next && book.location < book.completed;
  return <div className="book-directory">
    <h3>教材课程目录</h3>
    <p>{book.metadata.title} · {book.metadata.bookLevel} · 已学 {book.completed} / {book.lessons.length} 课</p>
    <label>新课开放至
      <select value={book.location} onChange={e => update({ ...book, location: Number(e.target.value) })}>
        {book.lessons.map((lesson, i) => <option value={i} key={i}>{i + 1} · {lesson.unitId} {lesson.section} {lesson.opening?.title || lesson.title}{i === book.lessons.length - 1 ? '（全册）' : ''}</option>)}
      </select>
    </label>
    <p className="book-note">{!next ? '本册主课已完成，可继续分组练习或复习。' : limited ? '已到设定位置。向后调整范围可以继续学新课。' :
      '下一课 · ' + (next.opening?.title || next.title) + '。按顺序解锁，调整范围不会跳课。'}</p>
    {book.lessons.map((lesson, i) => {
      const learned = i < book.completed;
      const main = questionProgress(book, i);
      const missed = reviewTargets(book, i);
      const pending = pendingCount(book, i);
      return <details key={lesson.lessonId + i} className="book-item">
        <summary><span>{i + 1}. {lesson.unitId} {lesson.section} · {lesson.opening?.title || lesson.title}</span>
          <small>{learned ? pending ? '已学 · 待复习' : '已学 · 可复习' : i === book.completed && !limited ? '当前课' : '未学'}</small></summary>
        <p>主课{main.label} · {main.completed} / {main.total} 题</p>
        <p>{lesson.unitTitle} · {sourceLabel(lesson)}</p>
        {lesson.opening && <p>词卡练习 · {lesson.title}<br />情景听说<br />{lesson.opening.lines.map(l => l.en).join(' / ')}</p>}
        <p>{lesson.newVocabularyIds?.length === 0 ? '复习' : '词卡'}　{lesson.words.map(w => w.en + ' ' + w.zh).join('、')}</p>
        {lesson.patterns.length > 0 && <p>例句　{lesson.patterns.join('、')}</p>}
        {lesson.phonics.length > 0 && <p>语音　{lesson.phonics.join('、')}</p>}
        <p>{[lesson.listeningTask, lesson.interactionTask, lesson.petTask].join(' → ')}</p>
        {missed.length > 0 && <p>再练一练　{missed.join('、')}</p>}
        {lesson.sets?.map(set => {
          const group = questionProgress(book, i, set);
          return <details className="study-syllabus" key={set.id}>
            <summary>{group.done ? '✓ ' : ''}{set.title} · {group.label} {group.completed} / {group.total} 题</summary>
            {set.words.map(word => <p key={word.id}>
              <b>{word.en}　{word.zh}</b><br />{word.sentence}　{word.translation}
            </p>)}
          </details>;
        })}
      </details>;
    })}
  </div>;
}

export function BookSettings({ state = {}, save, completed = [] }) {
  const book = activeBook(state);
  const [showList, setShowList] = useState(false);
  const inBook = book && !['preschool', 'extension'].includes(state.mode);
  const mode = inBook ? book.textbookId : state.mode === 'extension' ? 'extension' : 'preschool';
  const local = state.books?.filter(b => !b.needs_parent_verification) || [];
  const records = inBook ? book.lessons.map((_, index) => lessonErrors(book, index)) : [];
  const sets = inBook ? book.lessons.flatMap(lesson => lesson.sets || []) : [];
  const questions = sets.reduce((sum, set) => sum + set.words.length * 2, 0);
  function choose(value) {
    setShowList(false);
    save(chooseCourse(state, value));
  }
  return <div className="book-settings">
    <label>选择课程与册别
      <select value={mode} onChange={e => choose(e.target.value)}>
        <option value="preschool">学前听说预备 · 3–6 岁</option>
        {series.map(item => <optgroup key={item.id} label={item.name + ' · ' + item.editor + ' 主编'}>
          {library.filter(b => b.candidateId === item.id).map(b =>
            <option key={b.textbookId} value={b.textbookId}>{item.name} · {b.metadata.bookLevel}</option>)}
        </optgroup>)}
        {local.length > 0 && <optgroup label="本机已有课程">{local.map(b =>
          <option key={b.textbookId} value={b.textbookId}>{b.metadata.title} · {b.metadata.bookLevel} · {b.metadata.edition} · {b.metadata.isbn}</option>)}</optgroup>}
        <option value="extension">宠物拓展 · 独立活动</option>
      </select>
    </label>
    {inBook ? <>
      <p className="book-note">{book.metadata.publisher} · {book.metadata.editor} 主编<br />{book.metadata.edition} · {book.lessons.length} 节小课
        {sets.length > 0 && <><br />另有 {sets.length} 组练习，共 {questions} 题</>}
      </p>
      <div className="book-modes" role="group" aria-label="教材学习模式">
        <button aria-pressed={state.mode !== 'review'} onClick={() => choose(book.textbookId)}>{bookModeName(book)}</button>
        <button aria-pressed={state.mode === 'review'} disabled={!book.completed} onClick={() => save({ ...state, mode: 'review' })}>仅复习已学</button>
      </div>
      <p>{state.mode === 'review' ? '只开放已完成课中的已学内容。' : '按目录依次学习。当前课和已学课可展开「更多练习」，分组练习单独记录。'} 切换册别会保留原进度。</p>
      {records.some(row => row.length > 0) && <details className="study-records">
        <summary>本册错题讲解 · {records.flat().length} 道</summary>
        {records.map((errors, i) => errors.length ? <StudyRecord key={i} book={book} index={i} errors={errors} /> : null)}
      </details>}
      <BookSources book={book} />
      <button className="book-expand" aria-expanded={showList} onClick={() => setShowList(!showList)}>
        <span>教材课程目录 · {book.completed} / {book.lessons.length}</span><span>{showList ? '收起 −' : '展开 +'}</span>
      </button>
      {showList && <Directory book={book} update={b => save(saveBook(state, b))} />}
    </> : mode === 'extension'
      ? <p className="book-note">自由探索宠物照护、商店和词卡。拓展活动不会改变教材进度。</p>
      : <div className="preschool-order">
        <p className="book-note">零基础建议从这里开始。每次约 5 分钟，先听音看图，再模仿表达。学前课单独记录。</p>
        {demoCurriculum.lessons.map((item, i) => <div key={item.id}><span>{i + 1}. {item.titleZh}</span><small>{completed.includes(item.id) ? '已学' : item.newVocabularyIds.length + ' 个新词'}</small></div>)}
      </div>}
    <p className="book-disclaimer">小学教材主题课供家庭练习，无法据此认定学校选用版本或实际教学进度。</p>
  </div>;
}
