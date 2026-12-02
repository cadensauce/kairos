// Bots. Weak ones play shallow with random slips; from ~1400 up they use Stockfish's own strength limit.
const LIM = elo => ({ MultiPV: 1, 'Skill Level': 20, UCI_LimitStrength: 'true', UCI_Elo: elo });
const SKILL = s => ({ MultiPV: 1, UCI_LimitStrength: 'false', 'Skill Level': s });
const FULL = { MultiPV: 1, UCI_LimitStrength: 'false', 'Skill Level': 20 };

export const LEVELS = ['Beginner', 'Casual', 'Club', 'Expert', 'Master'];
export const BOTS = [
  { name: 'Io', elo: 250, lvl: 0, hue: 200, blurb: 'Just learned how the pieces move', greet: 'Hi! I just learned how the horse moves. Go easy on me!', opts: SKILL(0), go: 'depth 1', rnd: .5 },
  { name: 'Echo', elo: 400, lvl: 0, hue: 280, blurb: 'Knows the rules, misses a lot', greet: "Echo here. Let's have a fun game!", opts: SKILL(0), go: 'depth 1', rnd: .28 },
  { name: 'Iris', elo: 600, lvl: 0, hue: 330, blurb: 'Loves grabbing pieces', greet: 'I love taking pieces. Keep yours safe!', opts: SKILL(1), go: 'depth 2', rnd: .14 },
  { name: 'Pan', elo: 800, lvl: 1, hue: 100, blurb: 'Plays fast and loose', greet: "Let's make this wild!", opts: SKILL(2), go: 'depth 3', rnd: .07 },
  { name: 'Hermes', elo: 1000, lvl: 1, hue: 30, blurb: 'Quick and tricky', greet: "I'm quick. Can you keep up?", opts: SKILL(4), go: 'depth 5', rnd: .035 },
  { name: 'Helios', elo: 1200, lvl: 1, hue: 45, blurb: 'Bright ideas, a few holes', greet: "Let's see who shines today.", opts: SKILL(6), go: 'depth 6', rnd: .015 },
  { name: 'Nyx', elo: 1400, lvl: 2, hue: 250, blurb: 'Solid club player', greet: "Let's see what you've got.", opts: LIM(1400), go: 'movetime 500' },
  { name: 'Selene', elo: 1600, lvl: 2, hue: 210, blurb: 'Calm and careful', greet: 'Slow and steady wins. Ready?', opts: LIM(1600), go: 'movetime 600' },
  { name: 'Ares', elo: 1800, lvl: 2, hue: 5, blurb: 'Attacks hard', greet: "I attack. You'd better defend.", opts: LIM(1800), go: 'movetime 700' },
  { name: 'Artemis', elo: 2000, lvl: 3, hue: 150, blurb: 'Hunts weak squares', greet: "I'll find your weak spots.", opts: LIM(2000), go: 'movetime 800' },
  { name: 'Athena', elo: 2200, lvl: 3, hue: 170, blurb: 'Strong and patient', greet: 'Every move counts. Think twice.', opts: LIM(2200), go: 'movetime 900' },
  { name: 'Apollo', elo: 2400, lvl: 3, hue: 55, blurb: 'Master-level technique', greet: "Precision is everything. Let's play.", opts: LIM(2400), go: 'movetime 1000' },
  { name: 'Hyperion', elo: 2600, lvl: 4, hue: 20, blurb: 'Grandmaster strength', greet: 'Few people beat me. Try anyway.', opts: LIM(2600), go: 'movetime 1200' },
  { name: 'Zeus', elo: 2850, lvl: 4, hue: 265, blurb: 'World-class', greet: 'Thunder is coming.', opts: LIM(2850), go: 'movetime 1500' },
  { name: 'Kronos', elo: 3100, lvl: 4, hue: 0, blurb: 'Beyond human', greet: 'Time is on my side.', opts: LIM(3100), go: 'movetime 2000' },
  { name: 'Titan', elo: 0, lvl: 4, hue: 45, blurb: 'The engine at full strength', greet: "I don't make mistakes. Show me yours.", opts: FULL, go: 'movetime 3000' },
];
export const eloText = b => b.elo ? '~' + b.elo : 'Max';

export const LINES = {
  botWins: ['Good game! The review shows where it turned.', 'That was fun. Want a rematch?', 'Good game! Check the review to see what to fix.'],
  botLoses: ['Well played! You earned that.', 'Nice win! I want a rematch.', 'You got me. Great game!'],
  draw: ['A draw. Fair and square.', 'Nobody wins this one. Good fight!'],
  takeBig: ['Thanks for the {p}!', "I'll take that {p}.", 'Ooh, a free {p}!'],
  loseBig: ['Hey, that was my {p}!', 'Oops, I needed that {p}.', 'Nice catch. My {p}!'],
  check: ['Check!', 'Watch your king.', 'Check. Your move.'],
};
export const pick = (a, seed) => a[seed == null ? Math.floor(Math.random() * a.length) : seed % a.length];
