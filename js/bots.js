// Bots. Up to 1200 they look at the engine's top moves and pick one, choosing worse moves less often (t = how much worse a move can be and still get picked, in centipawns), so they slip the same way every game; from ~1400 up they use Stockfish's own strength limit.
const LIM = elo => ({ MultiPV: 1, 'Skill Level': 20, UCI_LimitStrength: 'true', UCI_Elo: elo });
const FULL = { MultiPV: 1, UCI_LimitStrength: 'false', 'Skill Level': 20 };

export const LEVELS = ['Beginner', 'Casual', 'Club', 'Expert', 'Master', 'Bosses'];
export const BOTS = [
  { name: 'Io', elo: 250, lvl: 0, hue: 200, blurb: 'Just learned how the pieces move', greet: 'Hi! I just learned how the horse moves. Go easy on me!', t: 260, see: .45 },
  { name: 'Echo', elo: 400, lvl: 0, hue: 280, blurb: 'Knows the rules, misses a lot', greet: "Echo here. Let's have a fun game!", t: 170, see: .65 },
  { name: 'Iris', elo: 600, lvl: 0, hue: 330, blurb: 'Loves grabbing pieces', greet: 'I love taking pieces. Keep yours safe!', t: 110, see: .8 },
  { name: 'Pan', elo: 800, lvl: 1, hue: 100, blurb: 'Plays fast and loose', greet: "Let's make this wild!", t: 70, see: .88 },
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

// Each bot's own way of talking. {p} is a piece name. win/lose = the bot won/lost; take/lost = big piece taken/lost;
// oops = you blundered; wow = you found a great or brilliant move. Anything missing falls back to LINES.
export const VOICE = {
  Io: { win: ['I won? My first win ever!'], lose: ["You're really good! Can you teach me?"], take: ['Ooh, I got your {p}!'], lost: ['Oh no, my {p}!'], oops: ['Wait, can I take that?'], wow: ['Whoa, how did you see that?'], check: ['Is that check? I think that is check!'] },
  Echo: { win: ['Good game... good game...'], lose: ['You win... you win...'], take: ['Your {p}... {p}... mine!'], lost: ['My {p}... my {p}...'], oops: ['Was that... on purpose?'], wow: ['Nice... nice... nice move!'], check: ['Check... check...'] },
  Iris: { win: ['My pile of pieces wins!'], lose: ['You took more than me. Good game!'], take: ['Yum, a {p}!', 'Another {p} for my collection!'], lost: ['Hey! I was collecting those!'], oops: ["A free piece? Don't mind if I do."], wow: ['Okay, that was pretty.'], check: ['Check! Did I do that right?'] },
  Pan: { win: ['Chaos wins again!'], lose: ['Too wild even for me. Good game!'], take: ['Wheee, a {p}!'], lost: ['Fine, take my {p}. Now it gets fun.'], oops: ['Ha! Now it is a party.'], wow: ['Ooh, spicy move!'], check: ['Check! Run, king, run!'] },
  Hermes: { win: ['Too quick for you this time.'], lose: ['You caught me. Not easy!'], take: ['Swiped your {p}.'], lost: ['Hey, I needed that {p}.'], oops: ['Tricked you!'], wow: ['Sneaky! I like it.'], check: ['Check. Keep up!'] },
  Helios: { win: ['A sunny day for me!'], lose: ['You outshone me. Good game.'], take: ['Your {p} is in my light now.'], lost: ['Clouds over my {p}...'], oops: ['I see a bright idea coming...'], wow: ['Brilliant, like sunshine!'], check: ['Check. Feel the heat?'] },
  Nyx: { win: ['The night always wins.'], lose: ['You found the light. Well played.'], take: ['Your {p} fades into the dark.'], lost: ['My {p}, lost in the night.'], oops: ['A shadow you missed...'], wow: ['Even in the dark, you saw that.'], check: ['Check. The dark closes in.'] },
  Selene: { win: ['Slow and steady. Good game.'], lose: ['Calm and clean. You earned it.'], take: ["I'll keep your {p} safe for you."], lost: ['Patience. I can live without my {p}.'], oops: ['Hmm. You may want that one back.'], wow: ['A beautifully calm move.'], check: ['Check. Breathe.'] },
  Ares: { win: ['Victory! Again!'], lose: ['Hmph. You fought well.'], take: ['Your {p} falls!'], lost: ['Just a scratch. Only a {p}.'], oops: ['Weakness spotted. Attack!'], wow: ['Now THAT is an attack.'], check: ['Check! Defend yourself!'] },
  Artemis: { win: ['Caught you.'], lose: ['The hunter got hunted. Well played.'], take: ['Your {p}, right on target.'], lost: ['You tracked down my {p}. Nice.'], oops: ['I see a weak spot...'], wow: ['Sharp eyes!'], check: ['Check. Nowhere to hide.'] },
  Athena: { win: ['Wisdom wins today. Good game.'], lose: ['A wise game. You earned it.'], take: ['Thank you for the {p}.'], lost: ["A fair trade for my {p}? We'll see."], oops: ['Think twice next time.'], wow: ['A wise move. Impressive.'], check: ['Check. Think carefully.'] },
  Hyperion: { win: ['The sun rises on my side again.'], lose: ['You climbed higher than me. Impressive.'], take: ['Your {p} burns away.'], lost: ['My {p}... you earned that one.'], oops: ['There it is. The opening I waited for.'], wow: ['That was a grandmaster move.'], check: ['Check. Rise to it.'] },
  Zeus: { win: ['Thunder wins.'], lose: ['You stole my lightning. Well played!'], take: ['Your {p}, struck down!'], lost: ['You dare take my {p}?'], oops: ['Thunder is coming...'], wow: ['Lightning-quick thinking!'], check: ['Check! Hear the thunder?'] },
  Kronos: { win: ['Time was on my side.'], lose: ['You beat time itself. Amazing.'], take: ['Your {p}, gone with time.'], lost: ['Hm. My {p}. Time will tell.'], oops: ['Every mistake is remembered.'], wow: ['A timeless move.'], check: ['Check. Tick, tock.'] },
  Titan: { win: ['As expected.'], lose: ["Impossible. You beat the full engine!"], take: ['Your {p}. Taken.'], lost: ['Interesting. My {p}.'], oops: ['Mistake found.'], wow: ['That was the best move. Rare.'], check: ['Check.'] },
  Ouranos: { win: ['The sky always wins.'], lose: ['You reached the sky. Incredible.'], take: ['Your {p} drifts away.'], lost: ['A cloud passes. My {p} is gone.'], oops: ['The sky sees everything.'], wow: ['Even the sky is impressed.'], check: ['Check. Look up.'] },
  Chaos: { win: ['Everything returns to chaos.'], lose: ['You beat Chaos itself. Unbelievable!'], take: ['Your {p} returns to chaos.'], lost: ['Order wins a {p}. For now.'], oops: ['Chaos smiles.'], wow: ['Order, out of chaos. Beautiful.'], check: ['Check. Chaos reaches your king.'] },
  Apollo: { win: ['Precise to the end. Good game.'], lose: ['Remarkable. You beat me fairly.'], take: ['Your {p}, taken precisely.'], lost: ['Well calculated. My {p} is gone.'], oops: ["That was a mistake. I'll show you why."], wow: ["Masterful. I didn't expect that."], check: ['Check.'] },
};
// Line drawings for each bot's picture (24x24, drawn as strokes).
export const BOT_ICON = {
  Rival: '<path d="M4 4l10 10"/><path d="M20 4L10 14"/><path d="M6 13l5 5"/><path d="M18 13l-5 5"/><path d="M4 20l3-3"/><path d="M20 20l-3-3"/>',
  Io: '<path d="M12 21v-8"/><path d="M12 13C12 9 9 7 5 7c0 4 3 6 7 6z"/><path d="M12 11c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
  Echo: '<circle cx="5" cy="12" r="1.5"/><path d="M9 8.5a5 5 0 0 1 0 7"/><path d="M13 5.5a9 9 0 0 1 0 13"/><path d="M17 3a13 13 0 0 1 0 18"/>',
  Iris: '<path d="M3 18a9 9 0 0 1 18 0"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M11 18a1 1 0 0 1 2 0"/>',
  Pan: '<path d="M4 5h16"/><path d="M6 5v8M10 5v10M14 5v12M18 5v14"/>',
  Hermes: '<path d="M3 19c7 0 13-5 18-14-5 1-9 3-11 7 0-2 .5-4 2-6C6 8 3 12 3 19z"/><path d="M8 15c3-1 6-3 8-6"/>',
  Helios: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  Nyx: '<path d="M12 3.5l2.5 5.4 5.9.7-4.4 4 1.2 5.9L12 16.6l-5.2 2.9L8 13.6l-4.4-4 5.9-.7z"/>',
  Selene: '<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/>',
  Ares: '<path d="M12 3l7.5 3v6c0 4.5-3.2 7.7-7.5 9-4.3-1.3-7.5-4.5-7.5-9V6z"/><path d="M12 8v8M8.5 11.5h7"/>',
  Artemis: '<path d="M7 3c6.5 3 6.5 15 0 18"/><path d="M7 3v18"/><path d="M3 12h17"/><path d="M17 9l3 3-3 3"/>',
  Athena: '<circle cx="8.5" cy="11.5" r="3"/><circle cx="15.5" cy="11.5" r="3"/><path d="M5 5l3 3.5M19 5l-3 3.5"/><path d="M11 17l1 2 1-2"/>',
  Hyperion: '<path d="M3 17h18"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M12 6v3M5.6 9.6l1.8 1.8M18.4 9.6l-1.8 1.8M6 21h12"/>',
  Zeus: '<path d="M13.5 3L6 13.5h5.5L10 21l8-11h-5.5z"/>',
  Kronos: '<path d="M6 3h12M6 21h12"/><path d="M7 3c0 5 10 5 10 9s-10 4-10 9"/><path d="M17 3c0 5-10 5-10 9s10 4 10 9"/>',
  Titan: '<path d="M2.5 20L9 8l4 6 2.5-3.5L21.5 20z"/><path d="M7.4 11l1.6 1.5 1.5-1"/>',
  Ouranos: '<path d="M7 18a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6-1.5A4 4 0 0 1 17.5 18z"/><path d="M5 3.5v2M4 4.5h2M19 2.5v2M18 3.5h2"/>',
  Chaos: '<path d="M12 12a1.5 1.5 0 1 1 1.5 1.5A3 3 0 0 1 10.5 10.5 4.5 4.5 0 0 1 15 6a6 6 0 0 1 6 6 7.5 7.5 0 0 1-7.5 7.5A9 9 0 0 1 4.5 10.5"/>',
  Apollo: '<path d="M7 4c-2.5 4-2.5 9 1 14h8c3.5-5 3.5-10 1-14"/><path d="M6.5 7.5h11"/><path d="M10 7.5V18M14 7.5V18"/>',
};
