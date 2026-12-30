import { BookSettings } from './BookSettings.jsx';
import { activeBook } from '../content/curriculum/books.js';
import { learnedCards, pendingCount } from '../content/curriculum/studyProgress.js';
import { useEffect } from 'react';
import { demoCurriculum } from '../content/demoCurriculum.js';
import './parents.css';

const DIFFICULTIES = [
  { id: 'beginner', label: '初学', detail: '更多重复与温和提示' },
  { id: 'normal', label: '普通', detail: '按当前节奏练习' },
  { id: 'advanced', label: '加强', detail: '增加变化与回忆' },
];

const QUESTION_LABELS = {
  listen_pick: '听音选图', look_listen: '看图听词', find_it: '场景找一找', match: '声音配对',
  odd_one_out: '找不同', count_choose: '数一数', sentence_builder: '句型理解', sort: '分类练习',
  story_check: '故事理解',
};

function localDateKey(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function recentDays(dailySeconds) {
  return Array.from({ length: 7 }, (_, index) => {
    const today = new Date();
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (6 - index));
    const key = localDateKey(date);
    return { key, label: date.toLocaleDateString('zh-CN', { weekday: 'short' }), seconds: Math.max(0, Number(dailySeconds[key]) || 0) };
  });
}

function minutesLabel(seconds) {
  const minutes = Math.floor(seconds / 60);
  return minutes > 0 ? minutes + ' 分钟' : seconds > 0 ? '不到 1 分钟' : '0 分钟';
}

function SettingSwitch({ label, description, checked, onChange }) {
  return <button className="parent-setting-row" type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}><span className="parent-setting-copy"><strong>{label}</strong><small>{description}</small></span><span className={'parent-switch ' + (checked ? 'is-on' : '')} aria-hidden="true"><i /></span></button>;
}

export function ParentPage({ snapshot, summary = {}, storageHealth = {}, saveMessage = '', onSetting, onExport, onReset, onBack, onTextbook }) {
  const progress = snapshot?.progress || {};
  const settings = snapshot?.settings || {};
  const dailySeconds = snapshot?.dailySeconds && typeof snapshot.dailySeconds === 'object' ? snapshot.dailySeconds : {};
  const days = recentDays(dailySeconds);
  const today = days[days.length - 1];
  const dailyMinutes = Math.max(5, Number(settings.dailyMinutes) || 20);
  const completedLessons = Array.isArray(progress.completedLessonIds) ? progress.completedLessonIds : [];
  const mistakes = Array.isArray(progress.mistakes) ? progress.mistakes : [];
  const skills = progress.skillPerformance && typeof progress.skillPerformance === 'object' ? progress.skillPerformance : {};
  const book = ['extension', 'preschool'].includes(snapshot?.textbook?.mode) ? null : activeBook(snapshot?.textbook);
  const learned = book?.lessons.slice(0, book.completed) || [];
  const toReview = book?.lessons.reduce((sum, lesson, i) => sum + pendingCount(book, i), 0);
  const learnedWords = book?.lessons.flatMap((lesson, i) => learnedCards(book, i));
  const courseCount = book ? book.lessons.length : demoCurriculum.lessons.length;
  const completedCount = book ? book.completed : completedLessons.length;
  const difficulty = ['beginner', 'normal', 'advanced'].includes(settings.difficulty) ? settings.difficulty : 'normal';
  const maxSeconds = Math.max(dailyMinutes * 60, ...days.map((day) => day.seconds), 1);
  const setSetting = (key, value) => onSetting?.(key, value);

  return <div className="page parent-studio">
    <div className="parent-studio-top"><button className="parent-back" type="button" onClick={onBack}>← 回到宠物屋</button><span className="parent-kicker">PARENT SPACE</span></div>
    <header className="parent-intro"><span className="parent-intro-mark">✿</span><div><span className="parent-eyebrow">家庭学习陪伴</span><h1>家长小屋</h1><p>学习节奏、课程来源和本地存档都在这里。</p></div></header>

    <section className="parent-overview" aria-label="学习概况">
      <article className="parent-overview-card parent-overview-time"><span>今天一起学习</span><strong>{minutesLabel(today.seconds)}</strong><small>目标 {dailyMinutes} 分钟</small></article>
      <article className="parent-overview-card"><span>{book ? '本册已完成' : '已完成学前课'}</span><strong>{completedCount}<small> / {courseCount}</small></strong><div className="parent-progress-track"><i style={{ width: Math.min(100, completedCount / courseCount * 100) + '%' }} /></div></article>
      {book ? <>
        <article className="parent-overview-card"><span>本册已学卡片</span><strong>{new Set(learnedWords.map(w => w.id || w.en)).size}<small> 张</small></strong></article>
        <article className="parent-overview-card"><span>学完的单元</span><strong>{new Set(learned.map(l => l.unitId).filter(id => !['W','R'].includes(id) && !book.lessons.slice(book.completed).some(l => l.unitId === id))).size}<small> 个</small></strong></article>
        <article className="parent-overview-card"><span>本册待复习</span><strong>{toReview}<small> 项</small></strong></article>
      </> : <>
        <article className="parent-overview-card"><span>正在练习</span><strong>{Number(summary.practicing) || 0}<small> 个词</small></strong></article>
        <article className="parent-overview-card"><span>已掌握</span><strong>{Number(summary.mastered) || 0}<small> 个词</small></strong></article>
        <article className="parent-overview-card"><span>等着复习</span><strong>{Number(summary.due) || 0}<small> 个词</small></strong></article>
      </>}
    </section>

    <div className="parent-main-grid">
      <section className="parent-card parent-textbook-card">
        <div className="parent-card-heading"><span className="parent-heading-icon">▤</span><div><h2>教材与课程</h2><p>选好即保存，无需上传课本。回到宠物屋点「学习」开始。</p></div></div>
        <BookSettings state={snapshot?.textbook} save={onTextbook} completed={completedLessons} />
      </section>

      <section className="parent-card parent-time-card">
        <div className="parent-card-heading"><span className="parent-heading-icon">☀</span><div><h2>这一周的陪伴时间</h2><p>只统计游戏在前台时的学习与互动分钟数。</p></div></div>
        <div className="parent-week-chart" role="img" aria-label={'过去七天每天学习时长，今天 ' + minutesLabel(today.seconds)}>{days.map((day) => <div className="parent-day-column" key={day.key}><span className="parent-day-value">{day.seconds ? minutesLabel(day.seconds) : '—'}</span><div className="parent-bar-track"><i className={day.key === today.key ? 'today' : ''} style={{ height: Math.max(day.seconds > 0 ? 8 : 3, Math.min(100, day.seconds / maxSeconds * 100)) + '%' }} /></div><span className="parent-day-label">{day.label}</span></div>)}</div>
        <p className="parent-time-note">每日目标用于温和提醒，不会变成倒计时。</p>
      </section>

      <section className="parent-card parent-settings-card">
        <div className="parent-card-heading"><span className="parent-heading-icon">⚙</span><div><h2>适合你们的节奏</h2><p>设置保存在本设备，可随时调整。</p></div></div>
        <fieldset className="parent-difficulty"><legend>练习难度</legend><div className="parent-difficulty-options">{DIFFICULTIES.map((item) => <button key={item.id} type="button" className={difficulty === item.id ? 'selected' : ''} aria-pressed={difficulty === item.id} onClick={() => setSetting('difficulty', item.id)}><strong>{item.label}</strong><small>{item.detail}</small></button>)}</div></fieldset>
        <label className="parent-range"><span>每天的温和目标<strong>{dailyMinutes} 分钟</strong></span><input type="range" min="5" max="40" step="5" value={dailyMinutes} aria-label="每天的学习目标分钟数" onChange={(event) => setSetting('dailyMinutes', Number(event.target.value))} /><small>孩子可以随时暂停。</small></label>
        <label className="parent-range parent-speech-range"><span>英语语速<strong>{Number(settings.speechRate || 0.88).toFixed(2)}×</strong></span><input type="range" min="0.65" max="1.1" step="0.05" value={settings.speechRate || 0.88} aria-label="英语语速" onChange={(event) => setSetting('speechRate', Number(event.target.value))} /></label>
        <div className="parent-switch-list">
          <SettingSwitch label="英语语音" description="播放题目和宠物说话" checked={!settings.muted} onChange={(value) => setSetting('muted', !value)} />
          <SettingSwitch label="中文辅助提示" description="显示简短中文提示" checked={settings.chineseHints !== false} onChange={(value) => setSetting('chineseHints', value)} />
          <SettingSwitch label="宠物主动邀请" description="允许宠物发出学习和陪伴邀请" checked={settings.invitesEnabled !== false} onChange={(value) => setSetting('invitesEnabled', value)} />
          <SettingSwitch label="轻声提醒" description="显示饥饿、休息等温和提醒" checked={settings.remindersEnabled !== false} onChange={(value) => setSetting('remindersEnabled', value)} />
          <SettingSwitch label="麦克风跟读" description="可选功能，关闭时课程仍可完成" checked={Boolean(settings.microphoneEnabled)} onChange={(value) => setSetting('microphoneEnabled', value)} />
        </div>
        <section className="parent-reset-setting" aria-labelledby="parent-reset-heading">
          <div>
            <h3 id="parent-reset-heading">重新开始游戏</h3>
            <p>清除本设备上的宠物、学习记录和设置，然后重新领养宠物。</p>
          </div>
          <button type="button" className="parent-reset-button" aria-label="重置游戏并清除本设备存档" onClick={onReset}>重置游戏</button>
        </section>
      </section>

      <section className="parent-card parent-mistakes-card">
        <div className="parent-card-heading"><span className="parent-heading-icon">↻</span><div><h2>学前与拓展练习记录</h2><p>最近答错的题目可以在游戏里温和重练。</p></div></div>
        <div className="parent-skill-list">{Object.entries(skills).length ? Object.entries(skills).map(([type, result]) => <div key={type}><span>{QUESTION_LABELS[type] || type}</span><strong>{Number(result?.correct) || 0} 对 · {Number(result?.incorrect) || 0} 次再试</strong></div>) : <p className="parent-empty-state">完成几道小游戏后，这里会出现练习记录。</p>}</div>
        <div className="parent-mistake-list">{[...mistakes].slice(-6).reverse().map((mistake, index) => <article key={(mistake.questionId || 'mistake') + '-' + (mistake.wrongAt || index)}><div><strong>{mistake.prompt || mistake.questionId || '练习题'}</strong><small>{QUESTION_LABELS[mistake.type] || mistake.type || '练习'}{mistake.wrongAt ? ' · ' + new Date(mistake.wrongAt).toLocaleDateString('zh-CN') : ''}</small></div><span>选了 {mistake.selectedAnswer || '未记录'} · 目标 {mistake.expectedAnswer || '—'}</span><b className={mistake.resolved ? 'resolved' : ''}>{mistake.resolved ? '已复习' : (Number(mistake.attemptCount) || 1) + ' 次再试'}</b></article>)}{!mistakes.length && <p className="parent-empty-state">还没有错题记录。答错时会保存复习线索，不扣金币。</p>}</div>
      </section>
    </div>

    <div className="parent-bottom-grid">
      <section className="parent-card parent-save-card">
        <div className="parent-card-heading"><span className="parent-heading-icon">⌂</span><div><h2>本地存档</h2><p>游戏进度保存在当前浏览器的本设备中。</p></div></div>
        <div className={'parent-storage-status ' + (storageHealth.status === 'error' || saveMessage ? 'has-error' : '')}><i /><div><strong>{saveMessage || storageHealth.message || (storageHealth.backend === 'indexeddb' ? 'IndexedDB 正常保存' : '浏览器本地存储')}</strong><small>{storageHealth.savedAt ? '最近保存 ' + new Date(storageHealth.savedAt).toLocaleString('zh-CN') : '首次保存将在游戏进度变更后进行'}</small></div></div>
        <div className="parent-data-actions"><button type="button" onClick={onExport}>导出存档 JSON <span>↓</span></button></div>
      </section>
      <section className="parent-card parent-resources-card">
        <div className="parent-card-heading"><span className="parent-heading-icon">✧</span><div><h2>拓展资源 · 家长外链</h2><p>在新标签页打开，仅供家长选用。</p></div></div>
        <p>课程由游戏原创，发音使用浏览器语音。无需开启麦克风。儿歌和动作游戏可由家长带着玩，LearnEnglish Kids 适合 5–12 岁拓展。</p>
        <div className="parent-resource-links">
          <a href="https://supersimple.com/super-simple-songs/" target="_blank" rel="noreferrer">Super Simple Songs · 儿歌 ↗</a>
          <a href="https://supersimple.com/content-topic/games/" target="_blank" rel="noreferrer">Super Simple · 游戏 ↗</a>
          <a href="https://learnenglishkids.britishcouncil.org/" target="_blank" rel="noreferrer">British Council · LearnEnglish Kids ↗</a>
          <a href="https://www.britishcouncil.cn/english/online" target="_blank" rel="noreferrer">英国文化教育协会 · 中文资源导航 ↗</a>
          <a href="https://www.cambridge.es/en/catalogue/pre-primary/courses/littlesteps2" target="_blank" rel="noreferrer">Cambridge Little Steps · 学前参考 ↗</a>
          <a href="https://www.cambridge.es/en/catalogue/pre-primary/courses/littlesteps2/digital" target="_blank" rel="noreferrer">Cambridge One · 数字资源说明 ↗</a>
        </div>
      </section>
    </div>
  </div>;
}

export function ParentGate({ answer, setAnswer, onUnlock, unlocked, onBack, onEnter }) {
  useEffect(() => { if (unlocked) onEnter?.(); }, [unlocked, onEnter]);
  return <div className="page parent-gate-page"><button className="parent-back" type="button" onClick={onBack}>← 回到宠物屋</button><section className="parent-gate-card"><div className="parent-gate-mark">✿</div><span className="parent-kicker">GROWN-UPS</span><h1>这是家长的小屋</h1><p>请完成一道简单的加法题，打开学习设置。</p><label className="parent-math-question"><span>3 + 4 =</span><input inputMode="numeric" aria-label="加法答案" value={answer} onChange={(event) => setAnswer(event.target.value.replace(/[^0-9]/g, '').slice(0, 2))} onKeyDown={(event) => event.key === 'Enter' && onUnlock?.()} /></label><button className="parent-gate-submit" type="button" onClick={onUnlock}>进入家长区 <span>→</span></button></section></div>;
}
