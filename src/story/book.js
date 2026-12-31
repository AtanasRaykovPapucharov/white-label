/* =====================================================
   „Бял етикет“ / White Label – the structure of the book.

   Only mechanics live here: who is speaking, where we are, what a
   choice changes and where it leads. The words live under the same
   keys in ./content/bg.js, ./content/en.js and ./content/es.js.

   Scene fields
     pov      – 'danny' (side A) | 'sunna' (side B)
     art      – which illustration to draw (components/art/SceneArt.vue)
     mood     – which house track plays quietly behind the text (studio/presets.js)
     effects  – applied once, on entering
     next     – a "continue" link: a scene id, or [{ if, to }, …, { to }]
     choices  – [{ id, to, if?, closed?, effects? }]
                closed: true → drawn even when `if` is not met, with the
                reason from content.scenes[key].locked[id]
     test     – a hands-on moment: { game: 'beatmatch' | 'echo', win, lose, winFx, loseFx }
     input    – 'band': the reader names the group
     track    – true: the reader's own track from the studio is heard here
     studio   – true: a door to the studio is offered here
     ending   – id from ENDINGS

   Conditions (if)
     flag, notFlag, notFlags: [], any: [], been / notBeen: scene id, min: { stat: n }, max: { stat: n }, again (a second reading)
   A test's `win` / `lose` are scene ids; its result text is content…win / lose.
===================================================== */

export const STATS = ['love', 'sound', 'crew', 'hype']
export const STAT_MAX = 10
export const START_STATS = { love: 2, sound: 3, crew: 3, hype: 1 }

/* The book is a record: Danny is side A, Sunna is side B. */
export const CHAPTERS = [
  { id: 'A1', pov: 'danny', start: 'wick' },
  { id: 'B1', pov: 'sunna', start: 'bakery' },
  { id: 'A2', pov: 'danny', start: 'flat' },
  { id: 'B2', pov: 'sunna', start: 'priya' },
  { id: 'A3', pov: 'danny', start: 'summer' },
  { id: 'B3', pov: 'sunna', start: 'showcase' },
  { id: 'A4', pov: 'danny', start: 'night' },
  { id: 'B4', pov: 'sunna', start: 'signing' },
]

export const ENDINGS = ['white', 'four', 'north', 'solo', 'tape', 'silence']

const S = (love = 0, sound = 0, crew = 0, hype = 0) => ({ love, sound, crew, hype })

export const START = 'wick'

export const SCENES = {
  /* ---------- A1 · The Wick, October 1993 ---------- */
  wick: {
    ch: 'A1', art: 'warehouse', mood: 'acid',
    choices: [
      { id: 'stop', to: 'wick_open', if: { again: true }, effects: { add: S(2), flags: ['honest', 'no_tape'] } },
      { id: 'duck', to: 'wick_open', effects: { add: S(1) } },
      { id: 'mix', to: 'wick_mix' },
    ],
  },
  wick_open: { ch: 'A1', art: 'voice', mood: 'ambient', next: 'wick_out' },
  wick_mix: {
    ch: 'A1', art: 'decks', mood: null,
    test: {
      game: 'beatmatch', win: 'wick_out', lose: 'wick_out',
      winFx: { add: S(1, 1, 0, 1) }, loseFx: { add: S(1) },
    },
  },
  wick_out: {
    ch: 'A1', art: 'dawn', mood: 'ambient',
    choices: [
      { id: 'tell', to: 'bakery', if: { notFlag: 'honest' }, effects: { add: S(1), flags: ['honest'] } },
      { id: 'hide', to: 'bakery', if: { notFlag: 'honest' }, effects: { add: S(0, 1), flags: ['secret_tape'] } },
      { id: 'number', to: 'bakery', if: { flag: 'honest' }, effects: { add: S(1) } },
    ],
  },

  /* ---------- B1 · Flour, November 1993 ---------- */
  bakery: {
    ch: 'B1', art: 'bakery', mood: 'triphop',
    choices: [
      { id: 'go', to: 'tower' },
      { id: 'wait', to: 'bakery_dawn', effects: { add: S(2) } },
    ],
  },
  tower: {
    ch: 'B1', art: 'tower', mood: null,
    test: {
      game: 'echo', win: 'nightbus', lose: 'nightbus',
      winFx: { add: S(1, 1, 0, 1), flags: ['on_air'] }, loseFx: { add: S(1), flags: ['on_air'] },
    },
  },
  bakery_dawn: { ch: 'B1', art: 'canal', mood: 'ambient', next: 'nightbus' },
  nightbus: {
    ch: 'B1', art: 'bus', mood: 'triphop',
    choices: [
      { id: 'ticket_tell', to: 'flat', effects: { add: S(1), flags: ['ticket_told'] } },
      { id: 'ticket_hide', to: 'flat', effects: { flags: ['ticket_secret'] } },
    ],
  },

  /* ---------- A2 · Three hundred copies, winter 1994 ---------- */
  flat: {
    ch: 'A2', art: 'studio', mood: 'house', studio: true,
    choices: [
      { id: 'voice', to: 'cutting', effects: { add: S(1, 1) } },
      { id: 'break', to: 'cutting', effects: { add: S(0, 1, 0, 1) } },
      { id: 'own', to: 'cutting', if: { hasTrack: true }, closed: true, effects: { add: S(1, 2), flags: ['own_track'] } },
    ],
  },
  cutting: {
    ch: 'A2', art: 'cutting', mood: 'acid',
    choices: [
      { id: 'call', to: 'phonebox', if: { flag: 'secret_tape' } },
      { id: 'unknown', to: 'moss', if: { flag: 'secret_tape' }, effects: { add: S(0, 0, 0, 2), flags: ['stolen'] } },
      { id: 'name', to: 'moss', if: { flag: 'honest' }, effects: { add: S(1, 0, 0, 1), flags: ['named'] } },
      { id: 'blank', to: 'moss', if: { flag: 'honest' }, effects: { add: S(0, 0, 0, 2) } },
    ],
  },
  phonebox: { ch: 'A2', art: 'phonebox', mood: 'ambient', effects: { add: S(1), flags: ['honest'], unflags: ['secret_tape'] }, next: 'moss' },
  moss: {
    ch: 'A2', art: 'shop', mood: 'jungle',
    choices: [
      { id: 'in', to: 'priya', effects: { add: S(0, 0, 2) } },
      { id: 'jam', to: 'priya', effects: { add: S(0, 1, 1) } },
    ],
  },

  /* ---------- B2 · Four, spring 1994 ---------- */
  priya: {
    ch: 'B2', art: 'blackout', mood: null,
    choices: [
      { id: 'sing', to: 'priya_sing' },
      { id: 'torch', to: 'arch', effects: { add: S(0, 0, 2) } },
    ],
  },
  priya_sing: {
    ch: 'B2', art: 'voice', mood: null,
    test: {
      game: 'echo', win: 'arch', lose: 'arch',
      winFx: { add: S(0, 1, 1, 1) }, loseFx: { add: S(0, 0, 1) },
    },
  },
  arch: {
    ch: 'B2', art: 'arch', mood: 'house', input: 'band',
    choices: [
      { id: 'equal', to: 'first_gig', effects: { add: S(0, 0, 2), flags: ['equal'] } },
      { id: 'later', to: 'first_gig', effects: { add: S(0, 1, -1), flags: ['no_split'] } },
    ],
  },
  first_gig: {
    ch: 'B2', art: 'stage', mood: null, track: true, studio: true,
    choices: [
      { id: 'danny', to: [{ if: { flag: 'stolen' }, to: 'reveal' }, { to: 'summer' }], effects: { add: S(2) } },
      { id: 'crowd', to: [{ if: { flag: 'stolen' }, to: 'reveal' }, { to: 'summer' }], effects: { add: S(0, 0, 0, 2) } },
      { id: 'back', to: [{ if: { flag: 'stolen' }, to: 'reveal' }, { to: 'summer' }], effects: { add: S(0, 0, 2, 1) } },
    ],
  },
  reveal: {
    ch: 'B2', art: 'voice', mood: 'acid',
    choices: [
      { id: 'now', to: 'roof', effects: { add: S(-1) } },
      { id: 'silent', to: 'summer', effects: { add: S(-2), flags: ['she_knows'] } },
    ],
  },
  roof: {
    ch: 'B2', art: 'roof', mood: 'ambient',
    choices: [
      { id: 'names', to: 'summer', effects: { add: S(2, 0, 1), flags: ['forgiven', 'named'] } },
      { id: 'walk', to: 'summer', effects: { add: S(-1, 0, -1), flags: ['cold'] } },
    ],
  },

  /* ---------- A3 · All over town, summer–autumn 1994 ---------- */
  summer: {
    ch: 'A3', art: 'van', mood: 'house',
    choices: [
      { id: 'fridge', to: 'letter', effects: { add: S(0, 0, -1, 2) } },
      { id: 'four', to: 'letter', effects: { add: S(0, 0, 2) } },
      { id: 'hers', to: 'letter', effects: { add: S(1, 0, 0, 1) } },
    ],
  },
  letter: {
    ch: 'A3', art: 'letter', mood: 'ambient',
    choices: [
      { id: 'ask', to: 'field', effects: { add: S(0, 0, 2), flags: ['asked_priya'] } },
      { id: 'hide', to: 'field', effects: { add: S(0, 0, 0, 1), flags: ['letter_secret'] } },
    ],
  },
  field: {
    ch: 'A3', art: 'field', mood: 'jungle',
    choices: [
      { id: 'play', to: 'field_play' },
      { id: 'home', to: 'debt', effects: { add: S(1, 0, 2) } },
    ],
  },
  field_play: {
    ch: 'A3', art: 'decks', mood: null,
    test: {
      game: 'beatmatch', hard: true, win: 'debt', lose: 'debt',
      winFx: { add: S(0, 1, 0, 3) }, loseFx: { add: S(0, 0, -1, 1) },
    },
  },
  debt: {
    ch: 'A3', art: 'arch', mood: 'triphop',
    choices: [
      { id: 'sell', to: 'frances', effects: { add: S(1, 0, 2), flags: ['sold_crates'] } },
      { id: 'contract', to: 'carver', effects: { add: S(0, 0, -1), flags: ['debt_open'] } },
    ],
  },
  carver: {
    ch: 'A3', art: 'carver', mood: 'triphop',
    choices: [
      { id: 'work', to: 'frances', effects: { add: S(0, 1, 2), flags: ['worked_off'], unflags: ['debt_open'] } },
      { id: 'wait', to: 'frances', effects: { add: S(0, 0, 0, 1) } },
    ],
  },
  frances: {
    ch: 'A3', art: 'dressing', mood: 'acid',
    choices: [
      { id: 'four', to: 'showcase', effects: { add: S(0, 0, 1), flags: ['as_four'] } },
      { id: 'alone', to: 'showcase', effects: { add: S(-1, 0, -1, 1), flags: ['danny_alone'] } },
    ],
  },

  /* ---------- B3 · Small print, winter 1994–95 ---------- */
  showcase: {
    ch: 'B3', art: 'stage', mood: null, track: true, studio: true,
    test: {
      game: 'echo', hard: true, win: 'dinner', lose: 'dinner',
      winFx: { add: S(0, 1, 0, 2) }, loseFx: { add: S(0, 0, 1) },
    },
  },
  dinner: {
    ch: 'B3', art: 'dinner', mood: 'triphop',
    choices: [
      { id: 'refuse', to: 'call', effects: { add: S(1, 0, 1), flags: ['refused'] } },
      { id: 'time', to: 'call', effects: { flags: ['solo_secret'] } },
      { id: 'tell', to: 'call', effects: { add: S(0, 0, 2), flags: ['solo_told'] } },
    ],
  },
  call: {
    ch: 'B3', art: 'phonebox', mood: 'ambient',
    choices: [
      { id: 'alone', to: 'fjord', effects: { add: S(-2), flags: ['left'] } },
      { id: 'wake', to: 'fjord', effects: { add: S(2), flags: ['together'] } },
      { id: 'stay', to: 'night', effects: { add: S(0, 0, 1), flags: ['stayed'] } },
    ],
  },
  fjord: {
    ch: 'B3', art: 'fjord', mood: 'ambient',
    choices: [
      { id: 'back', to: 'night', effects: { add: S(0, 1, 1), flags: ['peace'] } },
      { id: 'record', to: 'night', effects: { add: S(1, 2), flags: ['peace', 'sea'] } },
    ],
  },

  /* ---------- A4 · The night before, February 1995 ---------- */
  night: {
    ch: 'A4', art: 'arch', mood: 'triphop',
    choices: [
      { id: 'kettle', to: 'truth', if: { min: { crew: 6 } }, closed: true, effects: { add: S(1, 0, 2) } },
      { id: 'shout', to: 'row', effects: { add: S(-2, 0, -2) } },
      { id: 'leave', to: 'walk', effects: { add: S(0, 0, -1) } },
    ],
  },
  truth: { ch: 'A4', art: 'kettle', mood: 'ambient', effects: { flags: ['true_night'] }, next: 'bridge' },
  row: {
    ch: 'A4', art: 'row', mood: 'acid',
    choices: [
      { id: 'run', to: 'bridge', effects: { add: S(1) } },
      { id: 'stay', to: 'signing', effects: { add: S(-2, 0, -1), flags: ['no_bridge'] } },
    ],
  },
  walk: {
    ch: 'A4', art: 'office_night', mood: 'triphop',
    choices: [
      { id: 'sign', to: 'signing', effects: { add: S(-3, 0, -4), flags: ['sold_out'] } },
      { id: 'refuse', to: 'bridge', effects: { add: S(1, 0, 1) } },
    ],
  },
  bridge: {
    ch: 'A4', art: 'bridge', mood: 'ambient',
    choices: [
      { id: 'free', to: 'signing', effects: { add: S(1), flags: ['freed'] } },
      { id: 'four', to: 'signing', effects: { add: S(0, 0, 2), flags: ['asked_four'] } },
      { id: 'come', to: 'signing', if: { min: { love: 7 } }, closed: true, effects: { add: S(2), flags: ['anywhere'] } },
    ],
  },

  /* ---------- B4 · Ninth floor, 28 February 1995 ---------- */
  signing: {
    ch: 'B4', art: 'office', mood: null,
    next: [
      { if: { flag: 'sold_out' }, to: 'betrayal' },
      { if: { max: { crew: 2 }, notFlags: ['anywhere', 'asked_four'] }, to: 'chairs' },
      { to: 'pen' },
    ],
  },
  pen: {
    ch: 'B4', art: 'pen', mood: null, track: true,
    choices: [
      { id: 'white', to: 'end_white', if: { min: { crew: 6, sound: 6 } }, closed: true },
      { id: 'four', to: 'end_four', if: { min: { crew: 5, hype: 7 } }, closed: true },
      { id: 'north', to: 'end_north', if: { min: { love: 8 } }, closed: true },
      { id: 'solo', to: 'end_solo', if: { notFlag: 'refused' } },
      { id: 'leave', to: 'end_tape' },
    ],
  },
  chairs: {
    ch: 'B4', art: 'chairs', mood: null,
    choices: [
      { id: 'solo', to: 'end_solo', if: { notFlag: 'refused' } },
      { id: 'wait', to: 'end_silence' },
      { id: 'leave', to: 'end_tape' },
    ],
  },
  betrayal: {
    ch: 'B4', art: 'chairs', mood: null,
    choices: [
      { id: 'solo', to: 'end_solo', if: { notFlag: 'refused' } },
      { id: 'tear', to: 'end_silence' },
      { id: 'leave', to: 'end_tape' },
    ],
  },

  end_white: { ch: 'B4', art: 'end_white', mood: 'house', track: true, ending: 'white' },
  end_four: { ch: 'B4', art: 'end_four', mood: 'jungle', track: true, ending: 'four' },
  end_north: { ch: 'B4', art: 'end_north', mood: 'ambient', ending: 'north' },
  end_solo: { ch: 'B4', art: 'end_solo', mood: 'triphop', ending: 'solo' },
  end_tape: { ch: 'B4', art: 'end_tape', mood: 'ambient', ending: 'tape' },
  end_silence: { ch: 'B4', art: 'end_silence', mood: null, ending: 'silence' },
}

/* Who knows what. For the notebook: the first state that holds is shown, and
   `open` marks what somebody still does not know. Words: content.secrets[id][state]. */
export const SECRETS = [
  { id: 'tape', states: [
    { s: 'twist', open: true, if: { flag: 'she_knows', notBeen: 'night' } },
    { s: 'out', if: { any: ['honest', 'forgiven', 'cold', 'she_knows'], notFlag: 'no_tape' } },
    { s: 'hid', open: true, if: { any: ['secret_tape', 'stolen'] } },
  ] },
  { id: 'ticket', states: [
    { s: 'out', if: { flag: 'ticket_told' } },
    { s: 'out', if: { flag: 'ticket_secret', been: 'night' } },
    { s: 'hid', open: true, if: { flag: 'ticket_secret' } },
  ] },
  { id: 'credits', states: [
    { s: 'out', if: { flag: 'equal' } },
    { s: 'late', if: { flag: 'no_split', been: 'night' } },
    { s: 'hid', open: true, if: { flag: 'no_split' } },
  ] },
  { id: 'letter', states: [
    { s: 'out', if: { flag: 'asked_priya' } },
    { s: 'out', if: { flag: 'letter_secret', been: 'truth' } },
    { s: 'hid', open: true, if: { flag: 'letter_secret' } },
  ] },
  { id: 'debt', states: [
    { s: 'paid', if: { any: ['sold_crates', 'worked_off'] } },
    { s: 'out', if: { flag: 'debt_open', been: 'night' } },
    { s: 'hid', open: true, if: { flag: 'debt_open' } },
  ] },
  { id: 'card', states: [
    { s: 'out', if: { flag: 'danny_alone', been: 'night' } },
    { s: 'hid', open: true, if: { flag: 'danny_alone' } },
  ] },
  { id: 'solo', states: [
    { s: 'refused', if: { flag: 'refused' } },
    { s: 'out', if: { flag: 'solo_told' } },
    { s: 'out', if: { flag: 'solo_secret', been: 'night' } },
    { s: 'hid', open: true, if: { flag: 'solo_secret' } },
  ] },
]

export const chapterOf = (id) => CHAPTERS.find((c) => c.id === SCENES[id]?.ch)
export const povOf = (id) => chapterOf(id)?.pov ?? 'danny'
