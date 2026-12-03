// Endgame practice: positions you play against the strongest bot until you can do it every time.
// goal: 'mate' (checkmate it), 'promote' (make a queen), 'draw' (hold the draw).
// Arrows: green = the idea.

export const ENDGAMES = [
  { id: 'queen', title: 'Queen checkmate', level: 'Beginner', goal: 'mate', user: 'w',
    fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', arrows: [['d1', 'd4', 'green']],
    when: 'King and queen against a lone king. You must be able to win this every time.',
    steps: [
      ['Make a box', 'Put your queen a knight\'s jump away from their king. It cuts the king into a smaller and smaller box.'],
      ['Shrink it', 'Each time the king steps back, follow it with the queen, still a knight\'s jump away.'],
      ['Bring your king', 'Once their king is stuck on the edge, stop moving the queen and walk your king over.'],
      ['Mate on the edge', 'With your king close, give check on the edge row. The king has nowhere to go.'],
      ['Watch for stalemate', 'If their king has no moves and is not in check, it\'s a draw. Always leave it one square until you mate.'],
    ] },
  { id: 'tworooks', title: 'Two-rook ladder', level: 'Beginner', goal: 'mate', user: 'w',
    fen: '8/8/8/3k4/8/8/8/R3K2R w - - 0 1', arrows: [['h1', 'h4', 'green'], ['a1', 'a5', 'green']],
    when: 'Two rooks against a lone king. No help from your own king needed.',
    steps: [
      ['One rook cuts off', 'Put one rook on a row (or column) to stop the king from crossing it.'],
      ['The other checks', 'Use the second rook to check on the next row, pushing the king back.'],
      ['Climb the ladder', 'Keep taking turns: cut off, check, cut off, check. The king is pushed one row at a time.'],
      ['Stay far away', 'If the king gets close to a rook, move that rook to the far side of the board, then continue.'],
      ['Mate on the edge', 'When the king is on the edge, the checking rook delivers mate while the other guards the next row.'],
    ] },
  { id: 'rook', title: 'Rook checkmate', level: 'Intermediate', goal: 'mate', user: 'w',
    fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', arrows: [['a1', 'a4', 'green']],
    when: 'King and rook against a lone king. Harder: your king has to help.',
    steps: [
      ['Cut it off', 'Put your rook on a row or column so their king is stuck on one side of it.'],
      ['King up', 'Walk your king toward theirs. The rook alone can\'t do it.'],
      ['Use the opposition', 'When the kings face each other with one square between, check with the rook. The king must step back.'],
      ['Waiting moves', 'If the kings don\'t line up, make a quiet rook move along its line to pass the turn.'],
      ['Mate on the edge', 'Once their king is on the edge and facing your king, the rook checks along the edge: checkmate.'],
    ] },
  { id: 'square', title: 'Rule of the square', level: 'Beginner', goal: 'promote', user: 'w',
    fen: '8/8/8/8/5P2/k7/8/7K w - - 0 1', arrows: [['f4', 'f8', 'green']],
    when: 'A pawn race. Can their king catch your pawn? Count the square instead of guessing.',
    steps: [
      ['Draw the square', 'Imagine a square from your pawn to the last row, as wide as it is tall.'],
      ['Is the king inside?', 'If the enemy king can step inside that square on its move, it catches the pawn. If not, the pawn queens.'],
      ['Here it can\'t', 'Their king is too far away, so just push the pawn every move. Don\'t waste time with your king.'],
    ] },
  { id: 'kp', title: 'King and pawn: take the opposition', level: 'Intermediate', goal: 'promote', user: 'w',
    fen: '8/8/4k3/8/8/4K3/4P3/8 w - - 0 1', arrows: [['e3', 'e4', 'green']],
    when: 'King and pawn against king. Whether it wins depends on where the kings stand.',
    steps: [
      ['King first', 'Walk your king in front of your pawn. The pawn follows later.'],
      ['Take the opposition', 'Put your king facing theirs with one square between, when it\'s their turn to move. Their king has to step aside.'],
      ['Go around', 'When their king steps aside, step forward and to the other side, toward the promotion square.'],
      ['Reach the sixth', 'With your king on the sixth row in front of the pawn, the win is guaranteed. Then push.'],
      ['Don\'t rush the pawn', 'Pushing the pawn too early lets their king stand in front of it. That\'s a draw.'],
    ] },
  { id: 'hold', title: 'Hold the draw', level: 'Intermediate', goal: 'draw', user: 'b',
    fen: '8/8/8/4k3/8/4K3/4P3/8 w - - 0 1', arrows: [['e5', 'e4', 'green']],
    when: 'You have only your king against king and pawn. With the right moves it\'s a draw.',
    steps: [
      ['Stand in front', 'Keep your king directly in front of the pawn, as close as you can.'],
      ['Back up straight', 'When you have to retreat, step straight back, not to the side.'],
      ['Take the opposition', 'When their king comes up, face it with one square between on your move\'s answer. Then it can\'t get past.'],
      ['Last rows', 'Near your back row, keep the opposition. If the pawn ends up blocking, it\'s stalemate or a draw.'],
      ['Goal', 'Reach a draw: stalemate, repetition, or winning the pawn.'],
    ] },
];
