// The learner and the parent record use the same explanation. Derive it from
// the original round, including the reverse direction of a dialogue or example.
export function studyGuide(card, choice, type, prompt, hints = true) {
  const reverse = type === 'ask' || type === 'example';
  const target = reverse && card.sentence || card.en;
  const selected = reverse && choice.sentence || choice.en;
  const meaning = word => word.zh && word.zh !== word.en ? word.en + '（' + word.zh + '）' : word.en;
  let line = prompt || card.en;
  let focus = card.en;
  let reason;
  switch (type) {
    case 'letter': {
      const last = card.en === 'X';
      line = card.example || line;
      reason = hints
        ? '看 ' + line + ' 的' + (last ? '最后一个' : '第一个') + '字母。小写 ' + target.toLowerCase() + ' 对应大写 ' + target + '。'
        : line + (last ? ' ends with ' : ' starts with ') + target + '.';
      break;
    }
    case 'reply':
    case 'ask':
      line = reverse ? card.en : card.sentence;
      focus = '';
      reason = hints && card.clue ? card.clue + '。' : card.sentence + '  →  ' + card.en;
      break;
    case 'clue':
      line = hints ? card.clue : card.sentence;
      focus = '';
      reason = hints ? '这说的是 ' + meaning(card) + '。' + meaning(choice) + ' 呢？' + choice.clue + '。'
        : card.en + '  ·  ' + choice.en;
      break;
    case 'example':
      line = card.sentence;
      reason = hints ? '图里是 ' + meaning(card) + '。找含有这个词的句子。'
        : 'Find the sentence about ' + card.en + '.';
      break;
    case 'sentence':
    case 'pet':
      line = type === 'pet' ? prompt || card.sentence : card.sentence;
      reason = hints ? '句子里说的是 ' + meaning(card) + '。你选的图是 ' + meaning(choice) + '。'
        : 'Look for ' + card.en + ' in the sentence.';
      break;
    case 'match':
    case 'listen':
    default:
      line = card.en;
      reason = hints ? meaning(card) + (card.clue ? '，' + card.clue : '') + '。你选的是 ' + meaning(choice) + '。'
        : 'Compare ' + card.en + ' and ' + choice.en + '.';
  }
  return { line, focus, type, reason, reverse, target, selected };
}

export function explanationLines(guide, card, choice, hints) {
  const chinese = text => ({ en: text, options: { lang: 'zh-CN', rate: .86 } });
  const slow = en => ({ en, options: { rate: .72 } });
  if (card.dialogue) {
    // A conversation always plays in order, including when finding the question.
    return [slow(card.sentence), slow(card.en), ...(hints ? [chinese(guide.reason)] : []),
      slow(choice.sentence), slow(choice.en)];
  }
  if (guide.type === 'letter') {
    // A mixed group can offer an action card alongside letter cards.
    return [slow(guide.line), slow(guide.target), hints ? chinese(guide.reason) : slow(guide.reason),
      ...(choice.example ? [slow(choice.example)] : []), slow(choice.en)];
  }
  if (!hints) {
    return [slow(guide.target), slow(guide.selected), slow(guide.line)]
      .filter(({ en }, i, all) => en && all.findIndex(item => item.en === en) === i);
  }
  const pair = word => [{ en: word.en }, ...(word.zh && word.zh !== word.en
    ? [chinese([word.zh, word.clue].filter(Boolean).join('。'))] : [])];
  const example = guide.type === 'pet' ? guide.line : card.sentence;
  return [...pair(card), ...pair(choice), ...(example ? [{ en: example }] : []),
    ...(example === card.sentence && card.translation ? [chinese(card.translation)] : [])];
}

// Highlight whole words and common inflections. Do not mark "ear" in "hear",
// a single letter inside another word, or parts of unrelated names.
export function focusRange(line, focus, type) {
  if (!focus || !line) return null;
  if (type === 'letter') {
    const i = focus === 'X' ? line.length - 1 : 0;
    return line[i]?.toLowerCase() === focus.toLowerCase() ? [i, i + 1] : null;
  }
  const source = line.toLowerCase();
  const word = focus.toLowerCase();
  let start = source.indexOf(word);
  while (start >= 0) {
    const end = start + word.length;
    const suffix = /^(?:es|s|ed|ing)?(?![a-z])/.exec(source.slice(end));
    if (!/[a-z]/.test(source[start - 1] || '') && suffix) return [start, end + suffix[0].length];
    start = source.indexOf(word, start + 1);
  }
  return null;
}
