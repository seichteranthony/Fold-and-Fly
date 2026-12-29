// The builder's words: what each number means, and why a handle changes it. The page picks a line by what the measurement shows, never by what the line says:
// WHY[handle][way][row] = [why it got better, why it got worse]. The way is '+' for more of the handle's number and '-' for less of it. 0: no line, since no plane showed that change (lessons_check.js)
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.lessons = {
  ROWS: { // id: name, unit, digits, better: 1 more is better, -1 less is better, and what it means
    speed: { name: 'Speed', unit: 'm/s', d: 1, better: 1, say: 'How fast it flies level when you touch nothing.' },
    glide: { name: 'Glide', unit: 'm', d: 1, better: 1, say: 'How far it goes with no engine while it sinks 1 meter.' },
    turn: { name: 'Tight turns', unit: 'm', d: 1, better: -1, say: 'The smallest circle that it can fly. A small number is good.' },
    roll: { name: 'Quick roll', unit: '\u00b0/s', d: 0, better: 1, say: 'How fast it rolls from side to side when you pull the wing strips.' },
    nose: { name: 'Steady nose', unit: '\u00b0', d: 1, better: -1, say: 'How far a knock on the tail tips the nose before it comes back. A small number is good.' },
    wings: { name: 'Steady wings', unit: '\u00b0', d: 1, better: -1, say: 'How far the wings still tip 1.5 seconds after a bump. A small number is good.' },
    strong: { name: 'Strong', unit: '\u00d7', d: 1, better: 1, say: 'How many times its own weight the wing lifts before the first glue cracks. Red sticks work the hardest.' },
    light: { name: 'Light', unit: 'g', d: 0, better: -1, say: 'What the whole plane weighs. A small number is good.' }
  },
  PARTS: { // a tap on a handle: its name, what it is, and what a drag does
    tip: ['Wing', 'The wing holds the plane up. Drag the dot out for a longer wing.', 'Drag it back, and the wing ends point back.'], lean: ['Lean', 'The wing ends bend up. They help the plane to stand level again after a bump.', 'Drag the dot up or down.'],
    bend: ['Bend', 'Here the wing starts to bend up.', 'Drag the dot along the wing.'], engine: ['Engine', 'Drag the engines apart, and the wing gets longer too.'], body: ['Body', 'The body holds the tail. A long body is a long lever for it.', 'Drag the dot back or ahead.'],
    tail: ['Tail', 'The tail keeps the nose straight, like the feathers of an arrow.', 'Drag the dot back for a bigger tail.'], nose: ['Nose', 'The weight in the nose balances the tail, like a seesaw.', 'Drag the dot ahead for a longer nose.'] },
  TITLES: { gap: ['A longer wing', 'A shorter wing'], tip: ['More wing bends up', 'Less wing bends up'], lean: ['Wing ends higher', 'Wing ends lower'], sweep: ['Wing ends swept back', 'Wing ends less swept'], back: ['A longer body', 'A shorter body'], deep: ['A bigger tail', 'A smaller tail'], nose: ['A longer nose', 'A shorter nose'] },
  RANK: { speed: ['gap', 'nose', 'back', 'deep'], glide: ['gap', 'nose'], turn: ['back', 'deep', 'gap', 'nose', 'tip'], roll: ['gap', 'deep', 'lean'], nose: ['back', 'deep', 'gap', 'nose'], wings: ['lean', 'tip', 'gap', 'sweep', 'deep', 'back'], strong: ['tip', 'gap', 'lean', 'sweep', 'deep'], light: ['deep', 'gap', 'back'] }, // when more than one number changed: the handles that move each row the most, the strongest first (lessons_check.js prints how much)
  WHY: {
    gap: { '+': {
      speed: [0, 'More wing holds the plane up at a lower speed.'], glide: ['Air curls around the ends of a wing and holds the plane back. A long wing has less of that for its size.', 0],
      turn: ['More wing lifts more, so it pulls the plane around in a smaller circle.', 0], roll: [0, 'To roll, a long wing must push more air up and down.'],
      nose: ['The bigger plane is harder to tip.', 0], wings: ['A long wing pushes on more air, so a bump rolls it less.', 0],
      strong: ['The place where the wing bends up is now farther out, and there the load is lower.', 'A long wing is a long lever. It bends the sticks near the middle more.'], light: [0, 'A longer wing takes more sticks and paper.'] },
    '-': {
      speed: ['Less wing must fly faster to hold the plane up.', 0], glide: [0, 'Air curls around the ends of a wing and holds the plane back. A short wing has more of that for its size.'],
      turn: [0, 'Less wing lifts less, so the circle gets bigger.'], roll: ['A short wing has less air to push out of its way.', 0],
      nose: [0, 'A small plane is easy to tip.'], wings: [0, 'A short wing pushes on less air, so a bump rolls it more.'],
      strong: ['A short wing is a short lever, so the sticks near the middle bend less.', 'The place where the wing bends up is now closer to the middle, and there the load is higher.'], light: ['A shorter wing takes fewer sticks and less paper.', 0] } },
    tip: { '+': {
      speed: ['A little of the lift now points to the side, so the plane flies faster to hold itself up.', 0], glide: [0, 'A little of the lift now points to the side. That part does not hold the plane up.'],
      turn: [0, 'The steadier plane also holds its nose back in a turn.'], wings: ['When the plane slips to one side, the low wing end meets more air and lifts itself back up.', 0],
      strong: [0, 'The place where the wing bends up is now closer to the middle, and there the load is higher.'] },
    '-': {
      speed: [0, 'More of the lift points up, so less speed is enough.'], glide: ['More of the lift points up, where it helps.', 0], turn: ['The nose is freer to turn.', 0],
      wings: [0, 'Less wing bends up, so the low side gets less help to come back.'], strong: ['The place where the wing bends up is now farther out, and there the load is lower.', 'The outer wing is flatter now, and a flat sheet bends more easily.'] } },
    lean: { '+': {
      speed: [0, 'The plane slows down a little.'], glide: [0, 'More of the lift points to the side. That part does not hold the plane up.'], roll: [0, 'The bent wing pushes back when it rolls, so it answers more slowly.'],
      wings: ['When the plane slips to one side, the low wing end meets more air and lifts itself back up.', 0], nose: [0, 'The steep ends push on less air when the nose swings.'], strong: ['A bent sheet is stiffer than a flat one. Try it with a sheet of paper.', 'The steeper bend carries more of the load.'] },
    '-': {
      speed: ['Flat ends slip through the air with less drag.', 0], glide: ['More of the lift points up, where it helps.', 0], roll: ['A flat wing does not push back when it rolls.', 0],
      nose: ['The flatter ends push on more air when the nose swings.', 0], wings: [0, 'Flat wing ends do not lift the low side, so the plane stays tipped, and then it tips more.'], strong: [0, 'A flat sheet bends more easily than a bent one. Try it with a sheet of paper.'] } },
    sweep: { '+': {
      speed: ['The wing ends now stand farther back and push the nose down a little, so it flies faster.', 0], glide: ['The air leaves the slanted ends more smoothly.', 0], turn: [0, 'The ends stand far back and hold the nose, in a turn too.'], roll: [0, 'The slanted ends push less air when they roll.'],
      nose: ['The ends stand farther back, so they work like a small second tail.', 0], wings: ['When the plane slips to one side, the front wing end meets the air more squarely and lifts itself.', 0], strong: [0, 'The ends hang back now, so they twist the wing as well as bend it.'] },
    '-': {
      speed: [0, 'The wing ends now stand farther ahead and lift the nose a little, so it flies slower.'], glide: [0, 'The straight ends leave bigger curls of air.'], turn: ['The ends hold the nose back less.', 0], roll: ['Straight ends push the air more squarely.', 0],
      nose: [0, 'The ends stand farther ahead, so they help the tail less.'], wings: [0, 'Straight ends give the low side less help to come back.'], strong: ['Straight ends twist the wing less.', 'The straight ends load the front sticks more.'] } },
    back: { '+': {
      speed: ['The plane weighs more, so it must fly faster to stay up.', 0], glide: ['The tail stands in calmer air.', 'The longer body rubs on more air, and it weighs more.'], turn: [0, 'The tail far back holds the nose, in a turn too.'],
      nose: ['A long body is a long lever, so the tail stops the nose sooner.', 0], wings: ['The fins stand far back, so they stop the sideways swing sooner.', 'The fins far back turn the nose toward the low wing so fast that this wing slows down and sinks.'], strong: [0, 'The plane weighs more, so its wing carries more.'], light: [0, 'The longer body weighs more, and its tail needs clay in the nose to balance it.'] },
    '-': {
      speed: [0, 'The plane weighs less, so less speed holds it up.'], glide: ['The shorter body rubs on less air.', 'The tail sits closer to the rough air behind the wing.'], turn: ['The tail holds the nose back less.', 0],
      nose: [0, 'A short body is a short lever, so the tail stops the nose later.'], wings: ['The fins turn the nose toward the low wing less, so this wing keeps its speed and its lift.', 'The fins stand close, so they stop the sideways swing later.'], strong: ['The plane weighs less, so its wing carries less.', 0], light: ['The shorter body weighs less, and it needs less clay in the nose.', 0] } },
    deep: { '+': {
      speed: ['The plane weighs more, so it must fly faster to stay up.', 'The big tail helps to hold the plane up, so less speed is enough.'], glide: ['The big tail helps to hold the plane up.', 'The bigger tail drags more air along.'], turn: ['The bigger tail pulls the nose around harder.', 'The bigger tail holds the nose, in a turn too.'], roll: [0, 'The bigger tail holds the roll back.'],
      nose: ['A bigger tail pushes harder and stops the nose sooner.', 0], wings: ['The bigger fins help the wings to come back.', 0], strong: [0, 'The plane weighs more, so its wing carries more.'], light: [0, 'The bigger tail weighs more, and the nose needs clay to balance it.'] },
    '-': {
      speed: ['The small tail weighs little, so the nose points down a bit, and the plane flies faster.', 'The plane weighs less, so less speed holds it up.'], glide: ['The smaller tail drags less air along.', 'The small tail helps less to hold the plane up.'], turn: ['The smaller tail holds the nose back less.', 'The smaller tail pulls the nose around less.'], roll: ['The smaller tail holds the roll back less.', 0],
      nose: [0, 'A small tail pushes less and stops the nose later.'], wings: [0, 'The smaller fins help the wings less.'], strong: ['The plane weighs less, so its wing carries less.', 'The tail holds up less now, so the wing carries more.'], light: ['The smaller tail weighs less, and the nose needs less clay.', 0] } },
    nose: { '+': {
      speed: ['The weight stands farther ahead and points the nose down a little, so it flies faster.', 'It needs less clay, so less speed holds it up.'], glide: [0, 'The tail must push down to hold the long nose up, and the wing carries that push too.'], turn: [0, 'The weight ahead holds the nose down when the tail pulls it up.'], roll: ['It flies faster, so the strips push harder.', 0],
      nose: ['The weight stands farther ahead of the lift, so the nose swings back like a weather vane.', 0], strong: ['It needs less clay, so its wing carries less.', 'The tail pushes down to hold the long nose up, so the wing carries more.'], light: ['A long nose is a long lever, so it balances the tail with less clay.', 'The longer body takes more sticks and paper.'] },
    '-': {
      speed: ['The short nose needs more clay to balance the tail. The plane weighs more, so it flies faster.', 'The weight stands closer to the lift, so the nose comes up a little and it flies slower.'], glide: ['The tail pushes down less, so the wing carries less.', 0], turn: ['The weight ahead holds the nose back less.', 'The clay makes the plane heavier.'], roll: ['It flies faster, so the strips push harder.', 0],
      nose: [0, 'The weight stands closer to the lift, so the nose swings back more slowly.'], strong: ['The tail pushes down less, so the wing carries less.', 'The clay makes the plane heavier, so its wing carries more.'], light: ['The shorter body takes fewer sticks.', 'A short nose is a short lever, so it takes more clay to balance the tail.'] } }
  }
};
