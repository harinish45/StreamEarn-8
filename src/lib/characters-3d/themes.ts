export type CharacterId =
  | 'light'
  | 'cipher'
  | 'potter'
  | 'spider'
  | 'batman'
  | 'pirate'
  | 'superman'
  | 'hawkins';

export interface CharacterThemeData {
  id: CharacterId;
  appThemeName: string;
  label: string;
  name: string;
  world: string;
  charName: string;
  role: string;
  ui: { acc: string; acc2: string };
  three: { bg: number; fog: number; fogD: number; key: number; rim: number; accent: number };
  particle: { mode: 'dust' | 'data' | 'ember' | 'rain' | 'firefly' | 'spore'; color: number; size: number };
  desc: string;
  traits: string[];
  stats: [string, number][];
  abilities: [string, string, string][];
  notes: string[];
  anims: [string, string, string];
  thoughts: string[];
}

export const CHARACTER_ORDER: CharacterId[] = [
  'light',
  'cipher',
  'potter',
  'spider',
  'batman',
  'pirate',
  'superman',
  'hawkins',
];

export const APP_THEME_TO_CHAR: Record<string, CharacterId> = {
  light: 'light',
  'dark-web-series': 'cipher',
  'harry-potter': 'potter',
  'spider-man': 'spider',
  batman: 'batman',
  'pirates-of-the-caribbean': 'pirate',
  superman: 'superman',
  'stranger-things': 'hawkins',
};

export const CHARACTER_THEMES: Record<CharacterId, CharacterThemeData> = {
  light: {
    id: 'light',
    appThemeName: 'Light',
    label: 'Light',
    name: 'Aurum Light',
    world: 'The Executive Suite',
    charName: 'Adrian Vale',
    role: 'The Executive',
    ui: { acc: '#e8b34b', acc2: '#f6dc9a' },
    three: { bg: 0x1b1712, fog: 0x1b1712, fogD: 0.035, key: 0xfff1d6, rim: 0xffd98a, accent: 0xe8b34b },
    particle: { mode: 'dust', color: 0xffd98a, size: 0.05 },
    desc: 'Managing partner of Vale & Meridian, Adrian treats every corridor like a boardroom and every handshake like a closing. Cut from Savile Row cloth and quiet ambition, he is the calm centre of the Aurum suite — precision pressed into wool, authority worn lightly.',
    traits: ['Composed', 'Persuasive', 'Meticulous', 'Ambitious'],
    stats: [['Influence', 92], ['Precision', 88], ['Charisma', 84]],
    abilities: [
      ['clock', 'Boardroom Gravity', 'Rooms quiet when he enters; agendas bend to his cadence.'],
      ['brain', 'Silver Tongue', 'Negotiation instinct honed over 400 closed deals.'],
      ['shield', 'Unshakeable Poise', 'Crisis-proof composure — pulse never rises above 68.'],
    ],
    notes: [
      'The wristwatch is his grandfather’s — it has never once run fast.',
      'Inside the briefcase: two contracts, a fountain pen, and a double espresso.',
    ],
    anims: ['Executive Idle', 'Check the Watch', 'The Handshake'],
    thoughts: ['Precision in every commit.', 'One clear priority at a time.', 'Ready for the boardroom.'],
  },
  cipher: {
    id: 'cipher',
    appThemeName: 'Dark Web Series',
    label: 'Cipher',
    name: 'Cipher Dark',
    world: 'The Dark Web Series',
    charName: 'Kade “Null” Vector',
    role: 'The Ghost Operator',
    ui: { acc: '#39ff88', acc2: '#9dffcb' },
    three: { bg: 0x04080a, fog: 0x03140c, fogD: 0.055, key: 0xbfffd9, rim: 0x39ff88, accent: 0x00ff9d },
    particle: { mode: 'data', color: 0x39ff88, size: 0.045 },
    desc: 'Nobody has seen Kade’s face outside the hood’s shadow — and the three people who claim to have all tell different stories. A zero-day broker who moves through firewalls like smoke through keyholes, Null types at 140 words a minute and leaves absolutely nothing behind.',
    traits: ['Elusive', 'Analytical', 'Nocturnal', 'Paranoid'],
    stats: [['Stealth', 97], ['Intrusion', 94], ['Trace Left', 3]],
    abilities: [
      ['ghost', 'Ghost Protocol', 'Sessions evaporate — logs, caches, even the logs of the logs.'],
      ['bolt', 'Zero-Day Arsenal', 'A private vault of unpublished exploits, curated nightly.'],
      ['eye', 'Packet Whisperer', 'Reads traffic patterns the way sailors read weather.'],
    ],
    notes: [
      'The hoodie is Faraday-lined. The drawstrings are antenna wire.',
      'His keyboard has no labels. He says labels are “a confession.”',
    ],
    anims: ['Surveillance Idle', 'Live Intrusion', 'Ghost Sweep'],
    thoughts: ['Zero trace. Maximum signal.', 'Check your security logs.', 'Everything is connected.'],
  },
  potter: {
    id: 'potter',
    appThemeName: 'Harry Potter',
    label: 'Potter',
    name: 'Wizarding Ember',
    world: 'Harry Potter',
    charName: 'Harry Potter',
    role: 'The Boy Who Lived',
    ui: { acc: '#e23b3b', acc2: '#f2c14e' },
    three: { bg: 0x140b08, fog: 0x1d0f08, fogD: 0.05, key: 0xffd9a0, rim: 0xf2c14e, accent: 0xff8c3b },
    particle: { mode: 'ember', color: 0xffa54d, size: 0.05 },
    desc: 'Gryffindor seeker, reluctant legend, and the only wizard the Dark Lord ever failed to kill. Harry carries eleven inches of holly and phoenix feather, a scar that aches when the wind turns wrong, and the stubborn habit of running toward the thing everyone else runs from.',
    traits: ['Brave', 'Loyal', 'Impulsive', 'Humble'],
    stats: [['Courage', 96], ['Magic', 87], ['Luck', 74]],
    abilities: [
      ['star', 'Expecto Patronum', 'A silver stag that charges through despair itself.'],
      ['wand', 'Seeker Reflexes', 'Snitch-fast hands — reaction time under 0.15s.'],
      ['flame', 'Holly Wand, 11″', 'Phoenix-feather core; brother to the darkest wand ever made.'],
    ],
    notes: [
      'The scar is a lightning bolt — a souvenir from a curse that bounced.',
      'His Patronus takes the shape of his father’s Animagus form.',
    ],
    anims: ['Wand at Rest', 'Lumos', 'Expecto Patronum'],
    thoughts: ['Expecto productivity!', 'Eleven inches of clean code.', 'Stay sharp, wizard.'],
  },
  spider: {
    id: 'spider',
    appThemeName: 'Spider-Man',
    label: 'Spider',
    name: 'Crimson Web',
    world: 'Spider-Man',
    charName: 'Spider-Man',
    role: 'The Wall-Crawler',
    ui: { acc: '#e62429', acc2: '#5d7bff' },
    three: { bg: 0x160b14, fog: 0x1a0d18, fogD: 0.045, key: 0xfff0e8, rim: 0x3d5bff, accent: 0xe62429 },
    particle: { mode: 'dust', color: 0xff6b6e, size: 0.045 },
    desc: 'Bitten by a radioactive spider, Peter Parker stitched his own suit and his own rules: with great power comes great responsibility. He sticks to walls, dodges bullets before they’re fired, and delivers a punchline at exactly the wrong moment — which is somehow always the right one.',
    traits: ['Witty', 'Agile', 'Responsible', 'Relentless'],
    stats: [['Agility', 97], ['Spider-Sense', 95], ['Quips/min', 12]],
    abilities: [
      ['eye', 'Spider-Sense', 'Precognitive tingle — danger registers before it exists.'],
      ['web', 'Web-Slinging', 'Self-woven fluid, tensile strength ~120 kg per strand.'],
      ['foot', 'Wall-Crawling', 'Electrostatic grip on any surface, at any angle.'],
    ],
    notes: [
      'The web cartridges are refillable — chemistry homework paid off.',
      'The lenses squint mechanically. He insists it’s “for the aesthetic.”',
    ],
    anims: ['Perched Ready', 'Thwip!', 'Spider-Sense'],
    thoughts: ['Spider-sense says: ship it!', 'Friendly neighborhood check-in.', 'Swing through your tasks!'],
  },
  batman: {
    id: 'batman',
    appThemeName: 'Batman',
    label: 'Batman',
    name: 'Gotham Vigil',
    world: 'Batman',
    charName: 'Batman',
    role: 'The Dark Knight',
    ui: { acc: '#8fa7c9', acc2: '#ffb020' },
    three: { bg: 0x07090e, fog: 0x0a0e16, fogD: 0.055, key: 0xcfe0ff, rim: 0xffb020, accent: 0x5d7bff },
    particle: { mode: 'rain', color: 0x9fb4ff, size: 0.035 },
    desc: 'Beneath the cowl is a vow made in an alley: no one else, ever again. Bruce Wayne forged himself into Gotham’s immune system — peak human conditioning, the world’s greatest detective mind, and a memory-cloth cape that turns a fall into a glide.',
    traits: ['Stoic', 'Strategic', 'Fearless', 'Obsessive'],
    stats: [['Detection', 98], ['Intimidation', 96], ['Mercy', 61]],
    abilities: [
      ['bat', 'Memory-Cloth Cape', 'Rigid on command — a glider folded into fabric.'],
      ['brain', 'World’s Greatest Detective', 'Forensics, deduction, and 12 contingency plans per exit.'],
      ['shield', 'Utility Belt', '27 gadgets: grapple, batarangs, smoke, and contingency tools.'],
    ],
    notes: [
      'The suit is kevlar-titanium tri-weave. The ears are antennae.',
      'He has never once used the front door of the office.',
    ],
    anims: ['Sentinel Stance', 'Cape Shroud', 'Grapple Aim'],
    thoughts: ['Gotham needs clean deployments.', 'Stay vigilant. Check MFA.', 'Always three steps ahead.'],
  },
  pirate: {
    id: 'pirate',
    appThemeName: 'Pirates of the Caribbean',
    label: 'Pirates',
    name: 'Tortuga Tide',
    world: 'Pirates of the Caribbean',
    charName: 'Captain Jack Sparrow',
    role: 'The Rogue Captain',
    ui: { acc: '#1fc9a0', acc2: '#e8a13c' },
    three: { bg: 0x06141a, fog: 0x08202a, fogD: 0.05, key: 0xffe2b0, rim: 0x1fc9a0, accent: 0xe8a13c },
    particle: { mode: 'firefly', color: 0xffcf7a, size: 0.055 },
    desc: 'Captain — he will remind you — of the Black Pearl, survivor of the Locker, and the only man to escape a desert island twice by entirely different kinds of luck. Jack’s compass doesn’t point north; it points at what you want most. Savvy?',
    traits: ['Cunning', 'Eccentric', 'Lucky', 'Improvisational'],
    stats: [['Luck', 99], ['Swordplay', 82], ['Sobriety', 18]],
    abilities: [
      ['compass', 'The Compass', 'Points to your heart’s desire — handle with existential care.'],
      ['ghost', 'Impossible Escapes', 'Has died, technically, more than once. It never sticks.'],
      ['brain', 'Silver-Tongued Parley', 'Talks his way past cannons, curses, and creditors.'],
    ],
    notes: [
      '“Why is the rum gone?” — a question he asks daily, of everyone.',
      'The dreadlock beads are trophies from nine seas and one kraken.',
    ],
    anims: ['Sea-Legs Sway', 'Compass Check', 'Parley'],
    thoughts: ['Compass points to shipping.', 'Full sails ahead, captain.', 'Keep your eyes on the horizon.'],
  },
  superman: {
    id: 'superman',
    appThemeName: 'Superman',
    label: 'Superman',
    name: 'Metropolis Sun',
    world: 'Superman',
    charName: 'Superman',
    role: 'The Man of Steel',
    ui: { acc: '#3d6bff', acc2: '#ffd23d' },
    three: { bg: 0x0e1830, fog: 0x14224a, fogD: 0.03, key: 0xfff3d0, rim: 0x3d6bff, accent: 0xffd23d },
    particle: { mode: 'dust', color: 0xffe08a, size: 0.05 },
    desc: 'Kal-El of Krypton, raised on Kansas sunlight and decent values. Every cell is a solar battery; every choice is a promise. He can hear a heartbeat across a city and catch a falling plane like a bouquet — and still stops to help with the small things.',
    traits: ['Hopeful', 'Gentle', 'Unbreakable', 'Humble'],
    stats: [['Strength', 100], ['Hope', 98], ['Kryptonite', 2]],
    abilities: [
      ['sun', 'Solar Flight', 'Defies gravity politely; Mach 4 without spilling your coffee.'],
      ['flame', 'Heat Vision', 'Twin beams calibrated from welding-precise to sunrise-hot.'],
      ['shield', 'Invulnerability', 'Cells charged by a yellow sun; nothing short of a green rock sticks.'],
    ],
    notes: [
      'The cape is Kryptonian ceremonial cloth — it survived the planet.',
      'The curl is structural. Reporters have tried to interview it.',
    ],
    anims: ['Heroic Stance', 'Hover', 'Heat Vision'],
    thoughts: ['Up, up, and deploy!', 'Solar batteries at 100%.', 'Ready to save the sprint.'],
  },
  hawkins: {
    id: 'hawkins',
    appThemeName: 'Stranger Things',
    label: 'Hawkins',
    name: 'Hawkins ’85',
    world: 'Stranger Things',
    charName: 'Steve Harrington',
    role: 'The Babysitter',
    ui: { acc: '#ff2e63', acc2: '#b06bff' },
    three: { bg: 0x140812, fog: 0x1e0a1a, fogD: 0.055, key: 0xffc9d9, rim: 0xff2e63, accent: 0xb06bff },
    particle: { mode: 'spore', color: 0xd9a0ff, size: 0.06 },
    desc: 'King Steve of Hawkins High, scooper of Ahoy, and — against every prediction of his own hair — the best babysitter in Indiana. Armed with a nail-studded bat, a walkie with a two-mile range, and four puffs of Farrah Fawcett spray, he stands between the kids and the Upside Down.',
    traits: ['Loyal', 'Protective', 'Charming', 'Brave-ish'],
    stats: [['Bat Swing', 88], ['Hair Volume', 97], ['Kid Survival', 100]],
    abilities: [
      ['bat', 'The Nail Bat', 'Louisville Slugger + eight nails = demogorgon deterrent.'],
      ['radio', 'Walkie Check', 'Channel 11, range 2 miles. “Code red” means run.'],
      ['heart', 'Babysitter Instinct', 'Six kids, zero losses. The man is a wall of hairspray and heart.'],
    ],
    notes: [
      'The Scoops Ahoy uniform is polyester. The courage is not.',
      'He has been knocked unconscious 14 times. He keeps count.',
    ],
    anims: ['Scoop Idle', 'Bat at the Ready', 'Walkie Check'],
    thoughts: ['Hawkins status: all clear.', 'Channel 11 — ready to ship.', 'Friends never miss deadlines.'],
  },
};
