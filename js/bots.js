// Bots. Up to 1200 they look at the engine's top moves and pick one, choosing worse moves less often (t = how much worse a move can be and still get picked, in centipawns), so they slip the same way every game; from ~1400 up they use Stockfish's own strength limit.
const LIM = elo => ({ MultiPV: 1, 'Skill Level': 20, UCI_LimitStrength: 'true', UCI_Elo: elo });
const FULL = { MultiPV: 1, UCI_LimitStrength: 'false', 'Skill Level': 20 };

export const LEVELS = ['Beginner', 'Casual', 'Club', 'Expert', 'Master', 'Bosses'];
export const BOTS = [
  { name: 'Io', elo: 250, lvl: 0, hue: 200, blurb: 'Just learned how the pieces move', greet: 'Hi! I just learned how the horse moves. Go easy on me!', t: 260 },
  { name: 'Echo', elo: 400, lvl: 0, hue: 280, blurb: 'Knows the rules, misses a lot', greet: "Echo here. Let's have a fun game!", t: 170 },
  { name: 'Iris', elo: 600, lvl: 0, hue: 330, blurb: 'Loves grabbing pieces', greet: 'I love taking pieces. Keep yours safe!', t: 110 },
  { name: 'Pan', elo: 800, lvl: 1, hue: 100, blurb: 'Plays fast and loose', greet: "Let's make this wild!", t: 70 },
  { name: 'Hermes', elo: 1000, lvl: 1, hue: 30, blurb: 'Quick and tricky', greet: "I'm quick. Can you keep up?", t: 42 },
  { name: 'Helios', elo: 1200, lvl: 1, hue: 45, blurb: 'Bright ideas, a few holes', greet: "Let's see who shines today.", t: 24 },
  { name: 'Nyx', elo: 1400, lvl: 2, hue: 250, blurb: 'Solid club player', greet: "Let's see what you've got.", opts: LIM(1400), go: 'movetime 500' },
  { name: 'Selene', elo: 1600, lvl: 2, hue: 210, blurb: 'Calm and careful', greet: 'Slow and steady wins. Ready?', opts: LIM(1600), go: 'movetime 600' },
  { name: 'Ares', elo: 1800, lvl: 2, hue: 5, blurb: 'Attacks hard', greet: "I attack. You'd better defend.", opts: LIM(1800), go: 'movetime 700' },
  { name: 'Artemis', elo: 2000, lvl: 3, hue: 150, blurb: 'Hunts weak squares', greet: "I'll find your weak spots.", opts: LIM(2000), go: 'movetime 800' },
  { name: 'Athena', elo: 2200, lvl: 3, hue: 170, blurb: 'Strong and patient', greet: 'Every move counts. Think twice.', opts: LIM(2200), go: 'movetime 900' },
  { name: 'Apollo', elo: 2400, lvl: 3, hue: 55, blurb: 'Master-level technique', greet: "Precision is everything. Let's play.", opts: LIM(2400), go: 'movetime 1000' },
  { name: 'Hyperion', elo: 2600, lvl: 4, hue: 20, blurb: 'Grandmaster strength', greet: 'Few people beat me. Try anyway.', opts: LIM(2600), go: 'movetime 1200' },
  { name: 'Zeus', elo: 2850, lvl: 4, hue: 265, blurb: 'World-class', greet: 'Thunder is coming.', opts: LIM(2850), go: 'movetime 1500' },
  { name: 'Kronos', elo: 3100, lvl: 4, hue: 0, blurb: 'Beyond human', greet: 'Time is on my side.', opts: LIM(3100), go: 'movetime 2000' },
  { name: 'Titan', elo: 0, tag: '3300+', lvl: 5, hue: 45, blurb: 'Boss: the engine at full strength', greet: "I don't make mistakes. Show me yours.", opts: FULL, go: 'movetime 2000' },
  { name: 'Ouranos', elo: 0, tag: '3400+', lvl: 5, hue: 225, blurb: 'Boss: full strength, thinks twice as long', greet: 'The sky has no weak squares.', opts: FULL, go: 'movetime 4500' },
  { name: 'Chaos', elo: 0, tag: 'Max', lvl: 5, hue: 300, blurb: 'Final boss: the strongest it gets. Almost unbeatable', greet: 'Before everything, there was me.', opts: FULL, go: 'depth 40 movetime 9000', max: true },
];
export const eloText = b => b.elo ? '~' + b.elo : b.tag || 'Max';

export const LINES = {
  botWins: ['Good game! The review shows where it turned.', 'That was fun. Want a rematch?', 'Good game! Check the review to see what to fix.'],
  botLoses: ['Well played! You earned that.', 'Nice win! I want a rematch.', 'You got me. Great game!'],
  draw: ['A draw. Fair and square.', 'Nobody wins this one. Good fight!'],
  takeBig: ['Thanks for the {p}!', "I'll take that {p}.", 'Ooh, a free {p}!'],
  loseBig: ['Hey, that was my {p}!', 'Oops, I needed that {p}.', 'Nice catch. My {p}!'],
  check: ['Check!', 'Watch your king.', 'Check. Your move.'],
};
export const pick = (a, seed) => a[seed == null ? Math.floor(Math.random() * a.length) : seed % a.length];
