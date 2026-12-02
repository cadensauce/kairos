// Bots: weak ones play shallow with random slips; strong ones use Stockfish's own strength limit.
const LIM = elo => ({ 'Skill Level': 20, UCI_LimitStrength: 'true', UCI_Elo: elo });
const SKILL = s => ({ UCI_LimitStrength: 'false', 'Skill Level': s });
const FULL = { UCI_LimitStrength: 'false', 'Skill Level': 20 };

export const BOTS = [
  { name: 'Io', elo: 250, hue: 200, blurb: 'Just learned how the pieces move', greet: "Hi! I just learned how the horse moves. Go easy on me!", opts: SKILL(0), go: 'depth 1', rnd: .45 },
  { name: 'Echo', elo: 500, hue: 280, blurb: 'Knows the rules, misses a lot', greet: "Echo here. Let's have a fun game!", opts: SKILL(0), go: 'depth 1', rnd: .2 },
  { name: 'Iris', elo: 800, hue: 330, blurb: 'Loves grabbing pieces', greet: "I love taking pieces. Keep yours safe!", opts: SKILL(1), go: 'depth 2', rnd: .08 },
  { name: 'Hermes', elo: 1100, hue: 30, blurb: 'Quick and tricky', greet: "I'm quick. Can you keep up?", opts: SKILL(4), go: 'depth 4', rnd: .03 },
  { name: 'Nyx', elo: 1400, hue: 250, blurb: 'Solid club player', greet: "Let's see what you've got.", opts: LIM(1400), go: 'movetime 400' },
  { name: 'Ares', elo: 1800, hue: 5, blurb: 'Attacks hard', greet: "I attack. You'd better defend.", opts: LIM(1800), go: 'movetime 500' },
  { name: 'Athena', elo: 2200, hue: 170, blurb: 'Strong and patient', greet: "Every move counts. Think twice.", opts: LIM(2200), go: 'movetime 700' },
  { name: 'Titan', elo: 0, hue: 45, blurb: 'The engine at full strength', greet: "I don't make mistakes. Show me yours.", opts: FULL, go: 'movetime 1200' },
];
export const eloText = b => b.elo ? '~' + b.elo : 'Max';

export const LINES = {
  botWins: ['Good game! The review shows where it turned.', 'That was fun. Want a rematch?', 'Good game! Check the review to see what to fix.'],
  botLoses: ['Well played! You earned that.', 'Nice win! I want a rematch.', "You got me. Great game!"],
  draw: ['A draw. Fair and square.', 'Nobody wins this one. Good fight!'],
  takeBig: ['Thanks for the {p}!', "I'll take that {p}.", 'Ooh, a free {p}!'],
  loseBig: ['Hey, that was my {p}!', 'Oops, I needed that {p}.', 'Nice catch. My {p}!'],
  check: ['Check!', 'Watch your king.', 'Check. Your move.'],
};
export const pick = (a, seed) => a[seed == null ? Math.floor(Math.random() * a.length) : seed % a.length];
