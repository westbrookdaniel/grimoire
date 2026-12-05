import { EMBER, SUN, JADE, FROST, AETHER } from './types';

export type Rarity = 'starter' | 'common' | 'uncommon' | 'rare';

export interface SpellDef {
  id: string;
  name: string;        // ribbon name, <= 7 chars
  full: string;
  rarity: Rarity;
  school: number;      // colour index for the frame/gem
  desc: string;        // full rule, shown while aiming and on the inspect card
  short: string;       // one line for the aim banner
  target: 'gem' | 'none';
  burn?: boolean;      // leaves the deck until next round
  foot: 'dot' | 'row' | 'col' | 'plus' | 'cross3' | 'ray' | 'all' | 'block' | 'arc' | 'pair' | 'swap' | 'up';
}

// Cards are played on their own, between swipes: drag one onto a gem (or tap the card,
// then a gem). "none" cards play instantly and boost your next swipe.
export const SPELLS: SpellDef[] = [
  { id: 'sigil', name: 'SIGIL', full: 'Chalk Sigil', rarity: 'starter', school: AETHER, target: 'gem', foot: 'plus', short: "charges a plus of 5 cells", desc: "Charges a cell and the 4 around it." },
  { id: 'ley', name: 'LEY', full: 'Ley Line', rarity: 'common', school: FROST, target: 'gem', foot: 'row', short: "charges a whole row", desc: "Charges every cell in the row." },
  { id: 'focus', name: 'FOCUS', full: 'Focus', rarity: 'uncommon', school: SUN, target: 'gem', foot: 'block', short: "doubles charge in a 3x3", desc: "Doubles the charge in a 3x3." },
  { id: 'well', name: 'WELL', full: 'Mana Well', rarity: 'rare', school: JADE, target: 'gem', foot: 'block', short: "+3 charge, +1 around it", desc: "Charges a cell by 3 and the 8 around it by 1." },
  { id: 'frost', name: 'FROST', full: 'Frost Nib', rarity: 'starter', school: FROST, target: 'gem', foot: 'plus', short: "gem + 4 around it turn frost", desc: "A gem and the 4 around it turn frost." },
  { id: 'cinder', name: 'CINDER', full: 'Cinder Nib', rarity: 'starter', school: EMBER, target: 'gem', foot: 'plus', short: "gem + 4 around it turn ember", desc: "A gem and the 4 around it turn ember." },
  { id: 'wick', name: 'WICK', full: 'Candlewick', rarity: 'starter', school: EMBER, target: 'gem', foot: 'row', short: "becomes a row needle", desc: "The gem becomes a row needle." },
  { id: 'taper', name: 'TAPER', full: 'Tower Taper', rarity: 'starter', school: SUN, target: 'gem', foot: 'col', short: "becomes a column needle", desc: "The gem becomes a column needle." },
  { id: 'salt', name: 'SALT', full: 'Salt Chalk', rarity: 'common', school: FROST, target: 'gem', foot: 'block', short: "lifts threats in a 3x3", desc: "Lifts every threat in a 3x3." },
  { id: 'gild', name: 'GILD', full: 'Gold Underline', rarity: 'starter', school: SUN, target: 'none', foot: 'row', short: "next swipe +2 Power", desc: "Your next swipe gets +2 Power." },
  { id: 'stitch', name: 'STITCH', full: 'Crooked Stitch', rarity: 'starter', school: AETHER, target: 'none', foot: 'swap', short: "next swipe may go diagonal", desc: "Your next swipe may go diagonal." },
  { id: 'kiln', name: 'KILN', full: 'Kiln Stamp', rarity: 'common', school: EMBER, target: 'gem', foot: 'block', short: "becomes a kiln", desc: "The gem becomes a kiln: a 3x3 burst." },
  { id: 'lure', name: 'LURE', full: 'Moth Lure', rarity: 'common', school: AETHER, target: 'gem', foot: 'arc', short: "becomes a moth", desc: "The gem becomes a moth that hunts threats." },
  { id: 'moss', name: 'MOSS', full: 'Lichen Brush', rarity: 'common', school: JADE, target: 'gem', foot: 'up', short: "gem + 2 above turn jade", desc: "A gem and the 2 above it turn jade." },
  { id: 'hue', name: 'HUE', full: 'Borrowed Hue', rarity: 'common', school: FROST, target: 'gem', foot: 'col', short: "2 below take its colour", desc: "The 2 gems below take its colour." },
  { id: 'leaf', name: 'LEAF', full: 'Gilding', rarity: 'common', school: SUN, target: 'gem', foot: 'cross3', short: "3 in a row turn gilt", desc: "3 gems in a row turn gilt: 2x Ink." },
  { id: 'bell', name: 'BELL', full: 'Bellseed', rarity: 'common', school: JADE, target: 'gem', foot: 'arc', short: "becomes a bell", desc: "The gem becomes a bell that chains marks." },
  { id: 'reach', name: 'REACH', full: 'Longhand', rarity: 'common', school: AETHER, target: 'none', foot: 'swap', short: "next swipe reaches 2", desc: "Your next swipe may reach 2 cells." },
  { id: 'hem', name: 'HEM', full: 'Winter Hem', rarity: 'uncommon', school: FROST, target: 'gem', foot: 'row', short: "3 in a row turn frost", desc: "3 gems in a row turn frost." },
  { id: 'twins', name: 'TWINS', full: 'Twin Lanterns', rarity: 'uncommon', school: SUN, target: 'gem', foot: 'pair', short: "two row needles", desc: "The gem and the one right of it become row needles." },
  { id: 'rubbing', name: 'RUBBING', full: 'Wax Rubbing', rarity: 'uncommon', school: EMBER, target: 'gem', foot: 'plus', short: "neighbours copy its mark", desc: "The 4 gems around a marked gem copy its mark." },
  { id: 'comet', name: 'COMET', full: 'Gutter Comet', rarity: 'uncommon', school: AETHER, target: 'gem', foot: 'ray', short: "shatters it and all right", desc: "Shatters a gem and every gem to its right." },
  { id: 'orrery', name: 'ORRERY', full: 'Brass Orrery', rarity: 'uncommon', school: SUN, target: 'gem', foot: 'block', short: "turns a 2x2", desc: "Turns a 2x2 of gems clockwise." },
  { id: 'ring', name: 'RING', full: 'Fairy Ring', rarity: 'uncommon', school: JADE, target: 'gem', foot: 'block', short: "the 8 around take its colour", desc: "The 8 gems around it take its colour." },
  { id: 'swarm', name: 'SWARM', full: 'Moth Swarm', rarity: 'uncommon', school: AETHER, target: 'gem', foot: 'cross3', short: "3 in a row become moths", desc: "The gem and both neighbours become moths." },
  { id: 'cross', name: 'CROSS', full: 'Ley Cross', rarity: 'uncommon', school: SUN, target: 'gem', foot: 'plus', short: "a kiln ringed by needles", desc: "A kiln in the middle, needles all around." },
  { id: 'chime', name: 'CHIME', full: 'Bell Choir', rarity: 'uncommon', school: JADE, target: 'gem', foot: 'arc', short: "3 of its colour become bells", desc: "3 gems of its colour become bells." },
  { id: 'sand', name: 'SAND', full: 'Hourglass Sand', rarity: 'uncommon', school: SUN, target: 'none', foot: 'dot', burn: true, short: "+2 swaps this round", desc: "+2 swaps this round." },
  { id: 'nova', name: 'NOVA', full: 'Nova', rarity: 'rare', school: EMBER, target: 'gem', foot: 'block', short: "shatters the ring around it", desc: "Shatters the 8 gems around it." },
  { id: 'halo', name: 'HALO', full: 'Halo', rarity: 'rare', school: SUN, target: 'gem', foot: 'block', short: "gilt ring, kiln heart", desc: "The ring of 8 turns gilt; the middle becomes a kiln." },
  { id: 'storm', name: 'STORM', full: 'Arcane Storm', rarity: 'rare', school: AETHER, target: 'gem', foot: 'all', burn: true, short: "6 nearby gems become blasts", desc: "The 6 gems nearest it become blasts." },
  { id: 'equinox', name: 'EQUINOX', full: 'Equinox', rarity: 'rare', school: SUN, target: 'gem', foot: 'all', burn: true, short: "its colour all become needles", desc: "Every gem of its colour becomes a needle." },
  { id: 'tithe', name: 'TITHE', full: 'Glass Tithe', rarity: 'rare', school: AETHER, target: 'gem', foot: 'all', burn: true, short: "shatters all of its colour", desc: "Shatters every gem of its colour." },
  { id: 'choir', name: 'CHOIR', full: 'Choir of Embers', rarity: 'rare', school: EMBER, target: 'gem', foot: 'row', burn: true, short: "frost in the row turns ember", desc: "Frost gems in the row turn ember." },
  { id: 'margin', name: 'MARGIN', full: 'Errant Margin', rarity: 'rare', school: JADE, target: 'gem', foot: 'row', burn: true, short: "slides a row right", desc: "Slides the whole row one step right." },
  { id: 'echo', name: 'ECHO', full: 'Echo Vellum', rarity: 'rare', school: FROST, target: 'none', foot: 'plus', burn: true, short: "next needle also cuts across", desc: "The next needle also cuts across." },
  { id: 'crown', name: 'CROWN', full: 'Royal Colophon', rarity: 'rare', school: AETHER, target: 'none', foot: 'dot', burn: true, short: "next swipe x3 if a mark fires", desc: "Next swipe x3 Power if a mark fires." },
];
export const SPELL: Record<string, SpellDef> = Object.fromEntries(SPELLS.map(s => [s.id, s]));
export const STARTER_DECK = ['frost', 'cinder', 'wick', 'taper', 'kiln', 'lure', 'sigil', 'sigil', 'gild', 'stitch'];
export const PRICE: Record<Rarity, number> = { starter: 3, common: 4, uncommon: 6, rare: 9 };

export interface FamiliarDef { id: string; name: string; desc: string; price: number; color: string }
export const FAMILIARS: FamiliarDef[] = [
  { id: 'owl', name: 'Tawny Owl', desc: 'Lines that charge cells charge them 1 more.', price: 6, color: '#B9A688' },
  { id: 'toad', name: 'Warty Toad', desc: 'Lines of 5+ give x2 Power.', price: 7, color: '#57A581' },
  { id: 'imp', name: 'Ember Imp', desc: '+5 Ink for every ember gem broken.', price: 6, color: '#DB5438' },
  { id: 'hare', name: 'Frost Hare', desc: '+1 Power when your line is frost.', price: 5, color: '#C4DDDF' },
  { id: 'eel', name: 'Lantern Eel', desc: '+8 Ink for every marked gem that fires.', price: 7, color: '#78AACA' },
  { id: 'crow', name: 'Ledger Crow', desc: '+1 coin for every 4 swaps left when you win.', price: 6, color: '#80568A' },
  { id: 'cat', name: 'Glass Cat', desc: '+3 swaps every round.', price: 8, color: '#C4DDDF' },
  { id: 'beetle', name: 'Gilded Beetle', desc: 'Gilt leaves pay x3 instead of x2.', price: 6, color: '#ECAF37' },
  { id: 'wisp', name: 'Echo Wisp', desc: 'Falling chains pay charged Ink too.', price: 7, color: '#78AACA' },
  { id: 'die', name: 'Bone Die', desc: 'Each swipe has a 1 in 6 chance to crit: x2 Power.', price: 7, color: '#F3DFBC' },
  { id: 'mothq', name: 'Moth Queen', desc: 'Moths hit two targets.', price: 6, color: '#E4B9D6' },
];
export const FAMILIAR: Record<string, FamiliarDef> = Object.fromEntries(FAMILIARS.map(f => [f.id, f]));
export const MAX_FAMILIARS = 3;

export interface BossDef { id: string; name: string; rule: string; short: string }
export const BOSSES: BossDef[] = [
  { id: 'maw', name: 'The Gilded Maw', short: 'ember breaks pay no ink', rule: 'Ember gems pay no Ink.' },
  { id: 'abbot', name: 'The Hollow Abbot', short: 'your hand holds 2', rule: 'Your hand holds only 2 cards.' },
  { id: 'knotwife', name: 'The Knotwife', short: 'knots creep in', rule: 'Every 3 swaps, two gems become knots.' },
  { id: 'cantor', name: 'The Ash Cantor', short: 'only 14 swaps', rule: 'You have only 14 swaps.' },
  { id: 'warden', name: 'The Mirror Warden', short: 'charge fades', rule: 'Charge fades by 1 every swipe.' },
  { id: 'thornking', name: 'The Thorn King', short: 'threats double', rule: 'Twice as many threats.' },
];

export interface PlaceDef { name: string; ramp: [string, string, string, string]; dim: [string, string, string, string]; motif: number; music: number }
export const PLACES: PlaceDef[] = [
  { name: 'The Seal of Ash', ramp: ['#0C0E1C', '#191E34', '#232B47', '#2C3654'], dim: ['#0C0E1C', '#101324', '#191E34', '#1E2540'], motif: 0, music: 57 },
  { name: 'The Drowned Archive', ramp: ['#08141A', '#10242B', '#173239', '#1F3F45'], dim: ['#08141A', '#0C1A20', '#10242B', '#142A30'], motif: 1, music: 55 },
  { name: 'The Candle Crypt', ramp: ['#150F0E', '#231916', '#30231D', '#3D2D24'], dim: ['#150F0E', '#1A1311', '#231916', '#281D19'], motif: 2, music: 53 },
  { name: 'The Thorn Observatory', ramp: ['#130E1A', '#20172B', '#2C2039', '#382946'], dim: ['#130E1A', '#18121F', '#20172B', '#251B31'], motif: 3, music: 58 },
  { name: 'The Glass Wastes', ramp: ['#0B1512', '#12221D', '#1A2F28', '#223C33'], dim: ['#0B1512', '#0E1A16', '#12221D', '#162720'], motif: 0, music: 60 },
];

export interface EventDef { id: string; name: string; text: string; options: { label: string; effect: string }[] }
export const EVENTS: EventDef[] = [
  { id: 'scribe', name: 'A Wandering Scribe', text: 'A scribe offers to touch up your grimoire for nothing.', options: [{ label: 'Upgrade a random card', effect: 'upgradeRandom' }, { label: 'Ask for coins (+3)', effect: 'coins3' }] },
  { id: 'altar', name: 'The Cracked Altar', text: 'An altar hums. It will take something from you, or give a little.', options: [{ label: 'Remove a card', effect: 'removeCard' }, { label: 'Take 2 coins', effect: 'coins2' }] },
  { id: 'cage', name: "A Familiar's Cage", text: 'Something small rattles the bars. The lock wants 5 coins.', options: [{ label: 'Pay 5: free it', effect: 'buyFamiliar' }, { label: 'Walk on', effect: 'none' }] },
  { id: 'imp', name: 'The Gambling Imp', text: '"Roll the bone, wizard. 11 or more and I pay six. Less, and you pay three."', options: [{ label: 'Roll the d20', effect: 'gamble' }, { label: 'Decline', effect: 'none' }] },
  { id: 'library', name: 'A Drowned Library', text: 'One dry page still glows. Copy it into your grimoire?', options: [{ label: 'Gain a random uncommon', effect: 'gainUncommon' }, { label: 'Leave it', effect: 'none' }] },
];
