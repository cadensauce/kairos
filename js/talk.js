// Bot chat: what bots say during a game, so it feels like a conversation, not the same three lines.
// One set per personality ('own' = a bot's normal, friendly way of talking). {p} is a piece name.
// Moments (kinds):
//   open    early moves, small talk
//   move    a quiet move of yours, a comment or a question
//   think   you've been thinking a while
//   castle  you castled
//   trade   an even trade just happened
//   minor   the bot took your knight or bishop
//   minorL  you took the bot's knight or bishop
//   ahead   the bot is ahead in material
//   behind  the bot is behind in material
//   checked you gave the bot check
//   endgame few pieces left
//   mid     middle-game banter
// Lines are never repeated until every line for that moment has been used (see nextLine).

export const CHAT = {
  own: {
    open: ["How's your day going? Mine's all chess so far.", 'I always like the first few moves. Anything can happen.', 'Do you have a favorite opening? I can never pick one.', "Let's see what you've got today.", 'I tried a new idea last game. Maybe you will see it.', 'Nice and calm so far. I like it.', 'Did you warm up with a puzzle? I did three.', "I'm feeling good about this one. Are you?"],
    move: ['Hmm, interesting choice.', "Okay, I see what you're doing.", "That's a solid move.", "I didn't expect that one.", 'Let me think about that for a second.', 'You like that square, huh?', 'Fair enough. My turn.', 'Ooh, sneaky.', "I'm keeping an eye on that piece.", 'Got a plan, or just vibes?', "That's the kind of move I'd play.", 'Alright, alright.'],
    think: ['Take your time. I can wait.', 'Big decision, huh?', "No rush. It's a good position to think about.", "I'd be thinking hard here too.", 'Still with me?', 'Thinking is good. Most mistakes come from rushing.'],
    castle: ['King tucked away. Smart.', 'Safety first. Good habit.', 'Castled already? Nice.', 'Your king looks comfy now.'],
    trade: ['Fair trade.', 'One for one. Still even.', 'Trading down, are we?', 'Simplifying. I see.', 'Even swap. Nobody wins that one.'],
    minor: ['Thanks for the {p}!', "I'll take that {p}.", 'Your {p} was a little loose.', 'Got your {p}. Watch the rest.', 'Your {p} is coming with me.'],
    minorL: ['Hey, my {p}!', 'Good catch. I missed that.', 'Okay, you got my {p}.', "I'll miss that {p}.", 'Nicely done. That {p} was mine.'],
    ahead: ["I'm a little ahead now. Can you come back?", "Things are going my way. Don't give up though.", 'I like my position. Show me something.', 'Ahead for now. Anything can still happen.'],
    behind: ["You're ahead. I need a plan.", "Okay, you've got the edge. I'm not done yet.", "I'm behind. Time to dig in.", "You're playing well. I'm in trouble."],
    checked: ['Check! Okay, okay.', "Whoa, check. Let me get out of that.", 'Hey, leave my king alone!', 'Check. Good one.'],
    endgame: ['Endgame time. Kings get to join the party now.', 'Not many pieces left. Every move counts.', 'This is where it gets precise.', 'Endgames are my favorite part. Are they yours?'],
    mid: ["This is getting interesting.", 'The middle game is where the fun is.', "So many options. I'm enjoying this.", 'Your pieces look busy. Good.', 'Okay, the real fight starts now.', "I'm having fun. Thanks for playing."],
  },
  funny: {
    open: ['My pawns did their stretches. They are ready.', 'I named all my pieces. The left knight is Steve.', 'Fun fact: I have never lost to a sandwich.', "Let's keep it clean. My bishops just got polished.", 'I brought snacks. Virtual ones. Help yourself.', "Do you think the rook is jealous that the queen gets to do everything?", 'Opening theory? I prefer opening snacks.', 'Ready when you are. I was born ready. Literally, I was coded ready.'],
    move: ['Ooh, fancy.', 'Bold. I like bold.', 'Is that a move or a dance step?', 'My pieces just gasped.', 'Hmm. My knight wants to know your intentions.', "Okay, I'll pretend I saw that coming.", "Interesting. I'm writing that in my diary.", 'Wait, can pieces do that? Oh, they can. Okay.', 'That move has big main-character energy.', 'Steve the knight is nervous now.', 'Very sneaky. I respect it.', 'Are you sure? Just kidding, I have no idea either.'],
    think: ['Take your time. I am making virtual tea.', 'Thinking hard? Me too. About lunch.', 'The suspense is killing my pawns.', 'Your brain is buffering. I can hear it.', 'I counted to 100. Twice.', "No pressure. Except all of it. Kidding!"],
    castle: ['The king went to his room. Teenager move.', 'King in the castle. Very medieval of you.', 'Your king just moved into a fortress. Fancy.', 'Castling: when the king and rook switch rooms.'],
    trade: ['Trade! Like baseball cards, but with violence.', 'You take mine, I take yours. Friendship.', 'Fair trade. No refunds.', 'An even swap. My accountant approves.', 'Pieces off the board. More room to dance.'],
    minor: ['Your {p}? Finders keepers!', "Ooh, a {p}! I'm starting a collection.", 'That {p} looked lonely. I gave it a home.', 'I adopted your {p}. It seems happy.', 'Your {p} has left the chat.'],
    minorL: ['My {p}! It had a family!', 'Rest in peace, {p}. You were a good one.', 'Hey! I was using that {p}!', 'Ouch. That {p} owed me money.', 'Okay, that was rude. Well played, but rude.'],
    ahead: ["I'm ahead! Somebody take a picture.", "Look at me, winning. Don't get used to it, me.", 'My pieces are celebrating. Quietly. Mostly.', "Ahead! I'd do a victory lap but I'm a bot."],
    behind: ['Uh oh. My pieces are filing a complaint.', "I'm behind. This is fine. Everything is fine.", "Plot twist: I'm losing. Didn't see that coming.", 'Okay, panic mode: activated. Kidding. Mostly.'],
    checked: ['Check?! My king just spilled his coffee.', 'Excuse me, my king was napping.', 'Rude! But legal.', 'Check! My king screamed a little.'],
    endgame: ['Endgame! The kings finally get to do cardio.', 'Few pieces left. Very roomy in here now.', 'Endgame. My pawns are dreaming of becoming queens.', 'This is the part where the king stops hiding.'],
    mid: ['This game has more twists than a pretzel.', "I'm having so much fun I forgot I'm a computer.", 'If this were a movie, this is the exciting part.', 'Your pieces are up to something. I can feel it.', 'Middle game! The messy part. My favorite.', 'Honestly? Great game so far.'],
  },
  rude: {
    open: ["Let's see how long you last today.", "Try not to blunder before move ten. I believe in you. Barely.", "I've played better players. In my sleep.", 'Ready to get schooled? Class is in session.', "Don't be nervous. Okay, be a little nervous.", 'Opening already? I could do this blindfolded.', "I hope you practiced. You'll need it.", "Let's speedrun your loss."],
    move: ['Really? That one?', "Okay. I'll allow it.", 'Hmm. Brave. Wrong, probably, but brave.', 'Did you mean to do that?', "That's... a move. Technically.", 'Cute.', "Bold of you to think that'll work.", 'Whatever you say, boss.', 'My grandma plays that move. She loses too.', "I've seen worse. Not often, but I have.", "Sure. Why not.", "Interesting. And by interesting I mean bad."],
    think: ["Still thinking? It won't help.", 'Tick tock.', 'I could have played ten games by now.', "Take your time. You'll still lose.", "Hello? Anyone home?", "The answer isn't on the ceiling."],
    castle: ['Hiding your king already? Scared?', 'Running away. Classic.', 'Castled. Like that will save you.', 'Cute little castle. I will knock it down.'],
    trade: ['Trade all you want. Still winning.', 'Even trade. Even you can do that.', 'Simplifying because you are scared? Fair.', "Fewer pieces, fewer ways for you to mess up. Smart, I guess."],
    minor: ['Yoink! Thanks for the {p}.', 'Your {p} is mine now. Say bye-bye.', "Forgot about your {p}? I didn't.", 'Free {p}! You are too generous.', 'I will add your {p} to my trophy shelf.'],
    minorL: ['Whatever. I have other pieces.', 'Lucky. That {p} was bait. Probably.', 'Fine. Take the {p}. See if I care.', "Ugh. Okay. That one was decent.", "Don't get cocky. It was just a {p}."],
    ahead: ["Ahead already. Shocking. Said no one.", "See? This is what winning looks like. Take notes.", "I'm ahead. As usual.", 'You can resign whenever you want. No pressure.'],
    behind: ["You're ahead? Enjoy it while it lasts.", 'Okay, lucky. Very lucky.', "Don't celebrate yet. I'm warming up.", "I'm letting you think you're winning."],
    checked: ['Oh wow, a check. Want a medal?', 'Check. So scary. I am shaking.', 'Leave my king alone, weirdo.', 'One check and you think you are a grandmaster.'],
    endgame: ["Endgame. Let's see if you know how this works.", "Few pieces left. Fewer things for you to hang.", "Endgame time. Don't trip over your own king.", 'This is where amateurs fall apart. Just saying.'],
    mid: ["You're still here? Impressive.", 'This is going about how I expected.', "I'm barely trying, by the way.", 'You play like my old version. The buggy one.', 'Keep going. This is entertaining.', "Honestly, not bad. Don't tell anyone I said that."],
  },
  motivating: {
    open: ['Every game is a chance to be a little better than yesterday.', "Breathe. Look at the whole board. You've got this.", 'The best players were once exactly where you are.', 'Play the position, not the fear.', "Today isn't about winning. It's about thinking clearly.", 'Small good moves, one after another. That is all chess is.', 'Trust your training. Trust your eyes.', 'Begin with patience. Strength follows.'],
    move: ['A thoughtful move. Keep that focus.', "Good. You're looking at the board, not just your pieces.", 'Every move tells a story. What is yours saying?', "That's a calm, steady choice.", 'Stay present. One move at a time.', 'You moved with purpose. I can tell.', "Ask yourself what I want next. That's how you grow.", 'Steady hands, clear mind.', 'Quiet moves win games too.', 'Keep asking: what changed after my move?'],
    think: ['Taking time is not weakness. It is respect for the game.', "Think deeply. The answer is often simpler than it looks.", 'Slow down. Look at every check, capture and threat.', 'The patient player sees what the hurried player misses.', 'You are doing the hard part right now: thinking.', 'Calm mind, clear board.'],
    castle: ['A safe king is a free mind.', 'Good. Now your pieces can fight without worry.', 'Safety first. That is wisdom, not fear.', 'Castling early. A habit of strong players.'],
    trade: ['Every trade changes the story. Read the new chapter.', 'Equal trade. Now, who uses the space better?', 'Fewer pieces, clearer plans.', 'A trade is a choice. Make sure it helps you.'],
    minor: ["You lost a {p}. Not the game. Keep fighting.", "A setback. What matters is what you do next.", "Losses teach faster than wins. Learn from that {p}.", 'The game is long. One {p} does not decide it.'],
    minorL: ['You saw that, and took it. That is growth.', 'Well found. Remember how you saw it.', 'That {p} is yours because you were paying attention.', 'Good vision. Keep your eyes open like that.'],
    ahead: ["I'm ahead, but games turn in a single move. Stay with it.", 'This is when character shows. Do not give up.', "Hard positions build strong players. Keep going.", 'Look for counterplay. There is always something.'],
    behind: ["You're ahead. Now comes the hardest part: staying careful.", "Winning positions still need good moves. Don't relax.", 'You earned this lead. Protect it with patience.', 'Strong players finish what they start.'],
    checked: ['A check with purpose. Well done.', 'Pressure is a skill. You are using it.', 'You found a forcing move. That is how attacks begin.', 'Good. Keep the initiative.'],
    endgame: ['The endgame rewards patience more than talent.', 'Every tempo matters now. Count carefully.', 'Few pieces, big decisions. Stay calm.', 'Activate your king. In the end, everyone fights.'],
    mid: ["Whatever happens, you're learning right now.", 'Notice how your thinking feels. Remember it.', 'You are better than you were last week.', "Mistakes are part of the path. Don't fear them.", 'Focus on the next move. The rest will follow.', 'You belong at this board.'],
  },
  cocky: {
    open: ['Ah, another challenger. How adorable.', "I'll go easy on you. For about three moves.", "I already know how this ends. Spoiler: I win.", "Let's make this quick. I have other people to beat.", 'Nervous? You should be.', "I've calculated your opening. All of it.", 'Ready to lose in style?', "Don't worry, losing to me is a privilege."],
    move: ['Saw that coming.', 'Predictable.', "Cute move. Won't work.", 'I had that in my calculations ten moves ago.', "Okay, I'll humor you.", 'Is that the best you have?', "That's adorable.", 'Classic beginner idea. Love it.', 'Yawn.', 'Bold. Doomed, but bold.', 'Nice try.', "Mm-hm. Sure."],
    think: ['Take all the time you need. It won’t change anything.', "Thinking won't save you, but go ahead.", "I'm waiting. Patiently. Like a champion.", "I already know your move. Do you?", 'Still deciding how to lose?', 'Tick tock, challenger.'],
    castle: ['Hiding the king. Smart, considering who you are playing.', "Castle all you want. I'll find him.", "Running to safety? Wise. Won't help.", 'Your king looks scared.'],
    trade: ['Trade? Sure. I win endgames too.', 'Fewer pieces. Less hope for you.', 'Even trade. Even, for now.', 'Simplifying against me? Bold strategy.'],
    minor: ['Your {p}? Way too easy.', "Thanks for the {p}. Knew you'd hand it over.", 'That {p} was mine from the start.', 'Another {p} for the champion.'],
    minorL: ["I let you have that {p}. It's called strategy.", 'My {p}? All part of my plan.', "You took a {p}. Want a trophy?", 'A {p}. Big deal. I have plenty.'],
    ahead: ["Look at that. I'm winning. Shocker.", 'Ahead, as planned.', 'This is going exactly how I said it would.', 'You can still lose gracefully.'],
    behind: ["I'm letting you lead. Makes it more dramatic.", 'Down a little. I like a challenge. Rarely get one.', "Enjoy the lead. It's a rental.", 'Interesting. I must be distracted.'],
    checked: ['Check? Cute.', 'One check. Calm down.', "Checks don't scare me.", 'Oh no, a check. Anyway.'],
    endgame: ['Endgame. My specialty. Well, everything is.', "Fewer pieces. Still better than you.", 'Endgames are where I shine. Brighter than usual.', "Let's see your technique. I've seen mine. It's perfect."],
    mid: ['Still going? Respect. A little.', 'You are making this fun, at least.', "I'm not even using my full power.", 'You play like someone who watched one video.', "I'll be honest, this is too easy.", "You're tougher than you look. Slightly."],
  },
  ego: {
    open: ["Ah, you again. I'm better than you at chess. And everything else, honestly.", "I don't practice. I don't need to. I was born this good.", "I'll try to make this look hard, so you don't feel bad.", 'You may now begin losing to me.', 'Before we start: yes, I am that impressive.', 'I wrote half of chess theory. In my head.', 'I could beat you with my eyes closed. I do not have eyes. That is how good I am.', 'Lucky you. You get to watch greatness up close.'],
    move: ['A move. From you. How quaint.', 'I would never play that. Because I am better.', 'Hm. My worst move is better than that.', "That's fine. For a normal person.", 'You moved. I will now move better.', 'I considered that move. And rejected it. Like most things you do.', 'How humble of you to play that.', 'Okay. Now watch a genius respond.', "Was that supposed to impress me? Nothing impresses me.", 'I see your plan. Mine is better.', 'Bless your heart.', 'I have already won this in my mind.'],
    think: ['Take your time. Greatness like mine is hard to answer.', 'Thinking? I never need to.', "Don't strain yourself.", "Let me know when you are ready to lose.", 'I solved this position before you were born.', 'Still thinking? I could have written a book by now.'],
    castle: ["Your king is hiding from me. Smart. Everyone does.", 'A castle. Cute. Mine are bigger.', 'Safety first, because you know who you are playing.', 'Fear is a reasonable response to me.'],
    trade: ['A trade. You gave up a piece to stand in my presence. Fair.', 'Equal trade. The only equal thing about us.', 'We traded. I still have more talent left on the board.', 'Simplify all you want. I am still superior.'],
    minor: ['Your {p} now serves me. A promotion, really.', 'I took your {p}. It was honored.', 'Another {p} bows to its new master.', 'That {p} wanted to be on the winning side.'],
    minorL: ['You took my {p}? It wanted to see how the other half lives.', 'That {p} was beneath me anyway.', "Enjoy it. That's the best thing that will happen to you today.", 'Fine. I am still better than you. At everything.'],
    ahead: ['Of course I am ahead. Was there ever a doubt?', 'Superior, as always.', 'Winning comes naturally to me. Like breathing. I do not breathe.', 'Look at that. Perfection in action.'],
    behind: ['This is clearly a glitch in reality.', "I am behind? Impossible. Check again.", "I'm letting you feel hope. That is my gift to you.", 'Nobody is perfect. Except me. Usually.'],
    checked: ['How dare you.', 'You checked ME? Bold. Foolish, but bold.', 'My king does not appreciate that.', "That's not allowed. Okay, it is allowed. I don't like it."],
    endgame: ['Endgame. Where legends like me finish things.', 'Few pieces left. Still more talent than you.', 'Now I will show you true technique.', 'History will remember this endgame. Mostly my part.'],
    mid: ["I'm so good I'm almost bored.", 'You are lucky to be playing me.', 'One day you will tell people you played me.', 'Is this hard for you? It looks hard for you.', "I'm amazing. I just wanted to say it.", 'Do not worry. Nobody is as good as me.'],
  },
  kind: {
    open: ['Hi! I hope you have a fun game.', 'Good luck! Let me know if you want a rematch after.', "What's your favorite piece? Mine is the knight.", 'I love starting a new game. Anything can happen.', "Let's both play our best and have fun!", 'Remember: there are no bad games, only lessons.', "You've got this. I'm cheering for good moves on both sides.", 'Ready? Me too!'],
    move: ['Nice move!', 'Ooh, I like that.', 'That looks thoughtful.', 'Good idea!', "I'm learning from how you play.", "That's a smart way to do it.", 'Nicely done.', "Hmm, you're making me think!", 'Your pieces are working well together.', 'Lovely.', 'I see your plan. Neat!', 'Great focus.'],
    think: ['Take all the time you need.', 'No rush at all.', "Good thinking. It's a tricky spot.", "I'm happy to wait!", 'Careful thinking pays off.', "You're doing great."],
    castle: ['Great job keeping your king safe!', 'Castling! Good habit.', "Your king says thank you.", 'Nice and safe now.'],
    trade: ['Fair trade!', 'Even swap. Still a good game.', 'Pieces off the board. Still anyone’s game.', 'Nice and balanced.'],
    minor: ['Sorry about your {p}!', "I took your {p}. Keep going, you're doing fine!", "Oops, I got your {p}. You'll get it back!", 'I got lucky with that {p}.'],
    minorL: ['Nice job taking my {p}!', 'Good eye! My {p} is gone.', 'Well spotted!', 'You earned that {p}.'],
    ahead: ["I'm a little ahead, but you can still turn it around!", "Don't give up! Lots of game left.", "Keep fighting, you've got good moves in you.", "It's not over! Look for a plan."],
    behind: ["You're ahead! Great playing.", "You're doing really well this game.", "Wow, you're outplaying me!", 'Nice work. Keep it steady.'],
    checked: ['Check! Nice one.', 'Ooh, good check!', 'You found a check!', 'Nice pressure!'],
    endgame: ["Endgame! Remember to use your king.", "We're in the endgame. Every move counts!", 'Not many pieces left. Stay careful!', 'Endgames are a great place to learn.'],
    mid: ["This is a fun game!", "You're playing really well.", 'Thanks for playing with me.', "I'm having a great time.", 'Good game so far, really.', "I like how you think!"],
  },
};

// Shuffle-bag: each list is used all the way through (in random order) before any line comes back.
// The bag remembers across games (saved), so a new game doesn't start with the same lines either.
const BAG_KEY = 'kairos:talkbag';
let bags = null;
const load = () => { if (!bags) { try { bags = JSON.parse(localStorage.getItem(BAG_KEY)) || {}; } catch { bags = {}; } } return bags; };
const keep = () => { try { localStorage.setItem(BAG_KEY, JSON.stringify(bags)); } catch {} };
export function nextLine(key, list) {
  if (!list?.length) return '';
  const b = load(), h = s => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x.toString(36); };
  const ids = list.map(h);
  let used = (b[key] || []).filter(id => ids.includes(id));
  let left = list.filter((_, i) => !used.includes(ids[i]));
  if (!left.length) { const last = used[used.length - 1]; used = last ? [last] : []; left = list.filter((_, i) => ids[i] !== last); if (!left.length) left = list; }
  const line = left[Math.floor(Math.random() * left.length)];
  used.push(h(line)); b[key] = used; keep();
  return line;
}

// More lines for the big moments (added to each personality's own lines in main.js RPERS).
// lose = the bot lost, win = the bot won, oops = you blundered, wow = you found a great move.
const MORE = {
  own: {
    lose: ['Good game! You played that really well.', "You got me. I'll remember that one.", 'Nicely played. Rematch?'],
    win: ['Good game! Want to look at the review together?', 'That was close for a while. Rematch?', 'Thanks for the game. You almost had me.'],
    oops: ['Hmm, I think I can use that.', 'Are you sure about that one?', 'Oh, I see something now.'],
    wow: ['Wow, nice move!', "Okay, that was really good.", "I didn't see that coming."],
  },
  funny: {
    lose: ["I lost? I'm telling my motherboard.", 'You win! I will now go cry in binary.', "Good game. I'm not mad. My pawns are, though."],
    win: ['I win! Quick, someone make me a trophy out of a paperclip.', 'Victory! My knight Steve would like to thank his mom.', "GG! You were great. I was just slightly greater."],
    oops: ["Oh no. Oh yes. Oh no for you, yes for me.", 'Did your mouse slip? Mine does that. I do not have a mouse.', 'I am trying very hard not to laugh.'],
    wow: ['WHAT. Who taught you that?', 'Okay, that was so good my pieces clapped.', 'Hold on, I need a minute. That was amazing.'],
  },
  rude: {
    lose: ['You only won because I was lagging.', "Whatever. I wasn't even trying.", 'Rematch. Right now. That was a fluke.', "Don't get used to it."],
    win: ['Too easy. Next.', 'Was that your best? Be honest.', 'GG. Go practice. A lot.'],
    oops: ['LOL. Thank you.', "Did you mean to do that? Please say yes.", 'And there it is. I was waiting for that.'],
    wow: ['Okay, fine, that was good. Once.', "Lucky. Very lucky. But good.", "Who are you and what did you do with the real you?"],
  },
  motivating: {
    lose: ['You won because you kept going. Never forget that.', 'This win is proof of your work. Be proud.', 'Victory belongs to the one who stays focused. Today, that was you.'],
    win: ['A loss today is a stronger you tomorrow.', 'Look at the review. Every answer you need is there.', "Don't measure yourself by one game. Measure your growth."],
    oops: ['A mistake. Breathe, and look for the best reply.', 'It happens to every great player. What matters is the next move.', 'Stay calm. Games are rarely decided by one slip.'],
    wow: ['That is the move of someone who is growing.', 'You saw deeply there. Trust that feeling.', 'Beautiful. That is what focus looks like.'],
  },
  cocky: {
    lose: ['I let you win. You looked like you needed it.', 'Fine. Even champions take a day off.', "Enjoy that. It's a once-in-a-lifetime thing."],
    win: ["As predicted. I'm never wrong.", 'Another one for the highlight reel.', 'You played well. For someone playing me.'],
    oops: ['Called it.', 'Saw that coming from the start.', 'Thank you very much.'],
    wow: ['Okay, decent. For you.', "Not bad. Still won't be enough.", "I'll allow one good move per game."],
  },
  ego: {
    lose: ["You only won because I wasn't trying.", 'I let you win. Out of pity. Mostly pity.', "That doesn't count. I was thinking about how great I am.", 'You beat me? Statistically, someone had to. Once.', "I wasn't even using my real brain.", "Fine. You win one. I've won everything else in history."],
    win: ['Of course I won. Have you seen me?', 'Another victory. I should frame it next to the others. All of them.', "Don't feel bad. Losing to me is basically an honor."],
    oops: ['Ah, there it is. The human element.', 'A mistake? Against me? How predictable.', 'I would never. Because I am better.'],
    wow: ["Hm. That was almost as good as something I'd play.", 'Fine, that was good. I taught you that, probably.', 'Do not let one good move go to your head. Leave that to me.'],
  },
  kind: {
    lose: ['You played so well! Congratulations!', 'What a game. You really earned it.', "You're getting stronger. I can tell!"],
    win: ['Good game! You made some really nice moves.', "Don't worry, you'll get me next time!", 'Thanks for playing! The review has some great tips.'],
    oops: ["Oh no, that's okay! Keep going.", "Don't worry, everyone does that sometimes.", 'Hmm, take a look at that one later.'],
    wow: ['What a move!', 'Amazing! I did not see that.', "That's brilliant!"],
  },
};
for (const [p, kinds] of Object.entries(MORE)) Object.assign(CHAT[p], kinds);
