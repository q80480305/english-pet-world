import { useMemo, useRef, useState } from 'react';
import { currentReport, filterLessons, learningReports, levelNames } from '../content/curriculum/learningReport.js';
import { sourceLabel } from '../content/curriculum/library.js';
import { Art } from './BookArt.jsx';
import { StudyRecord } from './BookSettings.jsx';
import './parentLearning.css';

const dateLabel = time => new Date(time).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', year: 'numeric' });

function ProgressLine({ report }) {
  if (report.kind === 'extension') return <p>照护互动与拓展词卡，随时可以探索。</p>;
  return <>
    <div className="lr-progress">
      <strong>主课 {report.completed} / {report.lessons.length}</strong>
      {report.groups > 0 && <span>分组练习 {report.completedGroups} / {report.groups}</span>}
    </div>
    <progress aria-label="已完成主课" max={report.lessons.length} value={report.completed} />
  </>;
}

function Status({ level }) {
  return <span className="lr-status" data-level={level}>{levelNames[level]}</span>;
}

function Recommendation({ report, reviewOnly }) {
  const { lessons, counts } = report;
  if (report.kind === 'extension') return <p>自由活动不统计通关或掌握程度，教材和学前进度分别保留。</p>;
  const weak = lessons.find(l => !l.limited && (!reviewOnly || l.done) &&
    (l.reviewLesson || l.groups.some(g => (!reviewOnly || g.done) && g.items.some(i => i.level === 'review'))));
  if (weak) {
    const group = weak.groups.find(g => (!reviewOnly || g.done) && g.items.some(item => item.level === 'review'));
    const words = group?.items.filter(item => item.level === 'review').map(item => item.word.en);
    return <p className="lr-next"><b>建议复习</b> 第 {weak.index + 1} 课 · {group?.title || weak.title}
      {words?.length > 0 && <>　{words.slice(0, 3).join('、')}{words.length > 3 && ' 等'}</>}
      {group && !group.done && (group.kind === 'main' ? '（先完成本课）' : '（先完成这组练习）')}</p>;
  }
  const next = lessons.find(l => !l.done);
  if (reviewOnly) return <p className="lr-next">已开启「仅复习已学」。{counts.review
    ? '未完成的内容需切回正常学习模式后再练。' : '可以陪孩子回顾已学内容。'}</p>;
  if (next?.limited) return <p className="lr-next">已到家长设置的学习范围，建议回顾前面的课程。</p>;
  if (next) return <p className="lr-next"><b>{next.started ? '继续学习' : '下一课'}</b> 第 {next.index + 1} 课 · {next.title}</p>;
  return <p className="lr-next">主课已全部完成。{counts.practicing || counts.learned ? '可以挑几项再独立练一次。' :
    report.completedGroups < report.groups ? '还有分组练习可以探索。' : '可以定期回顾学过的内容。'}</p>;
}

function Overview({ report, active, onInspect, reviewOnly }) {
  const { counts, kind } = report;
  return <div className="lr-overview">
    <div className="lr-current">
      <span className="lr-kicker">{active ? '当前课程' : '只读查看'} · {report.subtitle}</span>
      <h3>{report.title}</h3>
      {kind === 'local' && <p>{report.book.metadata.edition} · {report.book.metadata.isbn}</p>}
      <ProgressLine report={report} />
      {report.book && <p className="lr-facts">已学 {report.cards} 张词卡　学完 {report.units} 个单元</p>}
      <Recommendation report={report} reviewOnly={reviewOnly} />
    </div>
    {kind !== 'extension' && <div className="lr-evidence">
      <div className="lr-legend"><strong>掌握情况</strong>
        <span>{report.lastAt ? '最近练习 ' + dateLabel(report.lastAt) : '本机记录'}</span>
      </div>
      <div className="lr-metrics">
        {['mastered', 'practicing', 'review', ...(counts.learned ? ['learned'] : [])].map(level =>
          <button key={level} type="button" data-level={level} onClick={() => onInspect(level)}
            aria-label={'查看' + levelNames[level] + '的 ' + counts[level] + ' 项'}>
            <strong>{counts[level]}</strong><span>{levelNames[level]} ›</span>
          </button>)}
      </div>
      {report.reviewLessons > 0 && <button type="button" data-level="review" onClick={() => onInspect('review')}>
        另有 {report.reviewLessons} 课需整课复习 ›
      </button>}
      <p>{report.practiced ? '已练 ' + report.practiced + ' 项，未练 ' + counts.fresh + ' 项。' : '还没有练习记录，可以先看看课程内容。'}
        {counts.learned > 0 && '「已学待确认」表示已完成，但缺少独立答题记录。'}</p>
      <details className="lr-method"><summary>掌握情况怎么算？</summary>
        {kind === 'preschool'
          ? <p>沿用学前词卡记录。至少答对 3 次，跨 2 次学习和 2 种题型，并有独立答对记录。错题和复习队列中的词优先列为待复习。</p>
          : <p>按课次和练习组分别统计同一个词。完成所在主课或练习组后，{kind === 'local' ? '同一项在两轮练习中独立答对' : '同一项在两种题型中独立答对'}，且无待复习记录，才算初步掌握。答错、提示或看图辅助后重新累计。仅反映游戏内表现。</p>}
      </details>
    </div>}
  </div>;
}

function Search({ value, onChange, all }) {
  const label = all ? '搜索全部教材' : '搜索本册内容';
  return <div className="lr-search">
    <input aria-label={label} type="search" placeholder={all ? '搜教材、课名、单词或例句' : '搜课名、单词、中文或例句'}
      value={value} onChange={e => onChange(e.target.value)} />
    {value && <button type="button" aria-label="清空搜索" onClick={() => onChange('')}>清空</button>}
  </div>;
}

function Shelf({ reports, active, onChoose, query, onQuery, onlyReview, setOnlyReview }) {
  const books = reports.filter(r => r.kind === 'public' || r.kind === 'local');
  const filter = onlyReview ? 'review' : '';
  const results = reports.flatMap(report => {
    const term = [report.title, report.subtitle, report.book?.metadata.edition, report.book?.metadata.isbn]
      .some(part => part?.toLowerCase().includes(query.trim().toLowerCase())) ? '' : query;
    const lessons = filterLessons(report, term, filter);
    return lessons.length ? [{ report, term, count: lessons.length }] : [];
  });
  return <>
    <p>共 {books.length} 册教材、{books.reduce((n,r) => n + r.lessons.length, 0)} 节主课，另有学前课和宠物拓展。查看不会切换孩子的课程。</p>
    <div className="lr-tools">
      <Search value={query} onChange={onQuery} all />
      <label className="lr-review-only"><input type="checkbox" checked={onlyReview} onChange={e => setOnlyReview(e.target.checked)} />只看待复习</label>
    </div>
    {!results.length && <p role="status" className="lr-empty">{query ? '没有找到匹配的内容，换个关键词试试。' : '目前没有待复习的内容。'}</p>}
    <div className="lr-shelf">
      {results.map(({ report, term, count }) => <button type="button" key={report.id} data-course={report.id}
        className="lr-volume" aria-current={active === report ? 'true' : undefined}
        onClick={() => onChoose(report, term, filter)}>
        <span className="lr-volume-top"><span>{report.subtitle}</span>
          {active === report && <b>当前课程</b>}<span aria-hidden="true">›</span>
        </span>
        <strong>{report.title}</strong>
        {report.kind === 'local' && <small>本机 · {report.book.metadata.edition} · {report.book.metadata.isbn}</small>}
        <ProgressLine report={report} />
        {report.kind !== 'extension' && <span className="lr-totals">
          {report.practiced ? <>初步掌握 {report.counts.mastered} 项　<span data-level="review">待复习 {report.counts.review} 项</span></> : '尚未开始'}
          {report.reviewLessons > 0 && <span data-level="review">　整课待复习 {report.reviewLessons} 课</span>}
        </span>}
        {(term || onlyReview) && <small>匹配 {count} 节内容</small>}
      </button>)}
    </div>
  </>;
}

function Item({ item, extension }) {
  const { word, level, answer } = item;
  return <li className="lr-item">
    <div className="lr-item-title">
      <div className="lr-word">
        {(word.symbol || word.image || word.assetKey) && <span className="lr-picture" aria-hidden="true">
          <Art word={word.assetKey ? { ...word, image: word.assetKey } : word} />
        </span>}
        <strong><span lang="en">{word.en}</span>{word.zh && word.zh !== word.en && '　' + word.zh}</strong>
      </div>
      {!extension && <Status level={level} />}</div>
    {word.example && <p lang="en">{word.example}</p>}
    {word.sentence && <p><span lang="en">{word.sentence}</span>　{word.translation}</p>}
    {word.clue && <p className="lr-clue">{word.clue}</p>}
    {answer && <small>答对 {answer.correct} 次
      {answer.assisted > 0 && '（含辅助或改对 ' + answer.assisted + ' 次）'}
      {answer.wrong > 0 && ' · 再试 ' + answer.wrong + ' 次'}
      {answer.lastAt > 0 && ' · ' + dateLabel(answer.lastAt)}</small>}
  </li>;
}

function Contents({ lesson }) {
  const { source, questions, activities } = lesson;
  if (activities) return <div className="lr-context">
    {activities.map(a => <div key={a.id}><strong>{a.zh} · {a.en}</strong>
      <p>{a.line}　{a.prompt}　{a.actionPrompt}　{a.response}</p></div>)}
  </div>;
  if (questions) return <div className="lr-context">
    <p>句型　{source.pattern}</p>
    {source.phonicsTarget && <p>语音　{source.phonicsTarget}</p>}
    <details><summary>小游戏题目 · {questions.length} 道</summary>
      <ol>{questions.map(q => <li key={q.id}>{q.prompt.en}　{q.prompt.zh}</li>)}</ol>
    </details>
  </div>;
  return <div className="lr-context">
    <p>{sourceLabel(source)} · {source.goal}</p>
    {source.opening && <div><strong>情景听说</strong>
      {source.opening.lines.map((line, i) => <p key={i}><span lang="en">{line.en}</span>　{line.zh}</p>)}
    </div>}
    {source.patterns.length > 0 && <p>句型　{source.patterns.join('、')}</p>}
    {source.phonics.length > 0 && <p>语音　{source.phonics.join('、')}</p>}
    <p>{[source.listeningTask, source.interactionTask, source.petTask].filter(Boolean).join(' → ')}</p>
  </div>;
}

function Lesson({ lesson, report, filtered }) {
  const { index, done, started, current, limited, counts, groups, errors = [] } = lesson;
  const extension = report.kind === 'extension';
  const [open, setOpen] = useState(extension);
  const status = done ? '主课已完成' : limited ? '尚未开放' : started ? '练习中' : current ? '当前课' : '未开始';
  const matchedErrors = errors.filter(e => groups.some(g => g.id === e.groupId && g.items.some(i => i.word.en === e.target)));
  return <details className="lr-lesson" open={open} onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>
      <span className="lr-number">{index + 1}</span>
      <span><small>{lesson.subtitle}</small><strong>{lesson.title}</strong></span>
      {!extension && <span className="lr-lesson-stats">
        <span>{status}</span>
        {counts.mastered > 0 && <span>初步掌握 {counts.mastered} 项</span>}
        {counts.review > 0 && <b data-level="review">待复习 {counts.review} 项</b>}
        {lesson.reviewLesson && <b data-level="review">整课待复习</b>}
        {filtered && groups.length > 0 && <span>匹配 {groups.reduce((n, g) => n + g.items.length, 0)} 项</span>}
      </span>}
    </summary>
    {open && <div className="lr-lesson-body">
      <Contents lesson={lesson} />
      {lesson.reviewLesson && <p>这节课的旧记录没有标明具体错项，建议整课复习。</p>}
      {matchedErrors.length > 0 && <div className="lr-errors">
        <strong>错题讲解 · {matchedErrors.length} 道</strong>
        <StudyRecord book={report.book} index={index} errors={matchedErrors} inline />
      </div>}
      {groups.map(group => <section className="lr-group" key={group.id}>
        <h4>{group.title}{!extension && <small>{group.done ? '已完成' : '未完成'}{group.kind !== 'main' && !filtered && ' · ' + group.items.length * 2 + ' 题'}</small>}</h4>
        <ul>{group.items.map(item => <Item key={item.word.id || item.word.en} item={item} extension={extension} />)}</ul>
      </section>)}
    </div>}
  </details>;
}

export function ParentLearning({ textbook, progress }) {
  const reports = useMemo(() => learningReports(textbook, progress), [textbook, progress]);
  const active = currentReport(reports, textbook);
  const [view, setView] = useState('home');
  const [selectedId, setSelectedId] = useState();
  const [query, setQuery] = useState('');
  const [shelfQuery, setShelfQuery] = useState('');
  const [level, setLevel] = useState('');
  const [reviewOnly, setReviewOnly] = useState(false);
  const heading = useRef(null);
  const list = useRef(null);
  const detail = view === 'detail';
  const report = (detail && reports.find(r => r.id === selectedId)) || active;
  const lessons = detail ? filterLessons(report, query, level) : [];
  const filtered = Boolean(query.trim() || level);
  function show(page, target = heading) {
    setView(page);
    requestAnimationFrame(() => {
      target.current?.focus({ preventScroll: true });
      target.current?.scrollIntoView?.({ block: 'start' });
    });
  }
  function choose(course, term = '', status = '') {
    setSelectedId(course.id);
    setQuery(term);
    setLevel(status);
    show('detail', status || term ? list : heading);
  }
  return <section className="parent-card lr" aria-labelledby="lr-heading">
    <div className="lr-header">
      <h2 id="lr-heading" tabIndex={-1} ref={heading}>
        {view === 'shelf' ? '全部教材' : detail ? '分课学习报告' : '宝贝的学习报告'}
      </h2>
      <div className="lr-nav">
        {view !== 'home' && <button type="button" className="lr-home" onClick={() => show('home')}>回到当前课程</button>}
        {view !== 'shelf' && <button type="button" className="lr-browse" onClick={() => show('shelf')}>全部教材 ›</button>}
      </div>
    </div>
    {view === 'shelf' ? <Shelf reports={reports} active={active} onChoose={choose} query={shelfQuery} onQuery={setShelfQuery}
      onlyReview={reviewOnly} setOnlyReview={setReviewOnly} /> : <>
      <Overview report={report} active={active === report} reviewOnly={active === report && textbook?.mode === 'review'}
        onInspect={filter => choose(report, '', filter)} />
      {!detail ? <button type="button" className="lr-open" onClick={() => choose(report)}>查看课程内容与掌握详情 <span>→</span></button>
        : <div className="lr-detail" key={report.id}>
          <h3 ref={list} tabIndex={-1}>{report.title} · {report.subtitle}</h3>
          <p>只读查看，包含未解锁的内容。{report.kind === 'public' && '展示游戏内的教材主题课，实际教学进度以学校为准。'}</p>
          <div className="lr-tools">
            <Search value={query} onChange={setQuery} />
            {report.kind !== 'extension' && <select aria-label="按掌握情况筛选" value={level} onChange={e => setLevel(e.target.value)}>
              <option value="">全部状态</option>
              {Object.entries(levelNames).map(([id, name]) => <option value={id} key={id}>{name} · {report.counts[id]} 项</option>)}
            </select>}
          </div>
          <div className="lr-count">
            <span role="status">{lessons.length ? '共 ' + lessons.length + ' 节 · 展开查看内容' : '没有符合条件的内容'}</span>
            {filtered && <button type="button" onClick={() => { setLevel(''); setQuery(''); }}>清除筛选</button>}
          </div>
          <div className="lr-lessons" key={query + ':' + level}>
            {lessons.map(lesson => <Lesson key={lesson.index} lesson={lesson} report={report} filtered={filtered} />)}
          </div>
          <div className="lr-foot"><button type="button" onClick={() => show('shelf')}>返回全部教材</button>
            <button type="button" onClick={() => show('home')}>收起报告</button></div>
        </div>}
    </>}
  </section>;
}
