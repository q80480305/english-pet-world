import { getPetInteractionNeed } from './petSystem.js';

const VOICE_INVITE_COOLDOWN_MS = 2 * 60 * 1000;
const DEFAULT_SESSION_LIMIT = 3;
const LOW_FREQUENCY_SESSION_LIMIT = 2;

function option(id, fallbackText, action, payload = undefined) {
  return {
    id, fallbackText, action, labelAudioKey: 'dialogue.option.' + id,
    ...(payload ? { payload } : {}),
  };
}

const COMMON_OPTIONS = [
  option('repeat', 'Hear it again', 'repeat'),
  option('slow_audio', 'Slow', 'slow_audio'),
  option('later', 'Later', 'later'),
];

function needNode(needType, fallbackText, animationKey, zhHint, relatedVocabularyIds, acceptLabel) {
  return {
    id: 'need-' + needType,
    trigger: 'need_threshold',
    needType,
    fallbackText,
    animationKey,
    zhHint,
    relatedVocabularyIds,
    lineAudioKey: 'dialogue.need.' + needType,
    cooldownMinutes: 2,
    options: [option('accept', acceptLabel, 'accept'), ...COMMON_OPTIONS],
  };
}

export const dialogueNodes = Object.freeze([
  {
    id: 'first-visit-greeting', trigger: 'first_visit',
    lineAudioKey: 'dialogue.first_visit', fallbackText: "Hello! I'm your pet friend. Let's learn!",
    animationKey: 'wave', relatedVocabularyIds: ['greetings.hello'],
    options: [option('start_learning', 'Let’s learn', 'start_lesson'), ...COMMON_OPTIONS],
  },
  needNode('hunger', "I'm hungry. Can you help me?", 'look_at_bowl', '一起找宠物食物吧。', ['care.pet_food', 'care.hungry'], 'Find food'),
  needNode('cleanliness', "Let's get clean!", 'show_towel', '来找清洁用品吧。', ['care.brush', 'care.towel'], 'Clean together'),
  needNode('play', "Let's play ball!", 'show_ball', '听一听，一起玩球吧。', ['toys.ball', 'actions.roll'], 'Play together'),
  needNode('dressUp', 'Which hat should I wear?', 'look_at_wardrobe', '来听颜色，一起选帽子。', ['clothes.hat', 'colors.blue'], 'Choose an outfit'),
  needNode('energy', "I'm a little sleepy. Let's rest.", 'yawn_walk_to_bed', '选择小床，听个短故事。', ['home.bed', 'actions.sleep'], 'Rest together'),
  needNode('connection', 'Can we learn together?', 'wave', '一起复习一个学过的词。', ['greetings.hello'], 'Learn together'),
  {
    id: 'lesson-complete-cheer', trigger: 'lesson_complete',
    lineAudioKey: 'dialogue.lesson_complete', fallbackText: 'Great learning! Can you teach me one word?',
    animationKey: 'celebrate', relatedVocabularyIds: [],
    options: [option('review_word', 'Review a word', 'start_review'), option('next_lesson', 'Next lesson', 'start_lesson'), ...COMMON_OPTIONS],
  },
  {
    id: 'review-invitation', trigger: 'review_due',
    lineAudioKey: 'dialogue.review_due', fallbackText: 'Can you help me remember this word?',
    animationKey: 'curious', relatedVocabularyIds: [],
    options: [option('review_word', 'Review a word', 'start_review'), ...COMMON_OPTIONS],
  },
  {
    id: 'idle-play-invitation', trigger: 'idle_invite',
    lineAudioKey: 'dialogue.idle_invite', fallbackText: 'Want to play?',
    animationKey: 'quiet_wave', relatedVocabularyIds: ['toys.ball'],
    options: [option('play_together', 'Play together', 'accept'), ...COMMON_OPTIONS],
  },
  {
    id: 'welcome-back', trigger: 'welcome_back',
    lineAudioKey: 'dialogue.welcome_back', fallbackText: 'Welcome back! Ready to play?',
    animationKey: 'wave', relatedVocabularyIds: ['greetings.hello'],
    options: [option('start_learning', 'Learn together', 'start_lesson'), ...COMMON_OPTIONS],
  },
  {
    id: 'learning-milestone', trigger: 'learning_milestone',
    lineAudioKey: 'dialogue.learning_milestone', fallbackText: 'I found something! Let’s explore.',
    animationKey: 'excited', relatedVocabularyIds: [],
    options: [option('adventure', 'Explore together', 'start_lesson', { mode: 'adventure' }), option('teach_me', 'Teach me a word', 'start_review'), ...COMMON_OPTIONS],
  },
]);

const NODE_BY_ID = new Map(dialogueNodes.map((item) => [item.id, item]));
const NEED_NODE_BY_TYPE = new Map(dialogueNodes.filter((item) => item.needType).map((item) => [item.needType, item]));

function normalizeHistory(history = []) {
  return Array.isArray(history) ? history.slice(-100).map((entry) => ({ ...entry })) : [];
}

export class PetDialogueDirector {
  constructor({ state = {}, now = () => Date.now(), settings = {} } = {}) {
    this.now = now;
    state = state && typeof state === 'object' ? state : {};
    this.settings = { invitesEnabled: true, frequency: 'normal', ...settings };
    this.state = {
      sessionInviteCount: 0, lastInviteAt: 0, lastNodeId: null,
      ...state,
      rejectedTriggers: Array.isArray(state.rejectedTriggers) ? [...state.rejectedTriggers] : [],
      rejectedNeeds: Array.isArray(state.rejectedNeeds) ? [...state.rejectedNeeds] : [],
      shownNodeIds: Array.isArray(state.shownNodeIds) ? [...state.shownNodeIds] : [],
      history: normalizeHistory(state.history),
    };
  }

  setSettings(settings) {
    this.settings = { ...this.settings, ...settings };
  }

  resetSession({ preserveHistory = true } = {}) {
    this.state = {
      sessionInviteCount: 0, lastInviteAt: 0, lastNodeId: null,
      rejectedTriggers: [], rejectedNeeds: [], shownNodeIds: [],
      history: preserveHistory ? this.state.history : [],
    };
  }

  getState() {
    return {
      ...this.state,
      rejectedTriggers: [...this.state.rejectedTriggers],
      rejectedNeeds: [...this.state.rejectedNeeds],
      shownNodeIds: [...this.state.shownNodeIds],
      history: normalizeHistory(this.state.history),
    };
  }

  getNext(context = {}) {
    const now = context.now ?? this.now();
    if (!this.settings.invitesEnabled || context.audioBusy || context.modalBusy || context.paused || context.inLesson || context.inParentSettings) return null;
    const limit = this.settings.frequency === 'low' ? LOW_FREQUENCY_SESSION_LIMIT : DEFAULT_SESSION_LIMIT;
    if (this.state.sessionInviteCount >= limit) return null;
    if (this.state.lastInviteAt && now - this.state.lastInviteAt < VOICE_INVITE_COOLDOWN_MS) return null;

    const candidate = this.getPriorityCandidate(context, now);
    if (!candidate) return null;

    this.state.sessionInviteCount += 1;
    this.state.lastInviteAt = now;
    this.state.lastNodeId = candidate.id;
    this.state.shownNodeIds.push(candidate.id);
    this.state.history.push({
      nodeId: candidate.id, trigger: candidate.trigger, shownAt: now,
      ...(candidate.needType ? { needType: candidate.needType } : {}),
    });
    if (this.state.history.length > 100) this.state.history.shift();
    return { ...candidate, shownAt: now, shouldSpeak: !context.muted };
  }

  getPriorityCandidate(context, now) {
    const available = (candidate) => candidate && !this.state.rejectedTriggers.includes(candidate.trigger) && !this.state.shownNodeIds.includes(candidate.id);
    const byTrigger = (trigger) => dialogueNodes.find((item) => item.trigger === trigger);
    const firstVisit = byTrigger('first_visit');
    if (context.firstVisit && available(firstVisit)) return firstVisit;

    const needType = getPetInteractionNeed(context.pet, {
      now,
      remindersEnabled: context.remindersEnabled !== false,
      threshold: context.reminderThreshold,
      skippedNeeds: this.state.rejectedNeeds,
    });
    const needCandidate = needType ? NEED_NODE_BY_TYPE.get(needType) : null;
    if (available(needCandidate)) return needCandidate;

    const candidates = [
      [context.lessonCompleted, byTrigger('lesson_complete')],
      [context.reviewDue, byTrigger('review_due')],
      [Number(context.idleMs) >= (context.idleThresholdMs || 90_000), byTrigger('idle_invite')],
      [context.welcomeBack, byTrigger('welcome_back')],
      [context.learningMilestone, byTrigger('learning_milestone')],
    ];
    return candidates.find(([shouldShow, candidate]) => shouldShow && available(candidate))?.[1] || null;
  }

  respond(nodeId, action, context = {}) {
    const currentNode = NODE_BY_ID.get(nodeId);
    if (!currentNode) throw new RangeError('Unknown dialogue node: ' + nodeId);
    const selectedOption = currentNode.options.find((item) => item.action === action || item.id === action);
    if (!selectedOption) throw new RangeError('Action is not available for ' + nodeId + ': ' + action);
    const now = context.now ?? this.now();
    const isLater = selectedOption.action === 'later';
    const historyEntry = [...this.state.history].reverse().find((entry) => entry.nodeId === nodeId);
    if (historyEntry) {
      historyEntry.respondedAt = now;
      historyEntry.childResponse = selectedOption.id;
      historyEntry.completedAction = isLater ? 'later' : selectedOption.action;
    }

    if (isLater) {
      if (currentNode.needType) this.state.rejectedNeeds.push(currentNode.needType);
      else this.state.rejectedTriggers.push(currentNode.trigger);
    }

    return {
      nodeId, optionId: selectedOption.id, action: selectedOption.action,
      nextAction: selectedOption.action === 'accept' ? (currentNode.needType ? 'care' : 'play') : selectedOption.action,
      needType: currentNode.needType || null,
      payload: selectedOption.payload || null,
      relatedVocabularyIds: [...currentNode.relatedVocabularyIds],
      teachingStepRequired: true,
      feedbackAudioKey: isLater ? 'dialogue.response.later' : 'dialogue.response.warm_thanks',
      feedbackText: isLater ? 'Okay, we can do that later.' : 'Great! Let’s try together.',
      now,
    };
  }
}

export class DialogueStateMachine {
  constructor() {
    this.state = { stage: 'idle', node: null, selectedOption: null, playbackSpeed: 1 };
  }

  begin(node) {
    if (!node?.id) throw new TypeError('A dialogue node is required');
    this.state = { stage: 'prompt', node, selectedOption: null, playbackSpeed: 1 };
    return this.getState();
  }

  choose(action) {
    if (!this.state.node || !['prompt', 'repeat'].includes(this.state.stage)) {
      throw new Error('Dialogue is not waiting for a child choice');
    }
    const selectedOption = this.state.node.options.find((item) => item.action === action || item.id === action);
    if (!selectedOption) throw new RangeError('Action is not available: ' + action);
    if (selectedOption.action === 'repeat' || selectedOption.action === 'slow_audio') {
      this.state = { ...this.state, stage: 'repeat', playbackSpeed: selectedOption.action === 'slow_audio' ? 0.75 : 1 };
    } else {
      this.state = { ...this.state, stage: 'response', selectedOption };
    }
    return this.getState();
  }

  audioFinished() {
    if (this.state.stage === 'response') this.state = { ...this.state, stage: 'complete' };
    else if (this.state.stage === 'repeat') this.state = { ...this.state, stage: 'prompt' };
    return this.getState();
  }

  close() {
    this.state = { stage: 'idle', node: null, selectedOption: null, playbackSpeed: 1 };
    return this.getState();
  }

  getState() {
    return { ...this.state };
  }
}
