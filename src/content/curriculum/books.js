import { publicBook, series } from './library.js';
import { vocabulary } from '../demoCurriculum.js';

export const candidates = [...series,
  { id: 'other', name: '其他学校教材' },
  { id: 'family_cambridge', name: 'Cambridge Little Steps Second Edition · 仅家庭主教材' },
];
export const fields = {
  title: '书名', publisher: '出版社', edition: '版次', grade: '适用年级', bookLevel: '册别',
  system: '学制', startGrade: '起始年级', editor: '主编', isbn: 'ISBN',
  cover: '封面核对记录', copyright: '版权页核对记录', contents: '完整目录来源与页码',
  lessonPages: '课次页来源（未分课请注明）', listening: '听力资源来源',
};
export const template = {
  ...Object.fromEntries(Object.keys(fields).map(key => [key, ''])),
  units: [{ unitId: '', title: '', lessons: [{ lessonId: '', title: '', sourcePage: '',
    goal: '', words: [{ en: '', zh: '', image: '' }], patterns: [], phonics: [], activities: [],
    listeningTask: '', interactionTask: '', petTask: '', reviewTags: [], practice: [] }] }],
};
function check(condition, message) {
  if (!condition) throw new Error(message);
}
function label(value, field) {
  check(typeof value === 'string' && value.trim() && value.length <= 160, '请核对' + field);
  return value.trim();
}
function list(value, field) {
  check(Array.isArray(value), field + '应为数组');
  return value.map(item => label(item, field));
}
export function prepareBook(input, candidateId) {
  check(candidates.some(item => item.id === candidateId), '请先选教材');
  const metadata = {};
  for (const [key, title] of Object.entries(fields)) metadata[key] = label(input?.[key], title);
  metadata.isbn = metadata.isbn.replace(/[- ]/g, '').toUpperCase();
  const isbn = metadata.isbn;
  const valid = /^(?:[0-9]{13}|[0-9]{9}[0-9X])$/.test(isbn);
  const sum = [...isbn].reduce((total, ch, index) => {
    const weight = isbn.length === 10 ? 10 - index : index % 2 ? 3 : 1;
    return total + weight * (ch === 'X' ? 10 : Number(ch));
  }, 0);
  check(valid && sum % (isbn.length === 10 ? 11 : 10) === 0, '请核对 ISBN 和校验位');
  const textbookId = JSON.stringify([candidateId, metadata.publisher, metadata.title, metadata.grade,
    metadata.edition, metadata.bookLevel, isbn, metadata.startGrade, metadata.system, metadata.editor]);
  if (/cambridge|little steps|剑桥/i.test(metadata.title)) {
    check(candidateId === 'family_cambridge', '请明确选择家庭主教材');
  }
  check(input.needs_parent_verification !== true, '请先核实教材信息');
  const lessons = [];
  const units = new Set();
  const extensions = [];
  check(Array.isArray(input.units) && input.units.length, '请录入完整目录');
  for (const unit of input.units) {
    const unitId = label(unit.unitId, '单元编号');
    check(!units.has(unitId), '单元编号重复');
    units.add(unitId);
    check(Array.isArray(unit.lessons) && unit.lessons.length, '单元缺少课次');
    for (const item of unit.lessons) {
      check(unit.needs_parent_verification !== true && item.needs_parent_verification !== true, '请核实单元与课次');
      const lessonId = label(item.lessonId, '课次编号');
      check(!lessons.some(l => l.unitId === unitId && l.lessonId === lessonId), '单元内课次重复');
      const locator = { textbookId, bookLevel: metadata.bookLevel, unitId, lessonId,
        sourcePage: label(String(item.sourcePage ?? ''), '页码') };
      check(/^[1-9][0-9]*(?:[-–][1-9][0-9]*)?$/.test(locator.sourcePage), '页码示例 6 或 6-8');
      const [first, last = first] = locator.sourcePage.split(/[-–]/).map(Number);
      check(first <= last, '页码范围有误');
      const lesson = { ...locator, unitTitle: label(unit.title, '单元名称'), title: label(item.title, '课名'),
        completion: '逐项听辨正确', needs_parent_verification: true };
      for (const key of ['goal','listeningTask','interactionTask','petTask']) lesson[key] = label(item[key], key);
      for (const key of ['patterns','phonics','activities','reviewTags']) lesson[key] = list(item[key], key);
      check(lesson.patterns.length <= 1 && lesson.phonics.length <= 1, '每节最多一个句型和一个语音目标');
      check(Array.isArray(item.words) && item.words.length <= 5, '每次最多五个新词，较长课次请按顺序拆分');
      lesson.words = item.words.map(word => {
        const en = label(word.en, '词汇');
        const image = Object.values(vocabulary).find(v => v.en.toLowerCase() === en.toLowerCase());
        return { en, zh: label(word.zh, '词义'), image: image?.assetKey || null };
      });
      lesson.targets = [...lesson.words.map(word => word.en), ...lesson.patterns, ...lesson.phonics];
      check(lesson.targets.length, '请填写本课词汇、句型或语音目标');
      // Only exact, parent-reviewed targets can be spoken by the lesson player.
      for (const prompt of list(item.practice ?? [], '练习')) {
        if (!lesson.targets.includes(prompt)) extensions.push({ ...locator, prompt });
      }
      lessons.push(lesson);
    }
  }
  return { candidateId, textbookId, metadata, lessons, extensions, needs_parent_verification: true };
}
export function activeBook(state) {
  return publicBook(state) || state?.books?.find(book => book.textbookId === state.activeId && book.needs_parent_verification === false);
}
export function confirmBook(state, draft) {
  const books = state.books || [];
  const old = books.find(book => book.textbookId === draft.textbookId);
  const lessons = draft.lessons.map(lesson => ({ ...lesson, needs_parent_verification: false }));
  check(!old || JSON.stringify(old.lessons) === JSON.stringify(lessons), '同版目录有变化，请核对版本，原进度已保留');
  const book = { ...draft, lessons, needs_parent_verification: false, confirmedAt: new Date().toISOString(),
    location: old?.location ?? 0, completed: old?.completed ?? 0, mistakes: old?.mistakes ?? [], missedTargets: old?.missedTargets ?? {} };
  return { ...state, books: [...books.filter(b => b !== old), book], activeId: book.textbookId,
    mode: 'school', draft: null, confirmed: true, selectedCandidateId: book.candidateId };
}
export function allowed(book, index, review) {
  return Number.isInteger(index) && book?.needs_parent_verification === false && Boolean(book.lessons[index]) && index >= 0 && (review ? index < book.completed : index === book.completed && index <= book.location);
}

// Older saves only identify the lesson. Keep full-lesson review available for those.
export function reviewTargets(book, index) {
  if (!allowed(book, index, true)) return [];
  const missed = book.missedTargets?.[index];
  if (!Array.isArray(missed)) return [];
  return book.lessons[index].targets.filter(target => missed.includes(target));
}

export function recordMiss(book, index, target) {
  if (!allowed(book, index, false) && !allowed(book, index, true)) return book;
  if (!book.lessons[index].targets.includes(target)) return book;
  const saved = book.missedTargets?.[index];
  const previous = Array.isArray(saved) ? saved : [];
  return {
    ...book,
    mistakes: [...new Set([...book.mistakes, index])],
    missedTargets: { ...book.missedTargets, [index]: [...new Set([...previous, target])] },
  };
}

export function finishReview(book, index, practiced, missedAgain) {
  if (!allowed(book, index, true)) return book;
  const remaining = reviewTargets(book, index).filter(target => !practiced.includes(target) || missedAgain.includes(target));
  return {
    ...book,
    mistakes: remaining.length ? book.mistakes : book.mistakes.filter(id => id !== index),
    missedTargets: { ...book.missedTargets, [index]: remaining },
  };
}
