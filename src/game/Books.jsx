import React, { useState } from 'react';
import { assetUrl } from '../assets/manifest.js';
import { candidates, fields, template, activeBook, prepareBook, confirmBook, allowed, reviewTargets, recordMiss, finishReview } from '../content/curriculum/books.js';
import './books.css';

function Directory({ book, onPosition }) {
  return <div className="book-list"><h3>教材课程目录 · {book.metadata.bookLevel}</h3>
    {book.lessons.map((lesson, index) => <details key={index}>
      <summary>{index === book.location && '当前位置 · '}{lesson.unitTitle} · {lesson.title} · 第 {lesson.sourcePage} 页 · {index < book.completed ? '已学 · 可复习' : '未学'}</summary>
      <p>{lesson.unitId} / {lesson.lessonId} · {lesson.goal}</p>
      <p>词汇 {lesson.words.map(w => w.en + ' ' + w.zh).join('、')}　句型 {lesson.patterns.join('、')}　语音 {lesson.phonics.join('、')}</p>
      <p>{[lesson.listeningTask, lesson.interactionTask, lesson.petTask, ...lesson.activities, ...lesson.reviewTags].join(' · ')}</p>
      {onPosition && <button onClick={() => onPosition(index)}>学校学到这里</button>}
    </details>)}
    {book.extensions.length > 0 && <p>已移出主线的拓展内容　{book.extensions.map(x => x.prompt).join('、')}</p>}
  </div>;
}
function SourceNotes({ state, save }) {
  const id = state.selectedCandidateId;
  const notes = state.sourceNotes?.[id] || {};
  const data = { ...template, ...notes };
  function update(key, value) {
    const record = { ...notes, [key]: value, needs_parent_verification: true };
    save({ ...state, sourceNotes: { ...state.sourceNotes, [id]: record } });
  }
  return <details className="source-notes">
    <summary>手机记录课本资料 · 待核验</summary>
    <p>对照封面、版权页和目录填写。资料自动保存在本机，填好后下载带资料的模板补充课次。</p>
    {Object.entries(fields).map(([key, title]) => <label key={key}>{title}
      <input type="text" value={notes[key] || ''} maxLength={160} onChange={e => update(key, e.target.value)} />
    </label>)}
    <p>填写完整目录后，逐项核实，再将文件中的 needs_parent_verification 改为 false 并导入。</p>
    <a download="textbook-draft.json" href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2))}>下载带资料的模板</a>
  </details>;
}

export function BookSettings({ state = {}, save }) {
  const book = activeBook(state);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);
  const draft = state.draft;
  function attempt(action) {
    try { action(); setError(''); setVerified(false); } catch (e) { setError(e.message); }
  }
  return <div className="books">
    <label>学习模式<select value={state.mode || 'school'} onChange={e => save({ ...state, mode: e.target.value })}>
      <option value="school">{book?.candidateId === 'family_cambridge' ? '家庭主教材' : '学校同步'}{!book && ' · 待核验'}</option>
      <option value="review">教材复习</option><option value="preschool">学前听说预备</option><option value="extension">宠物拓展</option>
    </select></label>
    {book && <><label>已确认的教材与册别<select value={book.textbookId} onChange={e => save({ ...state, activeId: e.target.value })}>
      {state.books.map(b => <option key={b.textbookId} value={b.textbookId}>{b.metadata.title} · {b.metadata.publisher} · {b.metadata.grade} · {b.metadata.bookLevel} · {b.metadata.edition} · {b.metadata.isbn}</option>)}
    </select></label><p>已学 {book.completed} / {book.lessons.length} 课 · 学校位置限定新课范围，游戏从第一节未完成课开始。</p>
    <Directory book={book} onPosition={location => save({ ...state, books: state.books.map(b => b === book ? { ...b, location } : b) })} /></>}
    <details open={!book}><summary>选择与导入教材</summary>
      <label>候选档案<select disabled={Boolean(draft)} value={state.selectedCandidateId || ''} onChange={e => attempt(() => save({ ...state, selectedCandidateId: e.target.value, draft: null }))}>
        <option value="">请按封面选择</option>{candidates.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select></label>
      {state.selectedCandidateId && <SourceNotes state={state} save={save} />}
      <p>按实物顺序填写，一册一个 JSON。只记录教学目标和页码。每课建议 3–5 个新词。未确认时可先体验学前预备。</p>
      <a download="textbook.json" href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(template, null, 2))}>下载空白教材模板</a>
      <label>导入本机 JSON<input type="file" accept=".json" disabled={!state.selectedCandidateId || Boolean(draft)} onChange={async e => {
        setVerified(false);
        const file = e.target.files[0]; e.target.value = '';
        if (!file) return;
        try {
          const input = JSON.parse(await file.text());
          attempt(() => save({ ...state, draft: prepareBook(input, state.selectedCandidateId) }));
        } catch { setError('请检查文件是否为有效 JSON'); }
      }} /></label>
      {draft && <div key={draft.textbookId}><p>确认或移除本次草稿后，可继续导入其他教材。</p><h3>待核验 · {candidates.find(c => c.id === draft.candidateId)?.name}</h3>
        {Object.entries(fields).map(([key, title]) => <p key={key}>{title}　{draft.metadata[key]}</p>)}
        <Directory book={draft} />
        <label><input type="checkbox" checked={verified} onChange={e => setVerified(e.target.checked)} />我已交叉核对封面、版权页、完整目录和各课页码、顺序及知识点，确认用于{draft.candidateId === 'family_cambridge' ? '家庭启蒙' : '学校同步'}</label>
        <button disabled={!verified} onClick={() => attempt(() => save(confirmBook(state, draft)))}>确认并启用本册</button>
        <button onClick={() => attempt(() => save({ ...state, draft: null }))}>移除草稿</button></div>}
      {error && <p role="alert">{error}</p>}
    </details>
    <details><summary>拓展资源 · 家长外链</summary>
      <a href="https://supersimple.com/super-simple-songs/" target="_blank" rel="noreferrer">Super Simple Songs 儿歌动作</a>
      <a href="https://supersimple.com/games/" target="_blank" rel="noreferrer">Super Simple Games 游戏</a>
      <a href="https://learnenglishkids.britishcouncil.org/" target="_blank" rel="noreferrer">British Council · 5–12 岁拓展</a>
      <a href="https://www.cambridgeone.org/" target="_blank" rel="noreferrer">Cambridge One 家庭资源</a>
    </details>
  </div>;
}

export function BookPlayer({ state, save, play, onExtension }) {
  const book = activeBook(state);
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState('');
  const review = state.mode === 'review';
  if (state.mode === 'extension') return <div className="page books"><h2>宠物拓展</h2><p>照护、商店和词卡独立练习，单独记录。</p>{[['home','宠物照护'],['shop','商店'],['collection','词卡']].map(([id,title]) => <button key={id} onClick={() => onExtension(id)}>{title}</button>)}</div>;
  if (!book) return <div className="page books">请家长先确认教材。</div>;
  function change(patch) {
    save({ ...state, books: state.books.map(b => b === book ? { ...b, ...patch } : b) });
  }
  function start(index, retry = false, mistakesOnly = false) {
    if (!allowed(book, index, retry)) return;
    const lesson = book.lessons[index];
    const targets = mistakesOnly ? reviewTargets(book, index) : lesson.targets;
    if (!targets.length) return;
    setSession({ index, retry, step: 0, quiz: false, targets, missedAgain: [] });
    setMessage(''); play(targets[0]);
  }
  if (!session) return <div className="page books"><h2>{review ? '教材复习' : book.candidateId === 'family_cambridge' ? '家庭启蒙' : '学校同步'} · {book.metadata.title}</h2>
    <p>{book.metadata.bookLevel} · 已完成 {book.completed} / {book.lessons.length} 课</p><strong>{message}</strong>
    {review && !book.completed && <p>学完第一课后，就可以在这里复习。</p>}
    {book.lessons.map((lesson, i) => {
      const done = i < book.completed;
      if (review && !done) return null;
      const missed = reviewTargets(book, i);
      const unlocked = allowed(book, i, done);
      const action = done ? '整课复习' : unlocked ? '开始' : '未解锁';
      return <section key={i}>
        <button disabled={!unlocked} onClick={() => start(i, done)}>
          {lesson.unitTitle} · {lesson.title} · {action}
        </button>
        {missed.length > 0 && <button onClick={() => start(i, true, true)}>错题复习 · {missed.length} 项</button>}
      </section>;
    })}</div>;
  const { index, retry, step, quiz, targets } = session;
  const lesson = book.lessons[index];
  const target = targets[step];
  const choices = [...new Set(lesson.targets)].sort();
  function advance(answer) {
    if (quiz && answer !== target) {
      change(recordMiss(book, index, target));
      if (retry && !session.missedAgain.includes(target)) {
        setSession({ ...session, missedAgain: [...session.missedAgain, target] });
      }
      setMessage('再听一次，慢慢来'); play(target); return;
    }
    setMessage('');
    if (step + 1 < targets.length) {
      setSession({ ...session, step: step + 1 }); play(targets[step + 1]);
    } else if (!quiz) {
      setSession({ ...session, step: 0, quiz: true }); play(targets[0]);
    } else {
      if (!retry && allowed(book,index,false)) change({ completed: index + 1 });
      if (retry) change(finishReview(book, index, targets, session.missedAgain));
      setSession(null); setMessage(retry ? '复习完成' : '本课完成');
    }
  }
  function card(text) {
    const word = lesson.words.find(w => w.en === text);
    return <>{word?.image && <img src={assetUrl(word.image)} alt={word.zh} />}{word?.zh || text}</>;
  }
  return <div className="page books"><h2>{retry ? '复习 · ' : ''}{lesson.title}</h2><p>第 {lesson.sourcePage} 页 · {step+1}/{targets.length}</p>
    <button onClick={() => play(target)}>🔊 再听一次</button><strong>{message}</strong>
    {quiz ? <><p>听一听，点出听到的内容</p>{choices.map(text => <button key={text} onClick={() => advance(text)}>{card(text)}</button>)}</> :
      <><h2>{target}</h2>{card(target)}<p>跟着说，再教给小伙伴</p><button onClick={() => advance()}>下一步</button></>}
    <button onClick={() => setSession(null)}>回到目录</button></div>;
}
