// Famous old games for Guess the move. The moves of a game are historical facts; the notes are Kairos's own words.
// side = the winner, whose moves you guess. notes are keyed by move number + w/b (e.g. '10w' = White's 10th move).
const g = s => s.trim().split(/\s+/).filter(t => !/^\d+\.$/.test(t)).map(t => t.replace(/^\d+\./, ''));

export const CLASSICS = [
  { id: 'opera', title: 'The Opera Game', white: 'Paul Morphy', black: 'Duke Karl and Count Isouard', where: 'Paris', year: 1858, side: 'w', result: 'White wins by checkmate',
    blurb: 'Played in a box at the opera. Quick development and a stunning finish.',
    sans: g('1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8#'),
    notes: { '7w': 'Two threats at once: the pawn on b7 and the f7 square.', '10w': 'A knight sacrifice to tear open the lines toward the black king.', '12w': 'Castling brings the rook straight to the open d-file.', '13w': 'Giving up a rook to keep the pin and the attack.', '16w': 'A queen sacrifice that drags the knight away from d8.', '17w': 'Checkmate with just a rook and a bishop.' } },
  { id: 'immortal', title: 'The Immortal Game', white: 'Adolf Anderssen', black: 'Lionel Kieseritzky', where: 'London', year: 1851, side: 'w', result: 'White wins by checkmate',
    blurb: 'White gives away a bishop, both rooks and the queen, and still mates.',
    sans: g('1.e4 e5 2.f4 exf4 3.Bc4 Qh4+ 4.Kf1 b5 5.Bxb5 Nf6 6.Nf3 Qh6 7.d3 Nh5 8.Nh4 Qg5 9.Nf5 c6 10.g4 Nf6 11.Rg1 cxb5 12.h4 Qg6 13.h5 Qg5 14.Qf3 Ng8 15.Bxf4 Qf6 16.Nc3 Bc5 17.Nd5 Qxb2 18.Bd6 Bxg1 19.e5 Qxa1+ 20.Ke2 Na6 21.Nxg7+ Kd8 22.Qf6+ Nxf6 23.Be7#'),
    notes: { '2w': 'The King\'s Gambit: a pawn for quick development and an open f-file.', '11w': 'White ignores the bishop and keeps chasing the queen.', '18w': 'Both rooks are left hanging. Active pieces matter more than material here.', '22w': 'The final queen sacrifice.', '23w': 'Mate by two knights and a bishop against a full army.' } },
  { id: 'evergreen', title: 'The Evergreen Game', white: 'Adolf Anderssen', black: 'Jean Dufresne', where: 'Berlin', year: 1852, side: 'w', result: 'White wins by checkmate',
    blurb: 'A pawn sacrifice in the opening turns into a brilliant mating attack.',
    sans: g('1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O d3 8.Qb3 Qf6 9.e5 Qg6 10.Re1 Nge7 11.Ba3 b5 12.Qxb5 Rb8 13.Qa4 Bb6 14.Nbd2 Bb7 15.Ne4 Qf5 16.Bxd3 Qh5 17.Nf6+ gxf6 18.exf6 Rg8 19.Rad1 Qxf3 20.Rxe7+ Nxe7 21.Qxd7+ Kxd7 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7#'),
    notes: { '4w': 'The Evans Gambit: a pawn for a fast attack in the center.', '17w': 'A knight sacrifice to open the g-file and the e-file.', '19w': 'A quiet move that lets Black take a piece with check threats in the air. It sets up the finish.', '21w': 'Queen sacrifice: the king has to take.', '24w': 'The bishops and rook finish it together.' } },
  { id: 'century', title: 'The Game of the Century', white: 'Donald Byrne', black: 'Bobby Fischer', where: 'New York', year: 1956, side: 'b', result: 'Black wins by checkmate',
    blurb: 'Thirteen-year-old Fischer gives up his queen for a crushing attack.',
    sans: g('1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O 5.Bf4 d5 6.Qb3 dxc4 7.Qxc4 c6 8.e4 Nbd7 9.Rd1 Nb6 10.Qc5 Bg4 11.Bg5 Na4 12.Qa3 Nxc3 13.bxc3 Nxe4 14.Bxe7 Qb6 15.Bc4 Nxc3 16.Bc5 Rfe8+ 17.Kf1 Be6 18.Bxb6 Bxc4+ 19.Kg1 Ne2+ 20.Kf1 Nxd4+ 21.Kg1 Ne2+ 22.Kf1 Nc3+ 23.Kg1 axb6 24.Qb4 Ra4 25.Qxb6 Nxd1 26.h3 Rxa2 27.Kh2 Nxf2 28.Re1 Rxe1 29.Qd8+ Bf8 30.Nxe1 Bd5 31.Nf3 Ne4 32.Qb8 b5 33.h4 h5 34.Ne5 Kg7 35.Kg1 Bc5+ 36.Kf1 Ng3+ 37.Ke1 Bb4+ 38.Kd1 Bb3+ 39.Kc1 Ne2+ 40.Kb1 Nc3+ 41.Kc1 Rc2#'),
    notes: { '11b': 'A surprising knight jump that starts the fireworks.', '17b': 'Fischer leaves his queen to be taken and goes after the white king instead.', '23b': 'For the queen, Black now has a rook, two bishops and a knight working together.', '41b': 'Mate with the small pieces hunting the king.' } },
  { id: 'reti', title: 'A queen sacrifice in 11 moves', white: 'Richard Réti', black: 'Savielly Tartakower', where: 'Vienna', year: 1910, side: 'w', result: 'White wins by checkmate',
    blurb: 'Black grabs too greedily, and White mates with a queen sacrifice.',
    sans: g('1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Qd3 e5 6.dxe5 Qa5+ 7.Bd2 Qxe5 8.O-O-O Nxe4 9.Qd8+ Kxd8 10.Bg5+ Kc7 11.Bd8#'),
    notes: { '8w': 'White gives up the knight on e4 and lines the rook up on the d-file.', '9w': 'Queen sacrifice: the king has to take.', '10w': 'Double check: the bishop and the rook both give check, so the king must move.', '11w': 'Mate with a bishop and a rook.' } },
  { id: 'kingwalk', title: 'The king hunt', white: 'Edward Lasker', black: 'George Thomas', where: 'London', year: 1912, side: 'w', result: 'White wins by checkmate',
    blurb: 'A queen sacrifice chases the black king all the way across the board.',
    sans: g('1.d4 e6 2.Nf3 f5 3.Nc3 Nf6 4.Bg5 Be7 5.Bxf6 Bxf6 6.e4 fxe4 7.Nxe4 b6 8.Ne5 O-O 9.Bd3 Bb7 10.Qh5 Qe7 11.Qxh7+ Kxh7 12.Nxf6+ Kh6 13.Neg4+ Kg5 14.h4+ Kf4 15.g3+ Kf3 16.Be2+ Kg2 17.Rh2+ Kg1 18.Kd2#'),
    notes: { '11w': 'Queen sacrifice: the king is dragged out into the open.', '14w': 'Every check pushes the king one step closer to White\'s side of the board.', '18w': 'A quiet king move uncovers the rook on a1. Checkmate.' } },
];
