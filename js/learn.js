// Learning content: openings, situation guides, and practice drill generators.
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/dist/esm/chess.js';
import { VAL, material } from './coach.js?v=48';
import { NEW_OPENINGS, MORE } from './openings-more.js?v=48';

// ---------- Openings ----------
// side = the side you learn to play. notes[i] explains move i.
export const OPENINGS = [
  { id: 'italian', name: 'Italian Game', side: 'w', level: 'Beginner', blurb: 'Quick development and an early bishop aimed at f7.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+', 'Nc3'],
    notes: ['Take the center and open lines for your queen and bishop.', 'Black claims the center too.', 'Develop a knight and attack the e5 pawn.', 'Black defends e5 while developing.', 'The bishop eyes f7, the weakest square near Black\'s king.', 'Black mirrors with an active bishop.', 'Prepare d4 to build a big center.', 'Black hits your e4 pawn.', 'Strike in the center now.', 'Black takes to open the position.', 'Recapture and keep two center pawns.', 'A check to slow you down.', 'Block with a knight, developing another piece.'] },
  { id: 'ruy', name: 'Ruy Lopez', side: 'w', level: 'Intermediate', blurb: 'A classic: pressure the knight that guards e5.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3', 'O-O'],
    notes: ['Take the center.', 'Black matches.', 'Develop and attack e5.', 'Black defends.', 'Pin pressure on the c6 knight, which guards e5.', 'Black asks the bishop what it wants.', 'Keep the bishop and the pressure.', 'Black develops and hits e4.', 'Castle: your king is safe and e4 is indirectly protected.', 'Black gets ready to castle.', 'The rook defends e4 and supports the center.', 'Black chases the bishop away.', 'The bishop now aims at f7 from b3.', 'Black supports e5.', 'Prepare d4 for a strong center.', 'Black castles too.'] },
  { id: 'scotch', name: 'Scotch Game', side: 'w', level: 'Beginner', blurb: 'Open the center early with d4.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Nf6', 'Nxc6', 'bxc6', 'e5'],
    notes: ['Take the center.', 'Black matches.', 'Develop and attack e5.', 'Black defends.', 'Open the center right away.', 'Black takes.', 'Win the pawn back with a centralized knight.', 'Black develops and hits e4.', 'Trade knights to damage Black\'s pawns.', 'Black recaptures toward the center.', 'Push and kick the f6 knight.'] },
  { id: 'qgd', name: "Queen's Gambit", side: 'w', level: 'Intermediate', blurb: 'Offer a pawn to win the center.',
    moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nf3', 'h6', 'Bh4'],
    notes: ['Take the center with the queen\'s pawn.', 'Black matches.', 'Offer a pawn to pull Black\'s d5 pawn away from the center.', 'Black declines and holds d5.', 'Develop and add pressure on d5.', 'Black develops.', 'Pin the knight that defends d5.', 'Black breaks the pin.', 'Open a path for your light-squared bishop.', 'Black castles.', 'Develop the last knight.', 'Black asks the bishop to decide.', 'Keep the pin.'] },
  { id: 'london', name: 'London System', side: 'w', level: 'Beginner', blurb: 'The same easy setup against almost anything.',
    moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'e6', 'Nf3', 'c5', 'c3', 'Nc6', 'Nbd2', 'Bd6', 'Bg3'],
    notes: ['Take the center.', 'Black matches.', 'Get the bishop out before e3 locks it in.', 'Black develops.', 'Support d4 and open the other bishop.', 'Black builds a solid center.', 'Develop the knight.', 'Black challenges d4.', 'Keep a rock-solid pawn chain.', 'Black adds pressure on d4.', 'Develop, keeping c3 and e4 under control.', 'Black offers a bishop trade.', 'Keep your good bishop: if Black trades, your pawns recapture toward the center.'] },
  { id: 'english', name: 'English Opening', side: 'w', level: 'Advanced', blurb: 'Control d5 from the side.',
    moves: ['c4', 'e5', 'Nc3', 'Nf6', 'g3', 'd5', 'cxd5', 'Nxd5', 'Bg2', 'Nb6', 'Nf3', 'Nc6'],
    notes: ['Control d5 from the flank.', 'Black takes the center.', 'More control of d5 and e4.', 'Black develops.', 'Prepare a powerful bishop on g2.', 'Black strikes in the center.', 'Trade a side pawn for a center pawn.', 'Black recaptures.', 'The bishop rakes the long diagonal.', 'Black steps out of the bishop\'s line.', 'Develop and get ready to castle.', 'Black develops too.'] },
  { id: 'sicilian', name: 'Sicilian Defense', side: 'b', level: 'Intermediate', blurb: 'Fight for the center from the side and play for a win.',
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
    notes: ['White takes the center.', 'Fight for d4 from the side. Unbalanced and sharp.', 'White develops.', 'Prepare ...Nf6 without allowing e5.', 'White opens the center.', 'Trade your side pawn for White\'s center pawn.', 'White recaptures.', 'Develop and hit e4.', 'White defends e4.', 'A useful waiting move: keeps knights and bishops off b5.'] },
  { id: 'french', name: 'French Defense', side: 'b', level: 'Intermediate', blurb: 'A solid pawn chain, then strike back.',
    moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e5', 'Nfd7', 'Bxe7', 'Qxe7'],
    notes: ['White takes the center.', 'Prepare ...d5 with support.', 'White builds a big center.', 'Challenge e4 right away.', 'White defends e4.', 'Develop and add pressure on e4.', 'White pins the knight.', 'Break the pin.', 'White gains space.', 'Move the knight and plan ...c5 to attack White\'s chain.', 'White trades bishops.', 'Recapture with the queen.'] },
  { id: 'caro', name: 'Caro-Kann Defense', side: 'b', level: 'Beginner', blurb: 'Solid and safe, with a good light-squared bishop.',
    moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5', 'Ng3', 'Bg6', 'h4', 'h6'],
    notes: ['White takes the center.', 'Prepare ...d5 with a pawn behind it.', 'White builds a center.', 'Challenge e4.', 'White defends.', 'Trade in the center.', 'White recaptures.', 'Get the light bishop out before ...e6 locks it in.', 'White chases the bishop.', 'Keep it on a safe diagonal.', 'White threatens h5 to trap the bishop.', 'Make room so the bishop can drop back to h7.'] },
  { id: 'scandi', name: 'Scandinavian Defense', side: 'b', level: 'Beginner', blurb: 'Hit e4 on move one. Simple and direct.',
    moves: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6', 'Nf3', 'c6'],
    notes: ['White takes the center.', 'Challenge e4 immediately.', 'White takes.', 'Take back with the queen.', 'White gains time by attacking the queen.', 'Step aside to a safe square that pins on e1.', 'White takes the center.', 'Develop.', 'White develops.', 'Give your queen an escape square and control d5.'] },
  { id: 'kid', name: "King's Indian Defense", side: 'b', level: 'Advanced', blurb: 'Let White build a center, then attack it.',
    moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5'],
    notes: ['White takes the center.', 'Develop and stop e4.', 'White grabs more space.', 'Prepare a powerful bishop on g7.', 'White develops.', 'The bishop looks down the long diagonal.', 'White builds a big center.', 'Control e5.', 'White develops.', 'King safe first.', 'White gets ready to castle.', 'Strike at the center.'] },
  { id: 'slav', name: 'Slav Defense', side: 'b', level: 'Intermediate', blurb: 'Hold d5 with a pawn and keep your bishop free.',
    moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4', 'a4', 'Bf5'],
    notes: ['White takes the center.', 'Match in the center.', 'White offers a pawn.', 'Support d5 with a pawn and keep the c8 bishop free.', 'White develops.', 'Develop.', 'White adds pressure on d5.', 'Grab the pawn now that White can\'t easily win it back with b4.', 'White stops ...b5.', 'Develop the bishop to its best square.'] },
  // ---- more openings for White ----
  { id: 'vienna', name: 'Vienna Game', side: 'w', level: 'Intermediate', blurb: 'A knight first, then an early f4 to attack the center.',
    moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'd5', 'fxe5', 'Nxe4', 'Nf3', 'Be7'],
    notes: ['Take the center.', 'Black matches.', 'Develop and keep f4 open for a pawn push.', 'Black develops and hits e4.', 'Strike at e5 and open the f-file for your rook.', 'Black hits back in the center, the best answer.', 'Take, gaining space.', 'The knight jumps to a strong central square.', 'Develop and guard e5.', 'Black gets ready to castle.'] },
  { id: 'kga', name: "King's Gambit", side: 'w', level: 'Advanced', blurb: 'Give a pawn on move two for fast development and attack.',
    moves: ['e4', 'e5', 'f4', 'exf4', 'Nf3', 'd5', 'exd5', 'Nf6', 'Bc4', 'Nxd5', 'O-O', 'Be7'],
    notes: ['Take the center.', 'Black matches.', 'Offer a pawn to pull Black\'s e-pawn away and open the f-file.', 'Black accepts.', 'Develop and stop ...Qh4+.', 'Black gives the pawn back right away to free the pieces.', 'Take.', 'Black develops and attacks d5.', 'Develop with pressure toward f7.', 'Black wins the pawn back.', 'Castle: the king is safe and the rook joins on the open f-file.', 'Black gets ready to castle too.'] },
  { id: 'catalan', name: 'Catalan Opening', side: 'w', level: 'Advanced', blurb: "A Queen's Gambit with a long-range bishop on g2.",
    moves: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'Be7', 'Nf3', 'O-O', 'O-O', 'dxc4', 'Qc2'],
    notes: ['Take the center.', 'Black develops and watches e4.', 'Grab more space.', 'Black opens a path for the dark bishop.', 'Prepare the bishop for the long diagonal.', 'Black claims the center.', 'The bishop aims straight at Black\'s queenside.', 'Black gets ready to castle.', 'Develop.', 'Black castles.', 'King safe first.', 'Black takes the c4 pawn.', 'Win the pawn back with the queen.'] },
  { id: 'reti', name: 'Réti Opening', side: 'w', level: 'Advanced', blurb: 'Flexible: control the center from a distance.',
    moves: ['Nf3', 'd5', 'c4', 'e6', 'g3', 'Nf6', 'Bg2', 'Be7', 'O-O', 'O-O', 'b3'],
    notes: ['Develop and keep your options open.', 'Black takes the center.', 'Attack d5 from the side.', 'Black supports d5.', 'Prepare a bishop on g2.', 'Black develops.', 'The bishop rakes the long diagonal.', 'Black gets ready to castle.', 'King safe first.', 'Black castles.', 'Prepare a second bishop on b2: both bishops aim at the center.'] },
  // ---- more openings for Black ----
  { id: 'qga', name: "Queen's Gambit Accepted", side: 'b', level: 'Intermediate', blurb: 'Take the pawn, then hit the center while White wins it back.',
    moves: ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6', 'e3', 'e6', 'Bxc4', 'c5', 'O-O', 'a6'],
    notes: ['White takes the center.', 'Match in the center.', 'White offers a pawn.', 'Take it. You won\'t keep it, but White spends time winning it back.', 'White develops.', 'Develop and control e4.', 'White prepares to take back on c4.', 'Open a path for your bishop.', 'White wins the pawn back.', 'Strike at d4 right away.', 'White castles.', 'Make room for ...b5 to chase the bishop.'] },
  { id: 'nimzo', name: 'Nimzo-Indian Defense', side: 'b', level: 'Advanced', blurb: 'Pin the c3 knight and fight for e4.',
    moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'Qc2', 'O-O', 'a3', 'Bxc3+', 'Qxc3', 'b6'],
    notes: ['White takes the center.', 'Develop and stop e4.', 'White grabs space.', 'Open the dark bishop.', 'White prepares e4.', 'Pin the knight so it can\'t support e4.', 'White plans to take back with the queen.', 'King safe first.', 'White asks the bishop to decide.', 'Give the bishop for the knight.', 'White keeps a good pawn structure.', 'Prepare ...Bb7 to fight for e4.'] },
  { id: 'grunfeld', name: 'Grünfeld Defense', side: 'b', level: 'Advanced', blurb: "Let White build a big center, then attack it with pieces.",
    moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'cxd5', 'Nxd5', 'e4', 'Nxc3', 'bxc3', 'Bg7'],
    notes: ['White takes the center.', 'Develop.', 'White grabs space.', 'Prepare a bishop on g7.', 'White develops.', 'Strike in the center right away.', 'White takes.', 'Take back with the knight.', 'White builds a big center and hits the knight.', 'Trade knights.', 'White takes back toward the center.', 'The bishop hits c3 and d4 from far away.'] },
  { id: 'petrov', name: 'Petrov Defense', side: 'b', level: 'Intermediate', blurb: 'Answer Nf3 by attacking e4: solid and safe.',
    moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nf3', 'Nxe4', 'd4', 'd5'],
    notes: ['White takes the center.', 'Match in the center.', 'White attacks e5.', 'Counterattack e4 instead of defending.', 'White takes the pawn.', 'Kick the knight first. Taking on e4 right away is a known trap.', 'The knight retreats.', 'Now win the pawn back.', 'White takes the center.', 'Support the strong knight on e4.'] },
  { id: 'pirc', name: 'Pirc Defense', side: 'b', level: 'Intermediate', blurb: 'Let White take the center, then hit back later.',
    moves: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'Nf3', 'Bg7', 'Be2', 'O-O'],
    notes: ['White takes the center.', 'A quiet move that controls e5.', 'White builds a big center.', 'Develop and hit e4.', 'White defends e4.', 'Prepare a bishop on g7.', 'White develops.', 'The bishop eyes the center from far away.', 'White gets ready to castle.', 'King safe first. Later, strike with ...c5 or ...e5.'] },
  { id: 'dutch', name: 'Dutch Defense', side: 'b', level: 'Intermediate', blurb: 'Grab e4 with the f-pawn and play for the kingside.',
    moves: ['d4', 'f5', 'g3', 'Nf6', 'Bg2', 'e6', 'Nf3', 'Be7', 'O-O', 'O-O'],
    notes: ['White takes the center.', 'Control e4 with a pawn.', 'White prepares a bishop on g2 aimed at your kingside.', 'Develop and add control of e4.', 'The bishop eyes e4 and the long diagonal.', 'Open your dark bishop and support f5.', 'White develops.', 'Get ready to castle.', 'White castles.', 'King safe first.'] },
];
// Standard opening codes (ECO), shown as a small tag.
const ECO = { italian: 'C54', ruy: 'C88', scotch: 'C45', qgd: 'D55', english: 'A29', sicilian: 'B90', french: 'C14', caro: 'B19', scandi: 'B01', kid: 'E92', slav: 'D17', vienna: 'C29', kga: 'C36', catalan: 'E05', qga: 'D27', nimzo: 'E32', grunfeld: 'D85', petrov: 'C42', pirc: 'B08' };
for (const o of OPENINGS) o.eco = ECO[o.id] || '';

// ---------- Situations ----------
export const SITUATIONS = [
  { id: 'cct', title: 'Before every move', when: 'Every single turn, before you touch a piece.', side: 'w',
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5', arrows: [['f3', 'g5', 'green'], ['g5', 'f7', 'red']],
    steps: [['Checks', 'Look at every check you can give, and every check your opponent could give.'], ['Captures', 'Look at every capture for both sides. Is anything free?'], ['Threats', 'What does your opponent want to do next? What can you threaten?'], ['Then decide', 'Only now pick your move. Ask one last time: "What can they take after this?"']] },
  { id: 'opening', title: 'The first ten moves', when: 'At the start of every game.', side: 'w',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', arrows: [['e2', 'e4', 'green'], ['g1', 'f3', 'green'], ['f1', 'c4', 'green']],
    steps: [['Take the center', 'Put a pawn on e4 or d4 (e5 or d5 as Black).'], ['Develop', 'Bring knights and bishops out, ideally each once.'], ['Castle early', 'Get your king safe, usually by move 10.'], ['Queen later', "Don't rush your queen out. It gets chased and you lose time."], ['Connect rooks', 'Once minor pieces are out and you castled, your rooks join the game.']] },
  { id: 'attacked', title: 'Your piece is attacked', when: 'An enemy piece can take one of yours.', side: 'w',
    fen: 'rnbqkbnr/pppp1ppp/8/8/4p3/2N2N2/PPPPPPPP/R1BQKB1R w KQkq - 0 3', arrows: [['e4', 'f3', 'red'], ['f3', 'd4', 'green']],
    steps: [['Move it', 'Find a safe square, ideally a better one.'], ['Defend it', 'Add a defender if the attacker is worth more than your piece.'], ['Trade it', 'Take something of equal value first.'], ['Counterattack', 'Threaten something bigger, like their queen or a mate.']] },
  { id: 'king', title: 'Your king is under attack', when: 'Checks are coming and pieces swarm your king.', side: 'w',
    fen: 'rnb1kbnr/pppp1ppp/8/4p3/4P2q/5P2/PPPP2PP/RNBQKBNR w KQkq - 1 3', arrows: [['h4', 'e1', 'red'], ['g2', 'g3', 'green']],
    steps: [['Answer the check', 'Move the king, block, or capture the checking piece. Pick the safest.'], ['Bring defenders', 'Pieces near your king are worth more than pieces far away.'], ['Trade attackers', 'Swap off their most dangerous attacker, often the queen.'], ["Don't push pawns", 'Pawn moves in front of your king create holes you can never repair.']] },
  { id: 'ahead', title: "You're ahead in material", when: 'You have more points than your opponent.', side: 'w',
    fen: '3r2k1/5ppp/8/8/8/8/5PPP/2RR2K1 w - - 0 1', arrows: [['d1', 'd8', 'green']],
    steps: [['Trade pieces', 'Every trade makes your extra material count more.'], ['Keep pawns', 'Trade pieces, not pawns. Pawns can become queens.'], ['Stay safe', 'No need for risks. Check their threats every move.'], ['Push to promote', 'In the endgame, march a passed pawn up the board.']] },
  { id: 'behind', title: "You're behind in material", when: 'You lost a piece or a few pawns.', side: 'w',
    fen: '2rr2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', arrows: [['d1', 'd8', 'red'], ['d1', 'e1', 'green']],
    steps: [['Avoid trades', 'Each trade makes their extra material stronger.'], ['Make threats', 'Keep them busy so they cannot use their extra piece.'], ['Go for the king', 'An attack can be worth more than material.'], ['Look for a draw', 'Stalemate tricks, perpetual check, or a blocked position can save the game.']] },
  { id: 'quiet', title: 'Nothing is happening', when: 'No captures, no threats, and you are not sure what to do.', side: 'w',
    fen: 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7', arrows: [['c1', 'g5', 'green'], ['c3', 'd5', 'green']],
    steps: [['Find your worst piece', 'Which piece does the least? Move it to a better square.'], ['Look for weak squares', 'Squares their pawns can no longer defend are great homes for knights.'], ['Make a small plan', 'Pick a target and point two or three pieces at it.'], ['Improve your king', 'In quiet positions a safer king helps later.']] },
  { id: 'endgame', title: 'The endgame', when: 'Queens are off and only a few pieces are left.', side: 'w',
    fen: '8/5pk1/8/3K4/8/8/5P2/8 w - - 0 1', arrows: [['d5', 'e5', 'green']],
    steps: [['Use your king', 'The king becomes a strong piece. Bring it to the middle.'], ['Passed pawns', 'A pawn with no enemy pawns in front of it must be pushed.'], ['Rooks behind pawns', 'Put rooks behind passed pawns, yours or theirs.'], ['Count moves', 'In pawn races, count how many moves each side needs to promote.']] },
  { id: 'passed', title: 'They have a passed pawn', when: 'An enemy pawn has a clear path to promote.', side: 'b',
    fen: '8/8/3k4/8/3P4/8/8/4K3 b - - 0 1', arrows: [['d6', 'd5', 'green']],
    steps: [['Blockade it', 'Put a piece right in front of it. Knights and kings are great blockers.'], ['Keep your king close', 'Your king can stop a pawn on its own.'], ['Attack from behind', 'A rook behind the pawn attacks it all the way up.']] },
  { id: 'finish', title: 'Finishing a won game', when: 'You are way ahead and want to checkmate.', side: 'w',
    fen: '7k/8/6K1/8/8/8/8/Q7 w - - 0 1', arrows: [['a1', 'a8', 'green']],
    steps: [['Look for checks', 'Checks force replies and often lead straight to mate.'], ['Push the king to the edge', 'Mates are easiest on the side or corner of the board.'], ['Avoid stalemate', 'Before each move, make sure their king will still have a legal move.'], ['Use your king', 'Kings help to box in the enemy king.']] },
];

// ---------- Drills ----------
const rnd = n => Math.floor(Math.random() * n);
const pickOne = a => a[rnd(a.length)];
function randomGame(plies, capBias = .5, onEach) {
  const c = new Chess();
  for (let i = 0; i < plies; i++) {
    const ms = c.moves({ verbose: true }); if (!ms.length) break;
    const caps = ms.filter(m => m.captured), checks = ms.filter(m => m.san.includes('+'));
    const m = caps.length && Math.random() < capBias ? pickOne(caps) : checks.length && Math.random() < .15 ? pickOne(checks) : pickOne(ms);
    c.move(m);
    if (c.isGameOver()) break;
    if (onEach && onEach(c, i)) return c;
  }
  return c;
}
const label = d => d === 0 ? 'Equal' : `${d > 0 ? 'White' : 'Black'} +${Math.abs(d)}`;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function countingDrill() {
  for (let t = 0; t < 300; t++) {
    const c = randomGame(14 + rnd(36), .65);
    if (c.isGameOver()) continue;
    const m = material(c.fen()), d = m.w - m.b;
    if (d === 0 && Math.random() < .75) continue;
    const opts = new Set([label(d)]);
    for (const x of shuffle([d + 1, d - 1, d + 2, d - 2, -d, 0, d + 3])) { if (opts.size >= 4) break; opts.add(label(x)); }
    return { fen: c.fen(), w: m.w, b: m.b, answer: label(d), options: shuffle([...opts]) };
  }
}
function winsCapture(c, m) {
  const c2 = new Chess(c.fen()); c2.move(m);
  const recapture = c2.moves({ verbose: true }).some(x => x.to === m.to);
  return !recapture ? VAL[m.captured] >= 1 : VAL[m.captured] - VAL[m.piece] >= 2;
}
export function freePieceDrill() {
  for (let t = 0; t < 400; t++) {
    const c = randomGame(10 + rnd(34), .3);
    if (c.isGameOver() || c.inCheck()) continue;
    const good = c.moves({ verbose: true }).filter(m => m.captured && VAL[m.captured] >= 3 && winsCapture(c, m));
    if (good.length && good.length <= 3) return { fen: c.fen(), answers: good.map(m => m.from + m.to), sans: good.map(m => m.san) };
  }
}
const MATES = [
  '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', 'k7/8/1K6/8/8/8/8/7R w - - 0 1', '7k/8/6K1/8/8/8/8/Q7 w - - 0 1',
  'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4', '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
  'r5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', '3qk3/3ppp2/8/8/8/8/8/3QK2R w K - 0 1',
];
export function mateDrill(budget = 900) {
  const t0 = performance.now();
  while (performance.now() - t0 < budget) {
    let found = null;
    randomGame(30 + rnd(70), .45, (c, i) => {
      if (i < 12) return false;
      const mates = c.moves({ verbose: true }).filter(m => m.san.includes('#'));
      if (mates.length && mates.length <= 2) { found = { fen: c.fen(), answers: mates.map(m => m.from + m.to), sans: mates.map(m => m.san) }; return true; }
      return false;
    });
    if (found) return found;
  }
  for (const fen of shuffle([...MATES])) {
    try { const c = new Chess(fen), mates = c.moves({ verbose: true }).filter(m => m.san.includes('#')); if (mates.length) return { fen, answers: mates.map(m => m.from + m.to), sans: mates.map(m => m.san) }; } catch {}
  }
}
export function checksDrill() {
  for (let t = 0; t < 300; t++) {
    const c = randomGame(12 + rnd(36), .4);
    if (c.isGameOver() || c.inCheck()) continue;
    const checks = c.moves({ verbose: true }).filter(m => m.san.includes('+') || m.san.includes('#'));
    if (!checks.length && Math.random() < .7) continue;
    const n = checks.length, opts = new Set([n]);
    for (const x of shuffle([n + 1, n - 1, n + 2, n + 3, 0, 1, 2])) { if (opts.size >= 4) break; if (x >= 0) opts.add(x); }
    return { fen: c.fen(), answer: String(n), options: shuffle([...opts]).map(String), checks: checks.map(m => ({ from: m.from, to: m.to, san: m.san })) };
  }
}

// ---------- More openings, variations, plans and the bots' opening book ----------
for (const o of NEW_OPENINGS) OPENINGS.push(o);
for (const o of OPENINGS) Object.assign(o, MORE[o.id] || {});
// Check every line once: an illegal move drops that line (or the whole opening), so a typo can never break a lesson.
const legalLine = sans => { try { const c = new Chess(); for (const s of sans) c.move(s); return true; } catch { return false; } };
for (let i = OPENINGS.length - 1; i >= 0; i--) {
  const o = OPENINGS[i];
  if (!legalLine(o.moves)) { console.warn('Opening dropped:', o.id); OPENINGS.splice(i, 1); continue; }
  o.vars = (o.vars || []).filter(v => { const ok = v.at <= o.moves.length && legalLine([...o.moves.slice(0, v.at), ...v.moves]); if (!ok) console.warn('Line dropped:', o.id, v.name); return ok; });
  o.vars.forEach(v => { v.full = [...o.moves.slice(0, v.at), ...v.moves]; v.fullNotes = [...o.notes.slice(0, v.at), ...v.notes]; });
}
// Every known line, main lines and variations. Bots pick from these at random while the game is still "in book".
export const BOOK_LINES = OPENINGS.flatMap(o => [o.moves, ...o.vars.map(v => v.full)]);
// The curated opening (and variation) a game is following: the line that matches the most moves from the start.
// When several openings share those moves (1.e4 e5 starts a dozen of them), the opening's real name (from the
// opening list) decides; if it still isn't clear, there is no match yet.
export function matchOpening(sans, fullName = '', side = null) {
  const all = [];
  for (const o of OPENINGS) for (const [line, v] of [[o.moves, null], ...o.vars.map(x => [x.full, x])]) {
    let k = 0; while (k < sans.length && k < line.length && line[k] === sans[k]) k++;
    if (k >= Math.min(sans.length, 4) && k >= 2 && !(v && k <= v.at)) all.push({ o, v, k, out: k < sans.length });
  }
  if (!all.length) return null;
  const top = Math.max(...all.map(x => x.k)), best = all.filter(x => x.k === top);
  const words = s => [...new Set(s.toLowerCase().replace(/[^a-z\- ]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !['game', 'opening', 'attack', 'variation', 'system', 'king', 'queen', 'pawn'].includes(w)))];
  const fn = fullName.toLowerCase(), score = x => { const w = words(x.o.name + ' ' + (x.v?.name || '')); return w.length ? w.filter(t => fn.includes(t)).length / w.length : 0; };
  const sm = x => x.o.side === side ? 1 : 0;
  best.sort((a, b) => score(b) - score(a) || sm(b) - sm(a) || (a.v ? 1 : 0) - (b.v ? 1 : 0));
  const rival = best.find(x => x.o.id !== best[0].o.id);
  if (rival && (!fn || score(best[0]) === 0 || (score(best[0]) === score(rival) && sm(best[0]) === sm(rival)))) return null;
  return best[0];
}
