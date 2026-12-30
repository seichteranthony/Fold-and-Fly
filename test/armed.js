// A deck for the tests as it is once the player has played the first card: Pip has his small slingshot in his paws, the hand is empty, and nobody brings a card any more. C: proc/cards.js
module.exports = (C) => { const D = C.make(); D.met = C.FIGHTERS.map((q) => q.id); D.on.push({ c: C.card(D, C.FIGHTERS[0].base, 0, null), who: C.FIGHTERS[0].id, slot: 'small', at: '' }); return D; };
