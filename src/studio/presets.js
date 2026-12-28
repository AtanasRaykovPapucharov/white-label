/* House tracks: the starting points in the studio and the music behind the story.
   Every pattern here is written for this book; every sound is synthesised.
   Drums:  x hit  X accent  o ghost  r roll  . rest     Notes: scale steps, . rest */
import { newSong } from './model.js'

const HITS = { '.': 0, x: 1, X: 2, o: 3, r: 4 }
const d = (s) => [...s.replace(/\s/g, '')].map((c) => HITS[c])
const n = (s) => s.trim().split(/\s+/).map((c) => (c === '.' ? -1 : Number(c)))

export const PRESETS = {
  house: () =>
    newSong({
      genre: 'house', title: 'Eight Bars', bpm: 122, swing: 0.12, key: 8, scale: 'dorian', kit: 'club', pump: 0.5,
      tracks: { bass: { sound: 'sub', gate: 0.8, cut: 0.5 }, stab: { sound: 'organ', gate: 0.9, vol: 0.46 }, lead: { sound: 'bell', vol: 0.26 }, vox: { sound: 'ah', gate: 3.4, vol: 0.55 }, pad: { sound: 'strings', vol: 0.3 } },
      patterns: [
        { kick: d('X...x...X...x...'), ohat: d('..x...x...x...x.'), hat: d('x..o..x.x..o..xo'), clap: d('....x.......x...'), bass: n('0 . . 0 . . 0 . . 0 . . 2 . 3 .'), stab: n('0 . . 0 . . 0 . . . 3 . . 3 . .'), pad: n('0 . . . . . . . . . . . . . . .') },
        { kick: d('X...x...X...x...'), ohat: d('..x...x...x...x.'), hat: d('x..o..x.x..o..xo'), clap: d('....x.......x..o'), perc: d('..o..x....o..x..'), bass: n('0 . . 0 . . 0 . . 0 . . 2 . 3 .'), stab: n('0 . . 0 . . 0 . . . 3 . . 3 . .'), vox: n('4 . . . 6 . . . 7 . . . 4 . . .'), pad: n('0 . . . . . . . . . . . . . . .') },
        { kick: d('X...x...X...x...'), ohat: d('..x...x...x...x.'), hat: d('x..o..x.x..o..xo'), clap: d('....x.......x...'), bass: n('3 . . 3 . . 3 . . 3 . . 2 . 1 .'), stab: n('3 . . 3 . . 3 . . . 1 . . 1 . .'), vox: n('5 . . . 4 . . . 3 . . . 2 . . .'), lead: n('. . 7 . . . 4 . . . 8 . . . . .'), pad: n('3 . . . . . . . . . . . . . . .') },
        { hat: d('x...x...x...x...'), vox: n('4 . . . 6 . . . 7 . . . . . . .'), pad: n('0 . . . . . . . . . . . . . . .'), lead: n('. . 7 . . . 4 . . . 8 . . . 9 .') },
      ],
      chain: [3, 3, 0, 0, 1, 2, 1, 2, 3, 0, 1, 2],
    }),

  acid: () =>
    newSong({
      genre: 'acid', title: 'Hackney Wick', bpm: 132, swing: 0, key: 9, scale: 'phrygian', kit: 'club', pump: 0.4,
      tracks: { bass: { sound: 'acid', cut: 0.34, res: 0.82, gate: 0.75, echo: 0.18, vol: 0.62 }, stab: { sound: 'rave', vol: 0.34, cut: 0.5 }, pad: { sound: 'glass', vol: 0.2 } },
      patterns: [
        { kick: d('X...X...X...X...'), hat: d('..x...x...x...x.'), bass: n('0 . 0 7 . 0 . 1 0 . 7 . 3 . 0 9') },
        { kick: d('X...X...X...X...'), hat: d('xoxoxoxoxoxoxoxo'), ohat: d('..x...x...x...x.'), clap: d('....x.......x...'), bass: n('0 . 0 7 . 0 . 1 0 . 7 . 3 . 0 9') },
        { kick: d('X...X...X...X...'), hat: d('xoxoxoxoxoxoxoxo'), ohat: d('..x...x...x...x.'), clap: d('....x.......x.xr'), bass: n('0 0 8 0 . 0 7 1 0 . 7 5 3 . 9 1'), stab: n('0 . . . . . 0 . . . . . . . . .') },
        { hat: d('x...x...x...x...'), bass: n('0 . . 7 . . . 1 . . 7 . . . . .'), pad: n('0 . . . . . . . . . . . . . . .') },
      ],
      chain: [3, 0, 0, 1, 1, 2, 1, 2, 3, 1, 1, 2],
    }),

  jungle: () =>
    newSong({
      genre: 'jungle', title: 'Eighteenth Floor', bpm: 164, swing: 0.06, key: 5, scale: 'minor', kit: 'break', pump: 0.2,
      tracks: { bass: { sound: 'reese', cut: 0.3, res: 0.2, gate: 5, vol: 0.75 }, lead: { sound: 'bleep', vol: 0.26, echo: 0.6 }, pad: { sound: 'strings', vol: 0.42, space: 0.7 }, vox: { sound: 'oo', vol: 0.46 } },
      patterns: [
        { kick: d('X.x.......xx....'), snare: d('....X..o.o..X..o'), hat: d('x.x.x.x.x.x.x.x.'), bass: n('0 . . . . . . . . . 0 . . . . .'), pad: n('0 . . . . . . . . . . . . . . .') },
        { kick: d('X.x.......x..x..'), snare: d('....X..o.o..x.Xr'), hat: d('x.x.x.x.x.x.x.x.'), ohat: d('......x.........'), bass: n('5 . . . . . . . . . 4 . . . . .'), pad: n('5 . . . . . . . . . . . . . . .') },
        { kick: d('X.x.......xx....'), snare: d('....X..o.o..X.rr'), hat: d('x.x.x.x.x.x.x.x.'), perc: d('..x..x....x..x..'), bass: n('0 . . . . . 0 . . . 3 . . . 2 .'), lead: n('7 . . 6 . . 4 . . 3 . . 4 . . .'), pad: n('0 . . . . . . . . . . . . . . .') },
        { hat: d('x...x...x...x...'), vox: n('4 . . . 3 . . . 0 . . . . . . .'), pad: n('5 . . . . . . . . . . . . . . .') },
      ],
      chain: [3, 3, 0, 1, 0, 2, 0, 1, 3, 0, 2, 1],
    }),

  triphop: () =>
    newSong({
      genre: 'triphop', title: 'Night Bus', bpm: 88, swing: 0.3, key: 0, scale: 'minor', kit: 'dust', pump: 0.15,
      tracks: { bass: { sound: 'sub', gate: 2.4, cut: 0.45, vol: 0.62 }, stab: { sound: 'piano', vol: 0.34, cut: 0.42, gate: 3, space: 0.4 }, vox: { sound: 'oo', vol: 0.5, gate: 4 }, lead: { sound: 'bell', vol: 0.24, space: 0.5 }, pad: { sound: 'strings', cut: 0.32, vol: 0.34 } },
      patterns: [
        { kick: d('X......x..x.....'), snare: d('....X.......X..o'), hat: d('x.x.x.xox.x.x.x.'), bass: n('0 . . . . . . 0 . . 2 . . . . .'), stab: n('0 . . . . . 0 . . . . . . . . .') },
        { kick: d('X......x..x..x..'), snare: d('....X..o....X...'), hat: d('x.x.x.xox.x.x.x.'), bass: n('0 . . . . . . 0 . . 4 . . . 3 .'), stab: n('3 . . . . . 3 . . . . . . . . .'), vox: n('. . . . 4 . . . . . 3 . . . 2 .') },
        { kick: d('X......x..x.....'), snare: d('....X.......X..o'), hat: d('x.x.x.xox.x.x.x.'), perc: d('..o...o...o...o.'), bass: n('5 . . . . . . 5 . . 4 . . . . .'), stab: n('5 . . . . . 4 . . . . . . . . .'), lead: n('. . 7 . . . 4 . . 5 . . . . . .') },
        { bass: n('0 . . . . . . . . . . . . . . .'), pad: n('0 . . . . . . . . . . . . . . .'), vox: n('4 . . . . . . . 3 . . . . . . .') },
      ],
      chain: [3, 0, 1, 0, 2, 0, 1, 2],
    }),

  ambient: () =>
    newSong({
      genre: 'ambient', title: 'Four Minutes of Sun', bpm: 76, swing: 0.1, key: 3, scale: 'major', kit: 'dust', pump: 0,
      tracks: { bass: { sound: 'sub', gate: 12, vol: 0.4, cut: 0.4 }, lead: { sound: 'bell', vol: 0.26, echo: 0.6, space: 0.8 }, vox: { sound: 'oo', vol: 0.4, gate: 6, space: 0.85 }, pad: { sound: 'glass', vol: 0.4, cut: 0.6, gate: 16, space: 0.8 } },
      patterns: [
        { bass: n('0 . . . . . . . . . . . . . . .'), pad: n('0 . . . . . . . . . . . . . . .'), lead: n('4 . . . . . 7 . . . . . 8 . . .') },
        { bass: n('3 . . . . . . . . . . . . . . .'), pad: n('3 . . . . . . . . . . . . . . .'), vox: n('4 . . . . . . . 5 . . . . . . .') },
        { bass: n('5 . . . . . . . . . . . . . . .'), pad: n('5 . . . . . . . . . . . . . . .'), lead: n('7 . . . 4 . . . 9 . . . . . . .') },
        { bass: n('4 . . . . . . . . . . . . . . .'), pad: n('4 . . . . . . . . . . . . . . .'), vox: n('2 . . . . . . . 1 . . . . . . .'), perc: d('....o.......o...') },
      ],
      chain: [0, 1, 2, 3, 0, 1, 2, 3],
    }),

  garage: () =>
    newSong({
      genre: 'garage', title: 'Sunday Session', bpm: 130, swing: 0.45, key: 7, scale: 'minor', kit: 'club', pump: 0.3,
      tracks: { bass: { sound: 'reese', gate: 1.4, cut: 0.36, vol: 0.72 }, stab: { sound: 'organ', gate: 0.6, vol: 0.44 }, vox: { sound: 'eh', gate: 0.9, vol: 0.5, echo: 0.45 } },
      patterns: [
        { kick: d('X.........x.....'), snare: d('....X.......X...'), hat: d('..x.x.xo..x.x.xo'), bass: n('0 . . 0 . . . 3 . . 0 . . . 2 .'), stab: n('. . 0 . . . 0 . . . 0 . . 0 . .') },
        { kick: d('X.........x..o..'), snare: d('....X..o....X..o'), hat: d('..x.x.xo..x.x.xo'), ohat: d('..............x.'), bass: n('0 . . 0 . . . 3 . . 0 . . . 2 .'), stab: n('. . 0 . . . 0 . . . 0 . . 0 . .'), vox: n('. . . 4 . . 4 . . 6 . . 4 . . .') },
        { kick: d('X.........x.....'), snare: d('....X.......X.o.'), hat: d('..x.x.xo..x.x.xo'), perc: d('x..x..x...x..x..'), bass: n('5 . . 5 . . . 4 . . 4 . . . 2 .'), stab: n('. . 5 . . . 5 . . . 4 . . 4 . .'), vox: n('. . . 5 . . 4 . . 2 . . . . . .') },
        { hat: d('..x...x...x...x.'), stab: n('. . 0 . . . 0 . . . 0 . . 0 . .'), pad: n('0 . . . . . . . . . . . . . . .') },
      ],
      chain: [3, 0, 0, 1, 0, 2, 1, 2],
    }),
}
export const PRESET_IDS = Object.keys(PRESETS)
