import { addPracticeSets } from './practiceSets.js';
import { openings } from './openings.js';
import { topics } from './topics.js';
import { cardFor } from './cards.js';

const national = 'https://www.jtxzf.gov.cn/jintaxian/c102185/202410/5182e51d86b64154962cd6247b596534.shtml';
const pepIntro = 'https://www.pep.com.cn/xw/zt/hd/12/xjcjs/xx/202409/t20240920_1995564.html';
export const series = [
  { key: 'pep', id: 'pep_2024_primary_3rd', name: '人教版 PEP', publisher: '人民教育出版社',
    editor: '吴欣', page: 5, directory: 'rjb/yingyu/pep' },
  { key: 'fltrp', id: 'fltrp_2024_primary', name: '外研版 · 新标准三起', publisher: '外语教学与研究出版社',
    editor: '孙有中', page: 5, directory: 'waiyan/yingyu/sq' },
  { key: 'gd', id: 'gd_gdshanghai_primary', name: '粤教沪外版', publisher: '广东教育出版社、上海外语教育出版社',
    editor: '陈金诗', page: 4, directory: 'yjb/yingyu/' },
  { key: 'gz', id: 'guangzhou_education_science_primary', name: '教科版 · 广州', publisher: '教育科学出版社',
    editor: '龚亚夫', page: 4, directory: 'jkb/yingyu/' },
];

const frames = ['', 'my ', 'a ', 'i ', 'i like ', 'i can ', 'i see ', 'it is ', 'i am ', 'i am from ', 'hello, '];
function sentenceCard(sentence, words) {
  const text = sentence.toLowerCase().replace(/[.!]$/, '');
  return words.find(word => frames.some(prefix => {
    const value = prefix + word.en.toLowerCase();
    return text === value || (prefix === 'i like ' && text === value + 's');
  }));
}

// Only the indexed words and one bounded model utterance enter the player.
// Reviews reference earlier cards by id, so two senses of "orange" stay distinct.
export function compileLessons(textbookId, bookLevel, units) {
  const known = new Set();
  const lessons = [];
  if (!Array.isArray(units) || !units.length) throw new Error('缺少目录');
  const seenUnits = new Set();
  let lastPage = 0;
  let nextUnit = 1;
  for (const [unitId, unitTitle, unitPage, ...activities] of units) {
    const review = unitId === 'R';
    const welcome = unitId === 'W';
    if (!unitTitle || seenUnits.has(unitId) || !activities.length || (welcome && lessons.length) ||
        (review && units.at(-1)[0] !== unitId) ||
        (!welcome && !review && unitId !== 'U' + nextUnit++) ||
        !Number.isInteger(unitPage) || unitPage <= lastPage) throw new Error('请检查单元顺序 ' + unitId);
    seenUnits.add(unitId);
    lastPage = unitPage;
    activities.forEach(([title, ids, sentence, section, page], i) => {
      const words = ids.split(' ').map(cardFor);
      const id = textbookId + ':' + unitId + ':' + (i + 1);
      const focus = sentenceCard(sentence, words);
      if (!title || !focus || new Set(words.map(w => w.en)).size !== words.length ||
          words.length < 3 || words.length > 4) throw new Error('请核对词卡和例句 ' + id);
      if (review && (words.some(w => !known.has(w.id)) || !lessons.some(l => l.patterns.includes(sentence)))) {
        throw new Error('复习不能提前引入新内容 ' + id);
      }
      if (!review && words.some(w => known.has(w.id))) throw new Error('重复新授 ' + id);
      if (page !== undefined && (!section || !Number.isInteger(page) || page < lastPage)) throw new Error('请核对页序 ' + id);
      lastPage = page ?? unitPage;
      const letter = words.find(w => /^[A-Z]$/.test(w.en));
      lessons.push({
        textbookId, bookLevel, unitId, unitTitle, lessonId: id, title, section,
        sourcePage: String(lastPage), pageKind: page ? 'section-index' : 'unit-index', printedPage: null,
        sourceStatus: 'PUBLIC_TOPIC_PRACTICE', isSchoolAligned: false, needs_parent_verification: false,
        goal: title, words, newVocabularyIds: review ? [] : words.map(w => w.id),
        targets: words.map(w => w.en), patterns: [sentence], focus: focus.en, phonics: letter ? [letter.en] : [],
        listeningTask: '听单词，找图卡', interactionTask: '看图卡，选声音', petTask: '听小伙伴说短句，选出对应图卡',
        activities: ['看图跟读', '听辨', '模仿表达'], reviewTags: [unitId, review ? '复习' : '新授'],
        completion: '完成配图、配音和短句挑战', estimatedMinutes: 5,
      });
      words.forEach(w => known.add(w.id));
    });
  }
  return lessons;
}

function createVolume(item, term) {
  const upper = term === 'upper';
  const code = upper ? '3s_2024' : '3x_2025';
  const textbookId = item.id + ':' + code;
  const bookLevel = upper ? '三年级上册' : '三年级下册';
  const contents = 'http://www.dzkbw.com/books/' + item.directory + code + '/';
  const pep = item.key === 'pep';
  const gzUpper = item.key === 'gz' && upper;
  const support = [
    ['教育部教学用书目录 · 附件第 ' + item.page + ' 页', national],
    ['电子课本网 · 本册目录与阅读器页序', contents],
  ];
  const listening = pep ? 'https://www.pep.com.cn/zslth/yyptzy/xypep/3' + (upper ? 's' : 'x') + '/' : null;
  if (pep) support.push(['人教社 · 新教材编排', pepIntro], ['人教社 · 本册配套资源目录', listening]);
  if (pep && upper) support.push(['公开教案 · 第一单元 A 部分', 'https://max.book118.com/html/2024/0825/5040320043011312.shtm']);
  if (gzUpper) support.push(['教习网 · 版权页预览', 'https://www.51jiaoxi.com/doc-16448641.html']);
  const units = topics[item.key][term];
  const lessons = compileLessons(textbookId, bookLevel, units);
  const scenes = openings[item.key][term];
  for (const lesson of lessons) {
    if (lesson.unitId === 'R') continue;
    const key = lesson.lessonId.slice(textbookId.length + 1);
    const [title, ...lines] = scenes[key] || [];
    if (!title || lines.length < 2 || lines.some(([en, zh]) => !en || !zh)) {
      throw new Error('缺少情景听说 ' + lesson.lessonId);
    }
    lesson.opening = { title, lines: lines.map(([en, zh]) => ({ en, zh })) };
  }
  addPracticeSets(item.key, term, lessons, support);
  return {
    candidateId: item.id, textbookId, sourceStatus: 'PUBLIC_TOPIC_PRACTICE',
    isSchoolAligned: false, needs_parent_verification: false,
    metadata: {
      title: item.name, subject: '义务教育教科书 · 英语', bookLevel, grade: '三年级', system: '六年制小学',
      startGrade: '三年级', publisher: item.publisher, editor: item.editor, term, contents, listening,
      edition: gzUpper ? '2024 年 7 月第 1 版' : upper ? '2024 秋目录' : '2025 春目录',
      isbn: gzUpper ? '9787519139827' : null, sources: support, checkedAt: '2026-12-29',
    },
    lessons, extensions: [],
  };
}

export const library = series.flatMap(item => ['upper', 'lower'].map(term => createVolume(item, term)));

export function publicBook(state, id = state?.activeId) {
  const book = library.find(b => b.textbookId === id);
  if (!book) return;
  const saved = state?.publicProgress?.[id];
  const completed = saved?.completed ?? 0;
  const location = saved?.location ?? book.lessons.length - 1;
  return {
    ...book, completed: Number.isInteger(completed) && completed >= 0 && completed <= book.lessons.length ? completed : 0,
    location: Number.isInteger(location) && book.lessons[location] ? location : book.lessons.length - 1,
    practice: saved?.practice || {},
    mistakes: Array.isArray(saved?.mistakes) ? saved.mistakes : [], missedTargets: saved?.missedTargets || {},
  };
}

export function selectBook(state, id) {
  const book = publicBook(state, id) || state.books?.find(b => b.textbookId === id && b.needs_parent_verification === false);
  if (!book) throw new Error('找不到该册课程');
  return {
    ...state, activeId: id, selectedCandidateId: book.candidateId, mode: book.sourceStatus === 'PUBLIC_TOPIC_PRACTICE' ? 'textbook' : 'school',
    confirmed: book.sourceStatus !== 'PUBLIC_TOPIC_PRACTICE',
  };
}

// Keep previously confirmed local editions intact. Public catalogues are bundled once,
// even when a family switches volumes often. A reordered edition must get a new id.
export function saveBook(state, book) {
  const { textbookId, completed, location, mistakes, missedTargets } = book;
  if (textbookId !== state.activeId) return state;
  if (!library.some(b => b.textbookId === textbookId)) {
    return { ...state, books: state.books.map(b => b.textbookId === textbookId ? book : b) };
  }
  return { ...state, publicProgress: { ...state.publicProgress,
    [textbookId]: { completed, location, mistakes, missedTargets, practice: book.practice || {} },
  } };
}

export function bookModeName(book) {
  if (book?.sourceStatus === 'PUBLIC_TOPIC_PRACTICE') return '教材主题课';
  return book?.candidateId === 'family_cambridge' ? '家庭启蒙' : '本机教材';
}

export function sourceLabel(lesson) {
  if (!lesson.pageKind) return '第 ' + lesson.sourcePage + ' 页';
  return (lesson.pageKind === 'unit-index' ? '单元' : '分节') + '目录序页 ' + lesson.sourcePage;
}

// The old default was an empty "school" record or a preschool record with no
// deliberate selection. Keep completed work, private editions and parent limits.
export const defaultVolumeId = 'pep_2024_primary_3rd:3s_2024';

export function initialCourse(saved = {}) {
  const current = saved || {};
  if (current.mode === 'extension' || (current.mode === 'preschool' && (current.chosen || current.activeId))) return current;
  if (library.some(b => b.textbookId === current.activeId) ||
      current.books?.some(b => b.textbookId === current.activeId && b.needs_parent_verification === false)) return current;
  const preferred = library.find(b => b.candidateId === current.selectedCandidateId);
  return selectBook(current, preferred?.textbookId ?? defaultVolumeId);
}

export function chooseCourse(state, value) {
  if (['preschool', 'extension'].includes(value)) return { ...state, chosen: true, mode: value };
  return selectBook({ ...state, chosen: true }, value);
}

export function courseTitle(lesson) {
  const unit = lesson.unitId.replace(/^U(\d+)$/, 'Unit $1');
  const prefix = ['R', 'W'].includes(lesson.unitId) ? '' : unit + ' · ';
  return prefix + lesson.unitTitle;
}
