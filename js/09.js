
/* v108: WORLD CAMPAIGN MAPS. Every world has its own route map: a graph of battles with its own generals, branching routes, shortcuts, a hidden vault and FOG OF WAR. Fog rules: the start node is open; a node is OPEN once a neighbour is cleared; the ring beyond that shows as "?" (scouted, not playable); everything further stays hidden. A hidden vault only appears when you earn 3 stars on a node next to it. The Gate needs ANY neighbouring route general (or shortcut) cleared; the Supreme General needs the Gate. Battles reuse the Conquest engine through cf.ev (free of Conquest tickets). State: PRO.wm[worldId] = {s:{nodeId:stars}, d:1 when conquered, seen}. Retune: WMAPS data, TIER/base, rewards in wmEnd. */
(function(){
const NAMES=['KIRABEL','ASANTIX','IMRANTEP','ELIJAHNOR','KIRABAX','ASANTOR','IMRANAX','ELIJAKOS','KIRABTEP','ASANTEL','IMRANOS','ELIJARIX','KIRABOR','ASANTUN','IMRANDAR','ELIJAHEM','KIRABUS','ASANTOS','IMRANEL','ELIJAMOS'],GIRL=['NANOZI','NAMUDDU'];
const TRD={ambush:f=>`${f} — starts 10 points ahead and gets a full set of swings in the shield phase.`,sand:f=>`${f} — your temperature hint vanishes every 3rd round, even inside the Boss Duel (there your hot/cold hint is buried every other exchange).`,raid:f=>`${f} — every round won steals 3 of your points, and in the Boss Duel he heals half of every hit he lands.`};
const G_=(name,short,tr,fl,pers)=>({name,short,tr,trd:TRD[tr](fl),pers});
const WMAPS={
roman:{e:'🏛️',title:'THE IMPERIAL FRONTIER',tag:'Two roads, one river and a palace at the end of both.',a:'#ffd27a',b:'#4a1410',base:0,pe:['Calculator','Psycho'],tt:['SCOUT','LEGIONARY','RAIDER','SENTRY','CENTURION'],
 w:['🏛️ The frontier holds.','🏛️ Back to your camp!','🏛️ Rome does not bend.'],l:['🏛️ A skirmish lost, nothing more.','🏛️ You will not pass twice.','🏛️ Impressive, soldier.'],
 gen:{A:G_('WARLORD ASANTIKOS','ASANTIKOS','ambush','Northern ambush','Calculator'),B:G_('QUEEN NANOZI','NANOZI','raid','Corsair raid','Gambler'),Z:G_('EMPEROR KIRABITRAX','KIRABITRAX','sand','Palace dust','Prime')},
 n:'s:Castra Prima:2:0:s;n1:Northern Road:.5:1:b;n2:Pine Forest:.5:2:b;n3:Frost Palisade:.5:3:e;ng:Asantikos’ Hold:.5:4:gA;s1:Coast Road:3.5:1:b;s2:Harbor Quarter:3.5:2:b;s3:Smuggler’s Cove:3.5:3:e;sg:Nanozi’s Port:3.5:4:gB;ford:River Ford:2:2:b;hoard:Buried Hoard:2:4:x;gate:Triumphal Arch:2:5:k;boss:Imperial Palace:2:6:z',
 g:'s-n1 s-s1 s-ford n1-n2 n2-n3 n3-ng s1-s2 s2-s3 s3-sg n2-ford s2-ford n3-hoard s3-hoard ng-gate sg-gate gate-boss'},
cyber:{e:'🌃',title:'THE DATA SPIRE',tag:'Rooftops above, tunnels below. Jack in and climb.',a:'#19f2ff',b:'#0a1a3a',base:0,pe:['Prime','Calculator'],tt:['RUNNER','HACKER','OPERATOR','DECKER','SPECIALIST'],
 w:['🌃 Access denied.','🌃 Connection lost, runner.','🌃 The grid always wins.'],l:['🌃 Firewall breached…','🌃 Rebooting… you got lucky.','🌃 Error 404: my pride.'],
 gen:{A:G_('DIRECTOR ASANT-9','ASANT','ambush','Zero-day ambush','Calculator'),B:G_('ROGUE AI IMRANOID','IMRANOID','sand','Signal jammer','Psycho'),Z:G_('OVERLORD KIRABYTE','KIRABYTE','raid','Data siphon','Prime')},
 n:'s:Login Plaza:2:0:s;jack:Jack-in Node:2:1:b;r1:Neon Rooftops:.5:1:b;u1:Subway Hub:3.5:1:b;r2:Skybridge:.5:2:b;u2:Black Market:3.5:2:b;r3:Antenna Farm:.5:3:e;u3:Server Cellar:3.5:3:e;vault:Cold Storage:2:3:x;rg:Asant-9’s Penthouse:.5:4:gA;ug:Imranoid’s Core:3.5:4:gB;gate:The Firewall:2:5:k;boss:Spire Core:2:6:z',
 g:'s-r1 s-u1 s-jack jack-r2 jack-u2 r1-r2 u1-u2 r2-r3 u2-u3 r3-vault u3-vault r3-rg u3-ug rg-gate ug-gate gate-boss'},
samurai:{e:'⛩️',title:'THE TOKAIDO ROAD',tag:'Mountain, bamboo or river. Every road ends at the Shogun’s keep.',a:'#ff5a6a',b:'#3a0a14',base:1,pe:['Psycho','Calculator'],tt:['ASHIGARU','RONIN','ARCHER','MONK','SAMURAI'],
 w:['⛩️ Your blade is too slow.','⛩️ Dishonour upon you.','⛩️ The road ends here.'],l:['⛩️ A worthy strike…','⛩️ I yield, for now.','⛩️ Well fought, traveller.'],
 gen:{A:G_('ASANTOMARU THE IRON HAND','ASANTOMARU','ambush','Mountain ambush','Calculator'),B:G_('LADY NAMUDDU OF THE RIVER','NAMUDDU','sand','River mist','Psycho'),Z:G_('SHOGUN KIRABODORA','KIRABODORA','raid','Tyrant’s tax','Prime')},
 n:'s:Edo Gate:2:0:s;mp1:Cedar Steps:.4:1:b;mp2:Mist Shrine:.4:2:b;mp3:Cliff Fortress:.4:3:e;mg:Asantomaru’s Dojo:.4:4:gA;bf1:Bamboo Maze:2:1:b;bf2:Lantern Clearing:2:2:e;vault:Hidden Dojo:2:3:x;rv1:Fisher’s Landing:3.6:1:b;rv2:Stone Bridge:3.6:2:b;rv3:Tea House Raid:3.6:3:e;rg:Namuddu’s Pagoda:3.6:4:gB;gate:Castle Moat:2:5:k;keep:Inner Keep:2:6:b;boss:Shogun’s Throne:2:7:z',
 g:'s-mp1 s-bf1 s-rv1 mp1-mp2 mp2-mp3 mp3-mg bf1-bf2 bf2-mp2 bf2-rv2 rv1-rv2 rv2-rv3 rv3-rg bf2-vault mg-gate rg-gate gate-keep keep-boss'},
ice:{e:'🏔️',title:'THE FROZEN FJORDS',tag:'The glacier is long. The longships are fast. Neither is safe.',a:'#8fe0ff',b:'#0a2a4a',base:0,pe:['Gambler','Calculator'],tt:['RAIDER','SHIELD-MAIDEN','BERSERKER','SKALD','HUSCARL'],
 w:['🏔️ The cold takes you.','🏔️ Skål, weakling!','🏔️ Valhalla is not for you.'],l:['🏔️ A good fight, outlander.','🏔️ The frost spares you.','🏔️ Odin watches.'],
 gen:{A:G_('JARL ELIJASKJOLD','ELIJASKJOLD','ambush','Shieldwall ambush','Calculator'),B:G_('SEA-WITCH NANOZI','NANOZI','raid','Tidal plunder','Gambler'),Z:G_('FROST KING IMRANTHOR','IMRANTHOR','sand','Blizzard','Prime')},
 n:'s:Harbor of Ice:2:0:s;g1:Snowline Camp:.5:1:b;g2:Crevasse Trail:.5:2:b;g3:Frozen Falls:.5:3:e;g4:Giant’s Ladder:.5:4:e;gg:Elijaskjold’s Hall:.5:5:gA;ib:Frost Bridge:2:1:b;l1:Longship Dock:3.5:1:b;l2:Floe Run:3.5:2:e;lg:Nanozi’s Ice Keep:3.5:3:gB:5;cave:Rune Cave:2:3:x;gate:The Frozen Gate:2:6:k;boss:Imranthor’s Throne:2:7:z',
 g:'s-g1 s-ib s-l1 g1-g2 g2-g3 g3-g4 g4-gg ib-g2 ib-l2 l1-l2 l2-lg g3-cave l2-cave gg-gate lg-gate gate-boss'},
buganda:{e:'🥁',title:'THE ROAD TO MENGO',tag:'Lake, hills or forest. Three generals guard the royal hill.',a:'#f2c94c',b:'#3a2a06',base:0,pe:['Calculator','Gambler'],tt:['SCOUT','SPEARMAN','DRUMMER','ARCHER','WARRIOR'],
 w:['🥁 The drums are against you.','🥁 Go home, stranger.','🥁 Mengo stands tall.'],l:['🥁 The drums fall silent…','🥁 A strong arm, stranger.','🥁 You may pass, this time.'],
 gen:{A:G_('ADMIRAL MUWANGUZI','MUWANGUZI','raid','Lake plunder','Gambler'),B:G_('OMUTAKA NALUMOSO','NALUMOSO','ambush','Hillside ambush','Calculator'),C:G_('LADY NAMAGANDA','NAMAGANDA','sand','Canopy shade','Psycho'),Z:G_('THE DRUM KING KIBUUKA','KIBUUKA','raid','Royal tribute','Prime')},
 n:'s:Kampala Crossroads:2:0:s;l1:Lakeshore Market:.3:1:b;l2:Ssese Ferry:.3:2:b;lg:Muwanguzi’s Fleet:.3:3:gA;h1:Banana Terraces:2:1:b;h2:Drum Hill:2:2:e;hg:Nalumoso’s Fort:2:3:gB;f1:Mabira Edge:3.7:1:b;f2:Canopy Trail:3.7:2:b;fg:Namaganda’s Thicket:3.7:3:gC;vault:Hidden Shrine:3.9:4:x;gate:Mengo Gate:2:5:k;court:Lubiri Courtyard:2:6:b;boss:The Drum Throne:2:7:z',
 g:'s-l1 s-h1 s-f1 l1-l2 h1-h2 f1-f2 l2-h2 h2-f2 l2-lg h2-hg f2-fg fg-vault hg-vault lg-gate hg-gate fg-gate gate-court court-boss'},
gold:{e:'🐪',title:'THE SPICE ROAD',tag:'Circle the hidden oasis east or west, then storm the golden palace.',a:'#ffc83a',b:'#3a2300',base:1,pe:['Gambler','Psycho'],tt:['NOMAD','CARAVANEER','BANDIT','SCRIBE','GUARD'],
 w:['🐪 The desert buries you.','🐪 The sands are cruel.','🐪 Turn back, traveller.'],l:['🐪 A fair wind, friend.','🐪 The dunes favour you today.','🐪 Even the sun yields.'],
 gen:{A:G_('EMIR ELIJAKHAN','ELIJAKHAN','sand','Dune storm','Psycho'),B:G_('CARAVAN-MASTER IMRAZIZ','IMRAZIZ','raid','Toll collector','Gambler'),Z:G_('SULTAN KIRABUDDIN','KIRABUDDIN','ambush','Palace guard','Prime')},
 n:'s:Port of Dhows:2:0:s;w1:Dune Sea Edge:.3:1:b;w2:Mirage Wells:.3:2:b;w3:Scorpion Pass:.3:3:e;wg:Elijakhan’s Tent:.9:4:gA;e1:Spice Bazaar:3.7:1:b;e2:Caravanserai:3.7:2:b;e3:Bandit Canyon:3.7:3:e;eg:Imraziz’s Oasis Fort:3.1:4:gB;oasis:The Hidden Oasis:2:3:x;gate:The Golden Gate:2:5:k;court:Palace Court:2:6:b;boss:The Golden Palace:2:7:z',
 g:'s-w1 s-e1 w1-e1 w1-w2 e1-e2 w2-w3 e2-e3 w3-wg e3-eg w2-oasis e2-oasis w3-oasis e3-oasis wg-gate eg-gate gate-court court-boss'},
astral:{e:'🌌',title:'THE STARWAY',tag:'Chart a route through moons and storms to the Zenith.',a:'#b9a6ff',b:'#1a1450',base:2,pe:['Prime','Psycho'],tt:['CADET','PILOT','NAVIGATOR','CORSAIR','WARDEN'],
 w:['🌌 Lost in the void, groundling.','🌌 Your orbit decays.','🌌 The stars look away.'],l:['🌌 A bright trajectory…','🌌 Your star rises, for now.','🌌 Gravity favours you.'],
 gen:{A:G_('COMMODORE ASANTARA','ASANTARA','ambush','Moonshade','Calculator'),B:G_('QUASAR-LORD IMRANOVA','IMRANOVA','raid','Solar flare','Psycho'),Z:G_('ASTRARCH KIRABNOVA','KIRABNOVA','sand','Event horizon','Prime')},
 n:'dock:Launch Dock:2:0:s;ag:Asteroid Gate:2:1:b;m1:Moonrise Quay:.6:1:b;c1:Comet Tail:3.4:1:b;drift:Drifting Station:2:2:e;m2:Crater Fields:0:2:b;c2:Ice Belt:4:2:b;m3:Lunar Relay:.6:3:e;c3:Ion Storm:3.4:3:e;vault:Singularity Vault:2:3:x;mg:Asantara’s Observatory:.6:4:gA;cg:Imranova’s Flagship:3.4:4:gB;gate:Zenith Gate:2:5:k;court:Starlit Court:2:6:b;boss:The Zenith Throne:2:7:z',
 g:'dock-ag dock-m1 dock-c1 ag-drift m1-m2 c1-c2 drift-m2 drift-c2 drift-vault m2-m3 c2-c3 m3-mg c3-cg m3-vault c3-vault mg-gate cg-gate gate-court court-boss'},
atlantis:{e:'🔱',title:'THE DESCENT',tag:'Three currents sink toward the Deep. The trench is fastest, and deadliest.',a:'#6ccbf8',b:'#062a52',base:2,pe:['Psycho','Prime'],tt:['MINNOW','DIVER','REEF GUARD','TIDECALLER','TRIDENT KNIGHT'],
 w:['🔱 The deep claims you.','🔱 Sink, landwalker.','🔱 The tide turns on you.'],l:['🔱 A strong current…','🔱 The sea lets you pass.','🔱 Even the deep yields.'],
 gen:{A:G_('TIDECALLER ELIJANEUS','ELIJANEUS','ambush','Riptide ambush','Calculator'),B:G_('REEF-LORD IMRANKORAL','IMRANKORAL','raid','Coral plunder','Gambler'),Z:G_('ABYSSAL REGENT KIRABATHOS','KIRABATHOS','sand','Crushing dark','Prime')},
 n:'s0:Surface Gate:2:0:s;k1:Kelp Shallows:.5:1:b;t1:Trench Mouth:2:1:b;w1:Wreck Shallows:3.5:1:b;k2:Glow Grove:0:2:b;t2:Brine Chasm:2:2:b;w2:Sunken Galleon:4:2:b;k3:Reef Maze:.5:3:e;t3:Pressure Vent:2:3:e;w3:Bone Reef:3.5:3:e;t4:Abyssal Rift:2:4:e:6;kg:Elijaneus’ Pearl Court:.5:4:gA;wg:Imrankoral’s Citadel:3.5:4:gB;vault:Lost Treasury:3.3:5.2:x;deep:The Deep Gate:2:6:k;boss:The Sunken Throne:2:7:z',
 g:'s0-k1 s0-t1 s0-w1 k1-k2 t1-t2 w1-w2 k2-t2 t2-w2 k2-k3 t2-t3 w2-w3 k3-t3 t3-w3 t3-t4 k3-kg w3-wg t4-vault wg-vault kg-deep wg-deep t4-deep deep-boss'},
 elementa:{e:'⚛️',title:'THE FIRST REACTION',tag:'Three compounds react at once. The crystal chamber burns hottest, and is the most unstable.',a:'#f78fff',b:'#3b0b37',base:2,pe:['Psycho','Prime'],tt:['ASSISTANT','TECHNICIAN','ANALYST','CHEMIST','LAB MASTER'],
 w:['⚛️ The reaction fizzles out.','⚛️ Back to the textbook, amateur.','⚛️ Your solution is unstable.'],l:['⚛️ A clean result…','⚛️ The formula holds. This time.','⚛️ Even the lab yields.'],
 gen:{A:G_('ANALYST ELIJANON','ELIJANON','ambush','Catalyst trap','Calculator'),B:G_('REACTOR-LORD IMRANIDE','IMRANIDE','raid','Chain reaction','Gambler'),Z:G_('MASTER ALCHEMIST KIRABITE','KIRABITE','sand','Critical mass','Prime')},
 n:'s0:Lab Gate:2:0:s;k1:Alkali Shore:.5:1:b;t1:Halogen Spring:2:1:b;w1:Noble Garden:3.5:1:b;k2:Sodium Cove:0:2:b;t2:Chlorine Vent:2:2:b;w2:Argon Grove:4:2:b;k3:Lithium Flats:.5:3:e;t3:Bromine Pools:2:3:e;w3:Neon Gallery:3.5:3:e;t4:Fluorine Rift:2:4:e:6;kg:Elijanon’s Cryo Lab:.5:4:gA;wg:Imranide’s Reactor:3.5:4:gB;vault:The Sealed Archive:3.3:5.2:x;deep:The Periodic Gate:2:6:k;boss:The Crystal Throne:2:7:z',
 g:'s0-k1 s0-t1 s0-w1 k1-k2 t1-t2 w1-w2 k2-t2 t2-w2 k2-k3 t2-t3 w2-w3 k3-t3 t3-w3 t3-t4 k3-kg w3-wg t4-vault wg-vault kg-deep wg-deep t4-deep deep-boss'},
 jungle:{e:'🌴',title:'THE FIRST ROLL',tag:'The board is open and the dice are rolling. The Quicksand Swamp is the deadliest square on it.',a:'#7fe08a',b:'#06301a',base:2,pe:['Psycho','Prime'],tt:['TOURIST','SCOUT','TRACKER','RANGER','JUNGLE MASTER'],
 w:['🌴 The jungle swallows you whole.','🌴 The drums say: try again, tourist.','🌴 The vines pull you back.'],l:['🌴 A lucky roll…','🌴 The board lets you pass. This time.','🌴 Even the jungle bows.'],
 gen:{A:G_('RANGER SIMBALO','SIMBALO','ambush','Vine trap','Calculator'),B:G_('BEAST-LORD FARUNDI','FARUNDI','raid','Stampede charge','Gambler'),Z:G_('JAGUAR KING CHUIMBA','CHUIMBA','sand','Wild roll','Prime')},
 n:'s0:Landing Clearing:2:0:s;k1:Vine Trail:.5:1:b;t1:Baboon Canyon:2:1:b;w1:Drum Village:3.5:1:b;k2:Mud Flats:0:2:b;t2:Rapids Crossing:2:2:b;w2:Bamboo Maze:4:2:b;k3:Spider Caves:.5:3:e;t3:Monsoon Ridge:2:3:e;w3:Stampede Plains:3.5:3:e;t4:Quicksand Swamp:2:4:e:6;kg:Simbalo’s Lookout:.5:4:gA;wg:Farundi’s Herd Ground:3.5:4:gB;vault:The Buried Board:3.3:5.2:x;deep:The Temple Gate:2:6:k;boss:The Jaguar Throne:2:7:z',
 g:'s0-k1 s0-t1 s0-w1 k1-k2 t1-t2 w1-w2 k2-t2 t2-w2 k2-k3 t2-t3 w2-w3 k3-t3 t3-w3 t3-t4 k3-kg w3-wg t4-vault wg-vault kg-deep wg-deep t4-deep deep-boss'}};

/* v117: REGIONS & ROAD STYLES. Every world now holds a list of regions (a new one each month). Region 0 is the original map above; later regions live in WREG[world]. To ship a new region, add one object to WREG[world] with rel:'YYYY-MM' (it appears on that month, shown as a teaser before). Fields: t title, tag, sty road style (see STY), rel, nm 13 place names in the order of TPN, ga/gb/gz = route general A, B and the supreme general as [name, short, trait(ambush|sand|raid), flavour, personality]. Optional n/g replace the template graph with a custom one (same format as WMAPS). Progress: region 0 = PRO.wm[world] (old saves untouched), region k = PRO.wm[world+'~'+k]; energy bars are shared by the whole world. Conquering a region opens the next. */
const STY={classic:['🗺️','CLASSIC ROAD','Standard rules.',{}],sprint:['⚡','SPRINT ROAD','Guess timer −40% and points +25% in every battle. Coins ×1.25.',{mut:'rush',tm:.85,cm:1.25}],siege:['🏰','SIEGE ROAD','Foes start 6 points ahead but you get 1 extra attempt. Coins ×1.25.',{hd:6,a:1,cm:1.25}],primes:['🧮','PRIME ROAD','Every secret is a prime number. Coins ×1.25.',{mut:'primes',cm:1.25}],iron:['🛡️','IRON ROAD','One fewer attempt and points +50%. Coins ×1.5.',{mut:'lean',cm:1.5}],jackpot:['🎰','JACKPOT ROAD','Special rounds twice as common. Coins ×1.25.',{mut:'jack',cm:1.25}]};
const TPN='s:{0}:2:0:s;a1:{1}:.5:1:b;a2:{2}:.5:2:b;a3:{3}:.5:3:e;ag:{4}:.5:4:gA;b1:{5}:3.5:1:b;b2:{6}:3.5:2:b;b3:{7}:3.5:3:e;bg:{8}:3.5:4:gB;mid:{9}:2:2:b;vault:{10}:2:4:x;gate:{11}:2:5:k;boss:{12}:2:6:z',TPG='s-a1 s-b1 s-mid a1-a2 a2-a3 a3-ag b1-b2 b2-b3 b3-bg a2-mid b2-mid a3-vault b3-vault ag-gate bg-gate gate-boss';
const WREG={
roman:[{t:'THE BRITANNIA MARCH',fm:'rising',tag:'Fog, rain and a wall to break. Rome pushes north.',sty:'siege',rel:'2026-11',nm:['Dover Landing','Chalk Cliffs','Druid Grove','Misty Moor','Asantorix’s Hillfort','Fenland Causeway','Peat Bog','Stone Circle','Nanobriga’s Crannog','Old Roman Road','Druid Treasure','Hadrian’s Wall','Highland Throne'],ga:['WARLORD ASANTORIX','ASANTORIX','ambush','Hillfort ambush','Calculator'],gb:['QUEEN NANOBRIGA','NANOBRIGA','raid','Fenland raid','Gambler'],gz:['HIGH KING KIRABORIX','KIRABORIX','sand','Highland fog','Prime']}],
cyber:[{t:'THE NEON UNDERGROUND',fm:'rhythm',tag:'Beneath the Spire the old network still hums. Go dark.',sty:'sprint',rel:'2026-11',nm:['Dead Drop','Static Alley','Pirate Relay','Ghost Terminal','Asant-X’s Backdoor','Sewer Grid','Dark Market','Burnt Mainframe','Nanozi’s Botnet','Patch Tunnel','Black ICE Vault','The Kill Switch','Root Access'],ga:['GHOST ASANT-X','ASANT-X','sand','Static fog','Psycho'],gb:['WORM QUEEN NANOZI','NANOZI','raid','Credit drain','Gambler'],gz:['ARCHITECT KIRABYTE ZERO','KIRABYTE ZERO','ambush','Backdoor ambush','Prime']}],
samurai:[{t:'THE SNOW PROVINCE',fm:'closing',tag:'Winter closes the passes. Only the bold cross them.',sty:'siege',rel:'2026-11',nm:['Frozen Torii','Pine Ridge','Ice Waterfall','Wolf Pass','Asantoryu’s Lodge','Hot Spring Trail','Sake Cellar','Snow Temple','Nanozi’s Ice Garden','Hunters’ Path','Hidden Onsen','Winter Gate','Blizzard Castle'],ga:['ASANTORYU THE WOLF','ASANTORYU','ambush','Wolfpack ambush','Calculator'],gb:['SNOW LADY NANOZI','NANOZI','sand','Whiteout','Psycho'],gz:['DAIMYO KIRABOYUKI','KIRABOYUKI','raid','Winter levy','Prime']}],
ice:[{t:'THE EMBER ISLES',fm:'surge',tag:'Fire under ice. The longships sail into smoke.',sty:'iron',rel:'2026-11',nm:['Smoking Shore','Ash Beach','Lava Tubes','Cinder Ridge','Elijamurk’s Forge','Geyser Fields','Obsidian Quay','Sulphur Vents','Nanoflame’s Crater','Basalt Bridge','Dragon Hoard','Magma Gate','Fire Giant’s Throne'],ga:['FORGE-JARL ELIJAMURK','ELIJAMURK','raid','Forge tax','Calculator'],gb:['FIRE-WITCH NANOFLAME','NANOFLAME','ambush','Ember ambush','Gambler'],gz:['FIRE GIANT IMRANSURT','IMRANSURT','sand','Smoke screen','Prime']}],
buganda:[{t:'THE SOURCE OF THE NILE',fm:'surge',tag:'Follow the great river to where it is born.',sty:'jackpot',rel:'2026-11',nm:['Jinja Landing','Papyrus Marsh','Fishermen’s Camp','Bujagali Falls','Ssebunya’s Barge','Savannah Track','Elephant Crossing','Termite Hills','Nakato’s Lion Rock','Rainforest Path','Hidden Spring','Source Gate','The Nile Throne'],ga:['RIVER CHIEF SSEBUNYA','SSEBUNYA','raid','River toll','Gambler'],gb:['LION QUEEN NAKATO','NAKATO','ambush','Pride ambush','Psycho'],gz:['KING OF THE SOURCE WAISWA','WAISWA','sand','Mist of the falls','Prime']}],
gold:[{t:'THE SALT ROAD',fm:'rising',tag:'Past the oasis, the white desert. Every grain counts.',sty:'sprint',rel:'2026-11',nm:['Salt Gate','White Dunes','Mirror Flats','Bone Valley','Elijasalt’s Mine','Camel Fort','Trader’s Well','Glass Canyon','Namuddu’s Salt Citadel','Windy Track','Crystal Hoard','Gate of Glass','The Salt Sultan’s Hall'],ga:['MINE-LORD ELIJASALT','ELIJASALT','raid','Mine levy','Gambler'],gb:['SALT QUEEN NAMUDDU','NAMUDDU','sand','Glare','Psycho'],gz:['SALT SULTAN KIRABSAL','KIRABSAL','ambush','Guard of glass','Prime']}],
astral:[{t:'THE NEBULA REACH',fm:'rhythm',tag:'Colour storms and silent stars. Chart a path through the cloud.',sty:'primes',rel:'2026-11',nm:['Nebula Dock','Pink Cloud Lane','Pulsar Field','Dead Star Yard','Asantrion’s Lighthouse','Dust Ribbon','Wormhole Mouth','Graviton Ring','Imranebula’s Cruiser','Cosmic Bridge','Dark Matter Vault','The Reach Gate','The Nebula Throne'],ga:['LIGHTKEEPER ASANTRION','ASANTRION','sand','Cloud cover','Calculator'],gb:['NEBULA-LORD IMRANEBULA','IMRANEBULA','ambush','Dust ambush','Psycho'],gz:['ASTRARCH KIRABNEBULA','KIRABNEBULA','raid','Starlight tax','Prime']}],
atlantis:[{t:'THE SUNKEN ARCHIVE',fm:'closing',tag:'The drowned library knows every secret. Some of it bites.',sty:'jackpot',rel:'2026-11',nm:['Archive Steps','Scroll Reef','Inkwell Cave','Ghost Shelves','Elijarchon’s Study','Coral Stacks','Librarian’s Wreck','Pearl Reading Room','Imranscribe’s Annex','Current Stairwell','Forbidden Shelf','Archive Gate','The Grand Reading Hall'],ga:['ARCHIVIST ELIJARCHON','ELIJARCHON','sand','Ink cloud','Calculator'],gb:['SCRIBE-LORD IMRANSCRIBE','IMRANSCRIBE','raid','Overdue fines','Gambler'],gz:['CHIEF LIBRARIAN KIRABLIBRIS','KIRABLIBRIS','ambush','Silence','Prime']}],
 jungle:[{t:'THE LOST TEMPLE',fm:'closing',tag:'The temple older than the board itself. Every step is a trap, every trap has a drum.',sty:'jackpot',rel:'2026-11',nm:['Temple Steps','Moss Gallery','Drum Chamber','Snake Pit','Simbaru’s Shrine','Idol Hall','Rope Bridge','Golden Altar','Farunmo’s Court','Collapsing Stairs','Cursed Door','Inner Gate','The Jaguar Sanctum'],ga:['PRIEST SIMBARU','SIMBARU','sand','Falling stones','Calculator'],gb:['STAMPEDE-LORD FARUNMO','FARUNMO','raid','Trampling herd','Gambler'],gz:['JAGUAR EMPEROR CHUIRAX','CHUIRAX','ambush','Final roll','Prime']}]};

/* v117b: BATTLE FORMATS. A format is a rule that CHANGES as the match goes on (by round). Set fm:'key' on a region in WREG (or on WMAPS[world]); every non-boss round of its battles then calls FMT[key].r(round, base) which returns {hi,a,mut,sp,say}: new range ceiling, attempt change, mutator, special round, and a one-line announcement shown when the rule shifts. Add a key to FMT to make a new format. */
const FMT={
 rising:['📈','RISING TIDE','The range grows every round, and every 3rd round brings 1 more attempt.',(r,b)=>({hi:Math.min(100,Math.round(b.hi*(1+.2*(r-1)))),a:Math.floor((r-1)/3),say:r>1?'📈 The range widens to 1–'+Math.min(100,Math.round(b.hi*(1+.2*(r-1))))+'!':''})],
 closing:['🧱','CLOSING WALLS','Every 3rd round you lose 1 attempt (never below 2).',(r,b)=>({a:-Math.floor((r-1)/3),say:r>1&&(r-1)%3===0?'🧱 The walls close in: one fewer attempt!':''})],
 rhythm:['🥁','RHYTHM','Odd rounds: every secret is PRIME. Even rounds: BLITZ timer and +25% points.',(r,b)=>({mut:r%2?'primes':'rush',say:r>1?(r%2?'🥁 Prime beat: the secret is prime.':'🥁 Fast beat: blitz timer, +25% points!'):'🥁 Prime beat: the secret is prime.'})],
 surge:['🌊','SURGE','Every 3rd round is a Golden Spoils round (double points); every 5th is a Killing Ground (smaller range).',(r,b)=>({sp:r%5===0?'HOT_ZONE':r%3===0?'DOUBLE':'',say:r%5===0?'🌊 Killing Ground: a narrow range!':r%3===0?'🌊 SURGE: double points this round!':''})]};
function fmTurn(first){const c=G.cf,F=FMT[c.fmt];if(!F||G.boss)return;const D=G.D,r=F[3](G.round,{hi:D.hi,lo:D.lo});
 if(r.hi){G.hi=Math.max(G.lo+3,r.hi)}if(r.a)G.maxAtt=Math.max(2,G.maxAtt+r.a);if(r.mut)G.mut=r.mut;
 if(r.sp&&!G.special){G.special=r.sp;if(r.sp==='HOT_ZONE'){const span=Math.max(4,Math.floor((D.hi-D.lo)/3)),k=rnd(D.lo,D.hi);let lo=Math.max(D.lo,k-(span>>1)),hi=Math.min(D.hi,lo+span);lo=Math.max(D.lo,hi-span);G.lo=lo;G.hi=hi}}
 if(G.cur===0&&r.say&&G.fmS!==G.round){G.fmS=G.round;setTimeout(()=>{if(G&&!G.done)toast(`${F[0]} <b>${F[1]}</b><br><small>${r.say}</small>`)},350)}}
window.__fmt={turn:fmTurn};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],nowM=()=>new Date().toISOString().slice(0,7),monT=r=>MON[+r.slice(5)-1]+' '+r.slice(0,4);
const regList=id=>[null].concat(WREG[id]||[]);
const regOut=(id,i)=>!i||(WREG[id][i-1].rel||'0000-00')<=nowM();
function regW(id,i){if(!i)return WMAPS[id];const B=WMAPS[id],r=WREG[id][i-1],g=x=>G_(x[0],x[1],x[2],x[3],x[4]);
 return Object.assign({},B,{title:r.t,tag:r.tag,sty:r.sty||'classic',fm:r.fm||B.fm||'',base:Math.min(2,B.base+(i>1?1:0)),cm:(1+.2*(i-1))*(STY[r.sty||'classic'][3].cm||1),n:r.n||TPN.replace(/\{(\d+)\}/g,(_,k)=>r.nm[+k]),g:r.g||TPG,gen:{A:g(r.ga),B:g(r.gb),Z:g(r.gz)},ri:i})}
const rKey=(id,i)=>i?id+'~'+i:id;
/* ---- build ---- */
const wid=(typeof WID!=='undefined'&&WID&&WMAPS[WID])?WID:'roman',D0=WMAPS[wid];
const KIND={s:['🚩','Landing'],b:['⚔️','Battle'],e:['🔥','Elite'],g:['🎖️','Route general'],x:['💎','Hidden vault'],k:['🚪','Gate'],z:['👑','Supreme general']};
function build(id,ri){ri=ri||0;const W=regW(id,ri),N=W.n.split(';').map((s,i)=>{const p=s.split(':'),k=p[4];return{id:p[0],name:p[1],lane:+p[2],d:+p[3],kind:k[0]==='g'?'g':k,gen:k.length>1?k[1]:k==='z'?'Z':'',ed:p[5]?+p[5]:Math.floor(+p[3]),idx:i,adj:[]}}),by={};N.forEach(n=>by[n.id]=n);
 W.g.split(' ').forEach(e=>{const[a,b]=e.split('-');by[a].adj.push(b);by[b].adj.push(a)});
 const maxD=Math.max(...N.map(n=>n.d)),H=Math.round(maxD*84+150);N.forEach(n=>{n.x=Math.round(45+n.lane*67.5);n.y=Math.round(H-70-n.d*84)});
 const wi=Object.keys(WMAPS).indexOf(id);N.forEach(n=>{if(n.kind==='b'||n.kind==='e'||n.kind==='k'){const t=W.tt[(n.idx+wi)%5];n.foe=t+' '+(/MAIDEN|WITCH|LADY|QUEEN/.test(t)?GIRL[(n.idx+wi)%2]:NAMES[(n.idx*7+wi*3)%20])}else if(n.kind==='s'){n.foe='GATEKEEPER '+NAMES[(wi*3+1)%20]}else if(n.kind==='x'){n.foe='VAULT WARDEN '+NAMES[(wi*5+2)%20]}else n.foe=W.gen[n.gen].name});
 return{id,W,N,by,H,maxD,ri}}
const curR=()=>{const r=(PRO.wr&&PRO.wr[wid])||0,L=WREG[wid]||[];if(!r||r>L.length||!regOut(wid,r))return 0;for(let k=1;k<=r;k++)if(!((PRO.wm||{})[rKey(wid,k-1)]||{}).d)return k-1;return r};
let M=build(wid,curR());
const st=()=>{PRO.wm=PRO.wm||{};const k=rKey(wid,M.ri);return PRO.wm[k]||(PRO.wm[k]={s:{},d:0,seen:0})},wst=()=>{PRO.wm=PRO.wm||{};return PRO.wm[wid]||(PRO.wm[wid]={s:{},d:0,seen:0})};
const cl=id=>(st().s[id]||0)>0;
/* v111: UNPREDICTABLE MAPS. (1) The Gate needs stars on this map (half of the stars on offer before it), so winning alone stalls. (2) DAILY TWISTS: each day ~1 battle in 5 gets a twist, same for every player, rolled from the date. (3) SURPRISES: a strong clear can drop a treasure chest or open a SECRET PATH (a new edge, kept in PRO.wm[w].xe) that links to a battle further along. Max 3 surprises a day (PRO.wm[w].sd). */
/* v112: ENERGY. Every world map has 6 energy bars (PRO.wm[w].hp = {u: bars used, t: when the first was spent}). A battle costs 1 bar; 2 hours after the first bar was spent all 6 are back. Out of bars: wait, or pay HP_GEMS gems to refill. Charged in launch(), so Replay and Fight Again cost a bar too. v137: the bar (and the Conquest ticket) is refunded when the battle ends if you won the battle or at least one round (G.wins[0]>=1). */
const HP_MAX=6,HP_MS=72e5,HP_GEMS=3;
function hpS(){const q=wst();q.hp=q.hp||{u:0,t:0};if(q.hp.u>0&&Date.now()-q.hp.t>=HP_MS){q.hp.u=0;q.hp.t=0;q.hp.rf=1}return q.hp}
const hpLeft=()=>HP_MAX-hpS().u,hpWait=()=>{const h=hpS();return h.u?Math.max(0,h.t+HP_MS-Date.now()):0};
function hpTxt(){const m=Math.max(1,Math.ceil(hpWait()/6e4));return m>=60?Math.floor(m/60)+'h '+(m%60)+'m':m+'m'}
function hpUse(){const h=hpS();if(!h.u)h.t=Date.now();h.u++;LS.set('ms_pro',PRO);try{hpPaint()}catch(e){}}
function hpAsk(fn){const g=PRO.gems||0;if(g>=HP_GEMS&&confirm('❤️ No energy bars left on this map.\nThey all refill in '+hpTxt()+'.\n\nSpend '+HP_GEMS+' 💎 to refill all '+HP_MAX+' now?')){PRO.gems=g-HP_GEMS;const h=hpS();h.u=0;h.t=0;LS.set('ms_pro',PRO);hpPaint();fn();return}toast(`❤️ <b>Out of energy</b><br><small>All ${HP_MAX} bars refill in ${hpTxt()}${g<HP_GEMS?' · or spend '+HP_GEMS+' 💎 to refill':''}</small>`)}
const hpBars=()=>'<div class="hpb">'+Array.from({length:HP_MAX},(_,i)=>`<i class="${i<hpLeft()?'on':''}"></i>`).join('')+'</div>';
const hpInner=()=>`<span>❤️</span><div><b>ENERGY · ${hpLeft()}/${HP_MAX}</b>${hpBars()}<small>${hpWait()?'All bars refill in '+hpTxt():'Full · a battle costs 1 bar, refunded if you win a round'}</small></div>`;
const hpCard=()=>`<div class="wmG wmHp" id="wmHpC">${hpInner()}</div>`;
function hpPaint(){const c=$('#wmHpC');if(c)c.innerHTML=hpInner();wmTile()}
function hpNote(){const h=hpS();if(h.rf){h.rf=0;LS.set('ms_pro',PRO);toast(`❤️ <b>Energy refilled!</b><br><small>${HP_MAX} bars ready on ${esc(M.W.title)}</small>`)}}
setInterval(()=>{try{hpPaint();hpNote()}catch(e){}},20000);setTimeout(()=>{try{hpNote()}catch(e){}},5800);
window.__hp={left:hpLeft,use:hpUse,ask:hpAsk};
const TW={bounty:['💰','BOUNTY','Coins ×2 for stars won here today',2],storm:['⛈️','STORM','Guess timer −40%, points +25% · coins ×1.5',1.5],ambush:['🐺','AMBUSH','Foe starts 8 points ahead · coins ×1.75',1.75],curse:['☠️','CURSE','One fewer attempt · coins ×1.5 and +1 💎 on a win',1.5]};
function twOf(id){const r=mul(seed('wt'+today()+wid+id));if(r()>=.2)return'';const q=r();return q<.35?'bounty':q<.6?'storm':q<.85?'ambush':'curse'}
const tStars=()=>Object.values(st().s).reduce((a,b)=>a+b,0);
function gNeed(){const k=M.N.find(x=>x.kind==='k');return k?Math.round(1.5*M.N.filter(x=>x.kind!=='x'&&x.d<k.d).length):0}
function applyXE(){(st().xe||[]).forEach(e=>{const[a,b]=e.split('-'),A=M.by[a],B=M.by[b];if(A&&B){if(!A.adj.includes(b))A.adj.push(b);if(!B.adj.includes(a))B.adj.push(a)}})}
applyXE();
const edgeList=()=>M.W.g.split(' ').concat(st().xe||[]);
function newPath(n){const v=vis(),c=M.N.filter(x=>(x.kind==='b'||x.kind==='e')&&x.id!==n.id&&!n.adj.includes(x.id)&&!cl(x.id)&&v[x.id]!=='a'&&x.d>=n.d-1&&x.d<=n.d+2);if(!c.length)return'';
 const x=c[Math.floor(Math.random()*c.length)],q=st();q.xe=(q.xe||[]).concat(n.id+'-'+x.id);applyXE();return `<br>🧭 <b>Secret path!</b> A hidden trail links ${esc(n.name)} to <b>${esc(x.name)}</b>`}
function wmSurprise(n,stars,gain){const q=st();if(!gain)return'';const t=today();q.sd=q.sd&&q.sd.d===t?q.sd:{d:t,n:0};if(q.sd.n>=3)return'';if(Math.random()>[0,.12,.25,.45][stars])return'';q.sd.n++;
 if(Math.random()<.4){const e=newPath(n);if(e)return e}
 const d=Math.max(1,n.ed),c=cx(150+90*d),g=Math.random()<.3?1:0;PRO.gold+=c;if(g)gems(1,'Treasure chest');return `<br>🎁 <b>Treasure chest!</b> +${c} 💰${g?' · +1 💎':''}`}
function vis(){const S=st().s,v={};M.N.forEach(n=>{if((S[n.id]||0)>0)v[n.id]='c'});
 M.N.forEach(n=>{if(v[n.id])return;if(n.kind==='x'){if(n.adj.some(a=>(S[a]||0)>=3))v[n.id]='a';return}if(n.kind==='s'||n.adj.some(a=>(S[a]||0)>0))v[n.id]=(n.kind==='k'&&tStars()<gNeed())?'l':'a'});
 M.N.forEach(n=>{if(v[n.id]||n.kind==='x')return;if(n.adj.some(a=>v[a]==='a'))v[n.id]='s'});return v}
/* ---- node parameters ---- */
const TIERS=['Easy','Medium','Hard'],MUTS=['jack','rush','primes','lean'];
function par0(n){const W=M.W,base=W.base,d=n.ed,ti=Math.min(2,base+(d>=2?1:0)+(d>=5?1:0)),k=n.kind,boss=k==='g'||k==='z',gn=boss?W.gen[n.gen]:null;
 const t=Math.round(18+5*d+4*base+(k==='e'?6:k==='g'?12:k==='z'?30:k==='k'?8:k==='x'?14:0)),hi=Math.min(100,k==='z'?100:10+12*d+8*base+(boss?10:0));
 const mut=k==='z'?'armor':k==='e'||k==='g'||k==='x'?MUTS[(n.idx+wid.length)%4]:k==='k'?'lean':'';
 const head=k==='z'&&gn.tr==='ambush'?20:boss&&gn.tr==='ambush'?10:k==='e'?5:k==='x'?8:0,a=k==='x'||k==='z'||(boss&&d>=4)?-1:0;
 const g=n.idx%3,ob=g===0?['blaze',d<3?2:d<6?3:4]:g===1?['lead',Math.max(5,Math.floor(t*.28))]:['clean',0];
 return{tier:TIERS[ti],t,hi,mut,head,a,ob,boss,gn,pers:boss?gn.pers:W.pe[n.idx%2],d}}
function stl(p,n){const y=STY[M.W.sty||'classic'][3],k=n.kind;if(!M.ri&&!y.mut)return p;if(M.ri)p.t+=3*M.ri;if(y.tm&&k!=='z')p.t=Math.round(p.t*y.tm);
 if(y.mut&&(k==='b'||k==='k'||k==='x'))p.mut=y.mut;if(y.hd&&(k==='b'||k==='e'))p.head+=y.hd;if(y.a&&!p.boss&&k!=='z')p.a=(p.a||0)+y.a;return p}
function par(n){const p=stl(par0(n),n),tw=(n.kind==='b'||n.kind==='e')?twOf(n.id):'';if(!tw)return p;p.tw=tw;if(tw==='storm')p.mut='rush';if(tw==='ambush')p.head+=8;if(tw==='curse')p.a=(p.a||0)-1;return p}
const OMK=['odd','even','prime','three','five','square','high','low'];
function omOf(n){if(!n||n.kind==='z')return'';const pm=par(n).mut;if(pm==='primes')return'prime';let h=7;const t=wid+'|'+M.ri+'|'+n.id;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return OMK[h%OMK.length]}
function wOpts(id){const n=M.by[id],p=par(n),W=M.W,D=Object.assign({},DIFF[p.tier],{name:W.title});D.hi=p.hi;if(p.a)D.att=Math.max(2,D.att+p.a);const z=n.kind==='z';
 return{mode:'AI',d:p.tier,m:'Camp',D,M:{t:p.t,time:MATCH.Camp.time,label:z?'SUPREME · '+p.gn.name:n.kind==='g'?'GENERAL · '+p.gn.name:n.name.toUpperCase()},pers:p.pers,names:[S.n1||'LEGIONARY',n.foe],
 cf:{k:'wm_'+rKey(wid,M.ri)+'_'+id,ev:1,eid:'wm',ri:0,ni:n.idx,ob:p.ob,rn:W.title,nn:n.name,boss:p.boss,fin:0,bn:p.boss?p.gn.name:'',bs:p.boss?p.gn.short:'',ly:z?1:0,mut:p.mut,fmt:W.fm||'',head:p.head,tr:p.boss?p.gn.tr:'',win:W.w,lose:W.l,wm:id,om:omOf(n)}}}
/* ---- rendering ---- */
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const wrap=s=>{if(s.length<=13)return[s];const w=s.split(' '),a=[];let c='';w.forEach(x=>{if((c+' '+x).trim().length>13&&c){a.push(c);c=x}else c=(c+' '+x).trim()});a.push(c);return a.slice(0,2)};
const vHint=x=>{if(x.kind==='x')return 0;const v=vis();return M.N.some(y=>y.kind==='x'&&x.adj.includes(y.id)&&!v[y.id])};
function mapSVG(){const v=vis(),S=st().s,H=M.H;let e='',n='',topY=H;
 M.N.forEach(x=>{if(v[x.id]&&x.y<topY)topY=x.y});topY=Math.max(0,topY-52);
 const xs=new Set(st().xe||[]);edgeList().forEach(ed=>{const[a,b]=ed.split('-'),A=M.by[a],B=M.by[b],sa=v[a],sb=v[b];if(!sa||!sb||(sa==='s'&&sb==='s'))return;const dim=sa==='s'||sb==='s',hot=sa==='c'&&sb==='c';
  e+=`<line class="wmE ${dim?'dim':''} ${hot?'hot':''} ${xs.has(ed)?'sec':''}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>`});
 M.N.forEach(x=>{const s=v[x.id];if(!s)return;const ic=s==='s'?'❓':s==='l'?'🔒':KIND[x.kind][0],so=S[x.id]||0,lab=s==='s'?[]:s==='l'?wrap(x.name).concat(['⭐ '+gNeed()]):wrap(x.name),big=x.kind==='z'||x.kind==='g',tw=(s==='a'||s==='c')&&(x.kind==='b'||x.kind==='e')?twOf(x.id):'';
  n+=`<g class="wmN wm-${s} k-${x.kind}" data-wn="${x.id}" transform="translate(${x.x},${x.y})"><circle class="b" r="${big?28:24}"/><text class="ic" y="7" style="font-size:${big?24:20}px">${ic}</text>`+
  lab.map((t,i)=>`<text class="lb" y="${(big?44:40)+i*11}">${esc(t)}</text>`).join('')+(so?`<text class="st" y="-${big?32:28}">${'⭐'.repeat(so)}</text>`:'')+(tw?`<text class="tw" x="20" y="-12">${TW[tw][0]}</text>`:'')+((s==='a'||s==='c')&&vHint(x)?`<text x="-21" y="-13" style="font-size:14px">🗝️</text>`:'')+((s==='a'||s==='c')&&omOf(x)?`<g class="wmO" transform="translate(${big?20:17},${big?20:17})"><rect x="-15" y="-7" width="30" height="13" rx="6.5"/><text y="2.6">${OM[omOf(x)][1]}</text></g>`:'')+`</g>`});
 const cloud=[[40,.3],[130,.55],[230,.2],[320,.6],[80,.8],[190,.9],[290,1.05]].map(([x,f],i)=>`<ellipse cx="${x}" cy="${Math.max(10,topY*f)}" rx="${62+i%3*10}" ry="${30+i%2*10}"/>`).join('');
 const fog=topY>20?`<defs><filter id="wmB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter><linearGradient id="wmG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--wb);stop-opacity:.97"/><stop offset=".78" style="stop-color:var(--wb);stop-opacity:.9"/><stop offset="1" style="stop-color:var(--wb);stop-opacity:0"/></linearGradient></defs><rect x="0" y="0" width="360" height="${topY+34}" fill="url(#wmG)"/><g class="wmFog" filter="url(#wmB)" fill="#dfe6f2" fill-opacity=".34">${cloud}</g><text class="wmQ" x="180" y="${Math.max(24,topY-8)}">🌫️ unexplored</text>`:'';
 return `<svg class="wmsvg" viewBox="0 0 360 ${H}" role="img" aria-label="${esc(M.W.title)} map">${e}${n}${fog}</svg>`}
function sums(){const S=st().s,v=vis(),tot=M.N.length,ex=M.N.filter(n=>(S[n.id]||0)>0).length,stars=Object.values(S).reduce((a,b)=>a+b,0),mx=tot*3;
 const gens=['A','B','C','Z'].filter(k=>M.W.gen[k]).map(k=>{const n=M.N.find(x=>x.gen===k);return{k,g:M.W.gen[k],done:n&&cl(n.id)}});return{tot,ex,stars,mx,gens,v}}
function wmUI(){const W=M.W,sc=$('#s-wmap');sc.dataset.w=wid;const s=sums(),WN=(WORLDS[wid]&&WORLDS[wid].n)||'';sc.style.setProperty('--wa',W.a);sc.style.setProperty('--wb',W.b);{const art=WORLDS[wid]&&WORLDS[wid].art;sc.style.setProperty('--bg',`url(img/${art?art+'_menu':'menu_bg'}.webp)`)}
 $('#wmKick').textContent=WN.split(' · ')[0].replace(/\s+/g,' ');$('#wmTitle').textContent=W.title;$('#wmSub').textContent=W.tag;
 $('#wmSum').innerHTML=`<div class="wmS"><b>🧭 ${s.ex}/${s.tot}</b><small>cleared</small></div><div class="wmS"><b>⭐ ${s.stars}/${s.mx}</b><small>stars</small></div><div class="wmS"><b>${st().d?'👑 YES':'🌫️ NO'}</b><small>conquered</small></div>`;
 $('#wmGen').innerHTML=s.gens.map(x=>`<div class="wmG ${x.done?'dn':''}"><span>${x.k==='Z'?'👑':'🎖️'}</span><div><b>${esc(x.g.name)}</b><small>${x.done?'defeated':x.k==='Z'?'Supreme general — waits beyond the Gate':'Route general'}</small></div></div>`).join('');
 {const v=vis(),tl=M.N.filter(x=>v[x.id]&&v[x.id]!=='s'&&v[x.id]!=='l'&&twOf(x.id)&&(x.kind==='b'||x.kind==='e')),gl=M.N.find(x=>x.kind==='k'&&v[x.id]==='l');
  $('#wmGen').innerHTML=regBar()+hpCard()+$('#wmGen').innerHTML+`<div class="wmG wmTw"><span>🎲</span><div><b>TODAY’S TWISTS</b><small>${tl.length?tl.map(x=>TW[twOf(x.id)][0]+' '+esc(x.name)).join(' · '):'Quiet day on your map'}</small></div></div>`+(()=>{const nv=M.N.filter(x=>x.kind==='x'&&!v[x.id]).length;return nv?`<div class="wmG wmTw"><span>🗝️</span><div><b>VAULT HINTS</b><small>${nv} hidden vault${nv>1?'s':''} still sealed. A 🗝️ on a battle means a vault sleeps next to it: earn ⭐⭐⭐ there to open it.</small></div></div>`:''})()+`<div class="wmG wmTw"><span>🔎</span><div><b>NUMBER OMENS</b><small>The little chip on a battle is a clue about its secrets: <b>ODD</b>, <b>EVEN</b>, <b>PRIME</b>, <b>×3</b> / <b>×5</b> (multiple), <b>n²</b> (square), <b>TOP</b> / <b>LOW</b> half. Tap the battle for the full clue.</small></div></div>`+(gl?`<div class="wmG wmTw"><span>🔒</span><div><b>THE GATE NEEDS ⭐ ${gNeed()}</b><small>You have ${tStars()}. Earn stars on any route.</small></div></div>`:'')}
 $('#wmBox').innerHTML=mapSVG();st().seen=1;LS.set('ms_pro',PRO);
 setTimeout(()=>{const a=$('#wmBox .wm-a');if(a&&a.scrollIntoView&&$('#s-wmap').classList.contains('on'))try{a.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}},160)}


/* v119: REGION MEDALS. Stars earned in a region (of 3 per node) give a medal: 🥉 77%, 🥈 90%, 🥇 97% (30/35/38 of a 39-star region, the same share in every region). Each new medal tier pays once per region (coins, gems from silver). Stored in PRO.wm[key].md. */
const MED=['','🥉','🥈','🥇'],MEDN=['','BRONZE','SILVER','GOLD'],MEDP=[0,30/39,35/39,38/39],MEDC=[0,300,800,2000],MEDG=[0,0,1,3];
const medNeed=(t,mx)=>Math.min(mx,Math.max(1,Math.ceil(mx*MEDP[t]-1e-9))),medOf=(n,mx)=>n>=medNeed(3,mx)?3:n>=medNeed(2,mx)?2:n>=medNeed(1,mx)?1:0;
function medTier(i){const q=(PRO.wm||{})[rKey(wid,i)];if(!q||!q.s)return 0;const mx=(i===M.ri?M:build(wid,i)).N.length*3;return medOf(Object.values(q.s).reduce((a,b)=>a+b,0),mx)}
function medLine(){const q=sums(),t=medTier(M.ri);return `${MED[t]||'🏅'} <b>${t?MEDN[t]+' medal':'No medal yet'}</b> — ${t<3?'next: '+MED[t+1]+' '+MEDN[t+1]+' at '+medNeed(t+1,q.mx)+' ⭐ (you have '+q.stars+'/'+q.mx+')':'every ⭐ in this region earned!'}`}
function nextReg(){const L=regList(wid),i=M.ri+1;if(i>=L.length)return'';return regOut(wid,i)?`<br>🗺️ <b>${esc(L[i].t)}</b> is now open!`:`<br>🗓️ Next region arrives <b>${monT(L[i].rel)}</b>`}
function regBar(){const L=regList(wid);if(L.length<2)return'';let c='',nx=0;
 L.forEach((r,i)=>{const on=i===M.ri,out=regOut(wid,i),prev=i?((PRO.wm||{})[rKey(wid,i-1)]||{}).d:1,dn=((PRO.wm||{})[rKey(wid,i)]||{}).d,ex=((PRO.wm||{})[rKey(wid,i)]||{}).s;
  if(!out){if(nx)return;nx=1;c+=`<button class="rgb" data-rg="${i}" disabled>🗓️ ${monT(r.rel)}</button>`;return}
  c+=`<button class="rgb ${on?'on':''}" data-rg="${i}">${dn?'👑':!prev?'🔒':ex?'':'✨'} ${i+1}${MED[medTier(i)]}</button>`});
 const y=STY[M.W.sty||'classic'];return `<div class="wmG wmRg"><div style="width:100%"><b>REGIONS · ${M.ri+1}/${L.length}</b><div class="rgrow">${c}</div><small>${medLine()}</small><small>${y[0]} <b>${y[1]}</b> — ${y[2]}</small>${M.W.fm&&FMT[M.W.fm]?`<small>${FMT[M.W.fm][0]} <b>${FMT[M.W.fm][1]}</b> — ${FMT[M.W.fm][2]}</small>`:''}</div></div>`}
function setReg(i){const L=regList(wid);if(i<0||i>=L.length)return;if(!regOut(wid,i)){toast(`🗓️ <b>Coming soon</b><br><small>${esc(L[i].t)} arrives ${monT(L[i].rel)}</small>`);return}
 if(i&&!((PRO.wm||{})[rKey(wid,i-1)]||{}).d){toast(`🔒 <b>${esc(L[i].t)}</b><br><small>Conquer ${esc(regW(wid,i-1).title)} first: beat its supreme general.</small>`);return}
 PRO.wr=PRO.wr||{};PRO.wr[wid]=i;LS.set('ms_pro',PRO);M=build(wid,i);applyXE();wmUI();wmTile();try{window.__wm.M=M}catch(e){}}
$('#wmGen').onclick=e=>{const b=e.target.closest('[data-rg]');if(!b)return;sfx('click');setReg(+b.dataset.rg)};
const TUT=[['🌫️','FOG OF WAR','Tap a glowing battle to fight it. Every win lights up the places next to it. ❓ spots are only scouted: clear a neighbour to open them. Earn ⭐⭐⭐ on a node to reveal hidden vaults, and the 🚪 Gate needs ⭐ stars.'],['🎲','TWISTS & SURPRISES','About 1 battle in 5 has a twist today: 💰 Bounty, ⛈️ Storm, 🐺 Ambush or ☠️ Curse. A strong clear can drop a 🎁 treasure chest or open a 🧭 secret path to a battle further along.'],['🗝️','VAULT HINTS','A 🗝️ on a battle means a hidden vault sleeps right next to it. Earn ⭐⭐⭐ on that battle (win · star goal · no powers) and the vault appears.'],['🔎','NUMBER OMENS','Every battle shows a small chip: ODD, EVEN, PRIME, ×3, ×5, n² (a square) or TOP / LOW half. It is a true clue: every secret in that battle obeys it, so use it to skip guesses. The final Supreme General has no omen.'],['❤️','ENERGY','Every battle costs 1 of your '+HP_MAX+' energy bars. All of them refill 2 hours after the first one was spent, or pay '+HP_GEMS+' 💎 to refill at once. Pick your fights.']];
let tutI=0;const tut=document.createElement('div');tut.className='pop';tut.id='wmTut';tut.style.zIndex=13;
tut.innerHTML='<div class="card" style="text-align:center;width:min(92%,340px)"><div id="wmTutE" style="font-size:3rem"></div><h2 id="wmTutH"></h2><div id="wmTutT" style="line-height:1.55;margin:6px 0 8px"></div><div class="tutd" id="wmTutD"></div><button id="wmTutN" style="width:100%"></button><button id="wmTutS" style="width:100%;margin-top:8px">SKIP</button></div>';
$('#app').appendChild(tut);
function tutPaint(){try{ARIS.tour(tutI,TUT.length,['wave','wow','happy','think','cheer'])}catch(e){}const t=TUT[tutI];$('#wmTutE').textContent=t[0];$('#wmTutH').textContent=t[1];$('#wmTutT').textContent=t[2];$('#wmTutD').innerHTML=TUT.map((_,i)=>`<i class="${i===tutI?'on':''}"></i>`).join('');$('#wmTutN').textContent=tutI<TUT.length-1?'NEXT ▶':'GOT IT'}
function tutEnd(){PRO.wmTut=1;LS.set('ms_pro',PRO);tut.classList.remove('on')}
$('#wmTutN').onclick=()=>{sfx('click');if(tutI<TUT.length-1){tutI++;tutPaint()}else tutEnd()};$('#wmTutS').onclick=()=>{sfx('click');tutEnd()};
function wmOpen(){wmUI();go('s-wmap');if(!PRO.wmTut)setTimeout(()=>{tutI=0;tutPaint();tut.classList.add('on')},450)}
/* ---- brief / battle ---- */
function wmBrief(id){const n=M.by[id],n0=n,v=vis()[id];if(v==='l'){toast(`🔒 <b>${esc(n0.name)}</b><br><small>The Gate needs ⭐ ${gNeed()} on this map (you have ${tStars()}). Replay battles for more stars or clear another route.</small>`);return}
 if(v==='s'||!v){toast('🌫️ <b>Fog</b><br><small>Clear a neighbouring node to reveal what hides here.</small>');return}
 const p=par(n),o=wOpts(id),D=o.D,c=o.cf,mu=p.mut&&MUT.find(m=>m[0]===p.mut),old=st().s[id]||0,W=M.W;camp.gr=null;camp.sel=null;camp.ev=null;camp.wmN=id;
 const L=[`${KIND[n.kind][0]} <b>${KIND[n.kind][1]}</b>${n.kind==='x'?' — a hidden stash':''}`,`🎯 First to <b>${p.t}</b>${p.boss?` — then <b>${esc(p.gn.short)}’s</b> shield phase`:''}`,`🔢 Range <b>1–${D.hi}</b> · <b>${Math.max(2,D.att-(p.mut==='lean'?1:0))}</b> attempts`];
 if(mu)L.push(`${mu[1]} <b>${mu[2].replace(' WEEK','')}</b> — ${mu[3]}`);if(c.head&&!(p.boss&&/starts/i.test(p.gn.trd||'')))L.push(`🏁 ${o.names[1]} starts <b>${c.head}</b> points ahead`);if(p.pers==='Gambler')L.push('🎲 Takes risky, reckless guesses');if(c.fmt&&FMT[c.fmt])L.push(`${FMT[c.fmt][0]} <b>${FMT[c.fmt][1]}</b> — ${FMT[c.fmt][2]}`);if(p.boss)L.push(`⚔️ <b>Signature:</b> ${p.gn.trd}`);L.push(`❤️ Costs <b>1</b> energy bar · <b>${hpLeft()}</b>/${HP_MAX} left`);if(p.tw&&!arOn())L.push(`${TW[p.tw][0]} <b>Today’s twist · ${TW[p.tw][1]}</b> — ${TW[p.tw][2]}`);
 {const o=omOf(n);if(o&&!arOn())L.push(`${OM[o][0]} <b>Number omen:</b> every secret here is ${OM[o][2]}. Use it to cut your guesses.`)}
 if(vHint(n)&&!arOn())L.push('🗝️ <b>Hint:</b> a hidden vault sleeps beside this battle. Earn ⭐⭐⭐ here to reveal it.');L.push(`⭐ <b>Star goal:</b> ${objDesc(c.ob)}`,`<small>⭐ win · ⭐ goal · ⭐ no powers${old?' · your best '+'⭐'.repeat(old)+'☆'.repeat(3-old):''}</small>`);
 $('#cbT').innerHTML=`${KIND[n.kind][0]} ${esc(n.name)}<br><small style="letter-spacing:.05em">${W.e} ${esc(W.title)} · vs ${esc(o.names[1])}</small>`;$('#cbB').innerHTML=L.map(l=>`<div>${l}</div>`).join('');arBrief(n,p,D);$('#cbrief').classList.add('on')}
function wmStart(id){const o=wOpts(id);setup.lastOpts=o;if(launch()===false)return;$('#cbrief').classList.remove('on');setTimeout(()=>{if(G&&G.cf&&G.cf.wm){const p=par(M.by[id]);toast(`${p.boss?'👹':M.W.e} <b>${o.names[1]}</b><br><small>“${pick(M.W.w)}”</small>`)}},700)}
function wmEnd(win){let arMed=0;const c=G.cf,id=c.wm,n=M.by[id],p=par(n),s=st(),old=s.s[id]||0,W=M.W;let h=`<br><b>🗺️ ${esc(c.rn)} · ${esc(c.nn)}</b>`;
 if(!win)return{html:h+`<br><small>Defeated — the fog keeps its secrets a little longer.<br>Goal: ${objDesc(c.ob)}</small>`};
 try{qEv('conq')}catch(e){}
 const cb=objCheck(G,c.ob,true),np=!G.powUsed,stars=1+(cb?1:0)+(np?1:0),first=!old,gain=Math.max(0,stars-old),d=p.d;let coins=cx(gain*(25+14*d)),note='',xp=gain*d+(first?3+d:0);
 if(p.tw&&gain){coins=Math.round(coins*TW[p.tw][3]);note+=`<br>${TW[p.tw][0]} <b>${TW[p.tw][1]}</b> bonus applied`;if(p.tw==='curse')gems(1,'Curse broken')}
 coins=Math.round(coins*(W.cm||1));const gR=M.ri>0;
 if(first){const k=n.kind;
  if(k==='e'){coins+=cx(300)}else if(k==='k'){coins+=cx(400)}
  else if(k==='g'){try{if(!PRO.pv)elUnlock(1)}catch(e){}coins+=cx(1200);gems(gR?3:5,c.bs);note+=`<br>🎖️ ${esc(c.bn)} defeated · +${cx(1200)} 💰 · +${gR?3:5} 💎`;xp+=12}
  else if(k==='x'){coins+=cx(2500);gems(gR?6:10,'Hidden vault');grant({inv:{phx:1,tome:1}});note+=`<br>💎 Hidden vault looted · +${cx(2500)} 💰 · +${gR?6:10} 💎 · Phoenix + Tome`;xp+=10}
  else if(k==='z'){try{if(!PRO.pv)elUnlock(1)}catch(e){}coins+=cx(6000);gems(gR?15:30,c.bs);grant({inv:{pack:3}});s.d=1;try{const w0=Object.keys(PRO.wm||{}).find(k=>PRO.wm[k]===s);if(w0){PRO.sr=PRO.sr||{};PRO.sr[w0.split('~')[0]]=1}}catch(e){}try{ppCheck()}catch(e){}try{const wk=Object.keys(PRO.wm||{}).find(k=>PRO.wm[k]===s);if(wk)note+=stampNote(wk.split('~')[0])}catch(e){}note+=`<br>👑 <b>${esc(c.bn)} falls — ${esc(W.title)} is conquered!</b><br>+${cx(6000)} 💰 · +${gR?15:30} 💎 · 3× Armory Pack${nextReg()}`;xp+=30}}
 const before=vis();s.s[id]=Math.max(old,stars);{const mt=medTier(M.ri),mo=s.md||0;if(mt>mo){s.md=mt;arMed=mt;const mc=cx(MEDC[mt]);coins+=mc;if(MEDG[mt])gems(MEDG[mt],MEDN[mt]+' medal');note+=`<br>${MED[mt]} <b>${MEDN[mt]} MEDAL</b> · ${esc(W.title)}<br>+${mc} 💰${MEDG[mt]?' · +'+MEDG[mt]+' 💎':''}`}}const after=vis(),nw=M.N.filter(x=>after[x.id]&&after[x.id]!==before[x.id]&&after[x.id]!=='c'),sec=nw.some(x=>x.kind==='x'&&!before[x.id]);
 if(gain&&nw.length)note+=`<br>🌫️ The fog lifts: <b>${nw.length}</b> new place${nw.length>1?'s':''} revealed`;if(sec)note+='<br>✨ <b>You spot a hidden path…</b>';
 note+=wmSurprise(n,stars,gain);
 const rb=rk();PRO.gold+=coins;if(typeof xpg==='function'&&xp>0)PRO.xp+=xpg(xp);if(rk()>rb)rankBrag(rk());if(rk()>rb)setTimeout(()=>toast(`🎖️ RANK UP<br><b>${RANKS[rk()][0]}</b><br><small>Reward Waiting in Quests</small>`),1800);LS.set('ms_pro',PRO);
 try{arCel(stars,gain,first&&n.kind==='z',arMed)}catch(e){}try{if(first&&n.kind==='z'){const RL=regList(wid);(G.bq=1,ARIS.bragConq)(M.ri>=RL.length-1?'wd':'rg',{name:W.title,n:M.ri+1,tot:RL.length,world:W.e,wn:(WORLDS[wid]&&WORLDS[wid].n)||''})}}catch(e){}
 return{html:h+`<br><span class="vstars">${'⭐'.repeat(stars)}${'☆'.repeat(3-stars)}</span>${gain?` · <b>+${coins} 💰</b>`:' · no new stars'}<br><small>⭐ win ✓ · ⭐ ${objDesc(c.ob)} ${cb?'✓':'✗'} · ⭐ no powers ${np?'✓':'✗'}</small>${note}`}}
/* ---- wiring (outermost wrappers, installed after the Seasonal Marathon) ---- */
const _ce=campEnd;campEnd=function(w){return G&&G.cf&&G.cf.wm?wmEnd(w):_ce.apply(this,arguments)};
/* v137: NO COST FOR A FIGHT YOU CAN WIN. A world-map energy bar (❤️) or a Conquest battle ticket (🎟️) is spent when you launch, and handed back when the battle ends if you won the battle OR won at least one round of it. Only a fight where you win no round at all keeps the cost. Garrison raids and Seasonal Marathon battles never cost anything, so they are skipped. Retune: KEEP below. */
const _ce137=campEnd;campEnd=function(w){const r=_ce137.apply(this,arguments);try{const c=G&&G.cf;if(!c||c.gr||(c.ev&&!c.wm))return r;
 if(c.rf===undefined){const keep=!!w||(G.wins&&G.wins[0]>=1);c.rf=keep?1:0;
  if(keep){if(c.wm){const h=hpS();if(h.u>0){h.u--;if(!h.u)h.t=0}}else{const q=cqS();if(q.n>0)q.n--}LS.set('ms_pro',PRO);try{hpPaint()}catch(e){}}}
 const nt=c.rf?(c.wm?'<br><small>❤️ <b>Energy kept</b> — no bar spent on this one</small>':'<br><small>🎟️ <b>Battle kept</b> — it did not count against today</small>'):(c.wm?'<br><small>💔 No round won — this fight used a bar</small>':'<br><small>💔 No round won — this fight used a battle</small>');
 if(r&&typeof r.html==='string')r.html+=nt}catch(e){}return r};
const _cb=campBtns;campBtns=function(w){const c=G&&G.cf;if(c&&c.wm){camp.evNext=null;camp.next=null;$('#nextB').style.display='none';const m=$('#mapB');m.style.display='';m.textContent=M.W.e+' WORLD MAP';$('#again').textContent=w?'🔁 REPLAY FOR STARS':'FIGHT AGAIN';return}return _cb.apply(this,arguments)};
const _mb=$('#mapB').onclick;$('#mapB').onclick=function(){if(G&&G.cf&&G.cf.wm){sfx('click');home();wmOpen();return}return _mb&&_mb.apply(this,arguments)};
const _cg=$('#cbGo').onclick;$('#cbGo').onclick=function(){if(camp.wmN!=null&&camp.ev==null&&camp.gr==null&&!camp.sel){const id=camp.wmN;camp.wmN=null;wmStart(id);return}camp.wmN=null;return _cg&&_cg.apply(this,arguments)};
const _cx=$('#cbX').onclick;$('#cbX').onclick=function(){camp.wmN=null;return _cx&&_cx.apply(this,arguments)};
const wb=document.createElement('button');wb.id='wmBtn';$('#mapBtn').insertAdjacentElement('beforebegin',wb);
function wmTile(){const W=M.W,q=sums(),v=q.v,nx=M.N.filter(x=>v[x.id]==='a').sort((a,b)=>a.d-b.d||a.idx-b.idx)[0],tn=M.N.filter(x=>v[x.id]&&v[x.id]!=='s'&&v[x.id]!=='l'&&twOf(x.id)&&(x.kind==='b'||x.kind==='e')).length;wb.style.setProperty('--wa',W.a);wb.style.setProperty('--wb',W.b);
 wb.innerHTML=`<i class="wm-e">${W.e}</i><div><b>${esc(W.title)}</b><small>${st().d?'👑 Conquered':q.ex+'/'+q.tot+' cleared'} · ⭐ ${q.stars}/${q.mx} ${MED[medTier(M.ri)]}</small><small>${hpLeft()===HP_MAX?'':'❤️ '+hpLeft()+'/'+HP_MAX+' · refills in '+hpTxt()+' · '}${nx?'▶ Next: '+esc(nx.name):'🔒 The Gate needs ⭐ '+gNeed()}${tn?' · 🎲 '+tn+' twist'+(tn>1?'s':''):''}</small><span class="wmbar"><i style="width:${Math.round(100*q.ex/q.tot)}%"></i></span></div>${!st().seen?'<em class="bd" style="font-style:normal;width:auto;padding:0 7px">NEW</em>':hpLeft()===HP_MAX&&!st().d?'<em class="bd" style="font-style:normal;width:auto;padding:0 7px">⚡ FULL</em>':''}`;wb.classList.toggle('full',hpLeft()===HP_MAX&&!st().d)}
/* ===== 1.8.2: WORLD MAP ENTRY. A hand-painted canvas cinematic per world, then the map's roads and nodes arrive in that world's own style ===== */
const wmEnter=(()=>{
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),E=x=>1-(1-x)**3,R=Math.random,PI=Math.PI,TAU=PI*2,mx=(a,b,t)=>a+(b-a)*t,N=(n,f)=>Array.from({length:n},(_,i)=>f(i)),hz2=(w,h)=>Math.hypot(w,h),
 rg=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach(s=>g.addColorStop(s[0],s[1]));return g},
 lg=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(s=>g.addColorStop(s[0],s[1]));return g},
 LT=(c,on)=>{c.globalCompositeOperation=on?'lighter':'source-over'},
 tx=(c,s,x,y,sz,col,glow,al,mw)=>{c.save();c.globalAlpha=al;const F=z=>`800 ${z}px Cinzel,Georgia,serif`;c.font=F(sz);while(c.measureText(s).width>mw&&sz>9){sz--;c.font=F(sz)}c.textAlign='center';c.textBaseline='middle';c.shadowColor=glow||'transparent';c.shadowBlur=glow?sz*.8:0;c.fillStyle=col;c.fillText(s,x,y);c.restore()},
 drum=()=>{tone(85,.3,'triangle',.35);vib(25)};
let DP=1;const SC={};

/* ROMAN: a war-map scroll unrolls, the route is inked, a wax SPQR seal is stamped, the scroll splits open */
SC.roman={cap:[.2,'#4a1010',0],ev:[[.06,()=>sfx('whoosh')],[.42,()=>{sfx('click');tone(120,.3,'triangle',.25);shake();vib(30)}],[.66,()=>sfx('powerup')]],
 init:()=>({d:N(36,()=>[R(),R(),R()]),r:[[.18,.84],[.46,.7],[.3,.54],[.64,.42],[.48,.26],[.76,.14]]}),
 f(c,w,h,u,a,b,s){c.globalAlpha=a;c.fillStyle='#240909';c.fillRect(0,0,w,h);c.globalAlpha=1;
  const p=E(cl((u-.06)/.36)),ph=h*.45*p,cy=h/2,x0=w*.06,ww=w*.88,top=cy-ph;
  c.fillStyle=lg(c,0,top,0,cy+ph,[[0,'#b48c4e'],[.12,'#ecd9a6'],[.88,'#ecd9a6'],[1,'#b48c4e']]);c.fillRect(x0,top,ww,ph*2);
  c.save();c.beginPath();c.rect(x0,top,ww,ph*2);c.clip();c.strokeStyle='#8a1c1c';c.lineWidth=3;c.strokeRect(x0+7,top+7,ww-14,ph*2-14);
  const k=cl((u-.28)/.3)*(s.r.length-1),P=s.r.map(([x,y])=>[x0+ww*x,cy-h*.45+h*.9*y]);
  c.setLineDash([10,7]);c.lineWidth=3.5;c.beginPath();P.forEach((q,i)=>{if(i>k+1)return;if(!i)c.moveTo(q[0],q[1]);else{const t=Math.min(1,k-i+1),o=P[i-1];c.lineTo(o[0]+(q[0]-o[0])*t,o[1]+(q[1]-o[1])*t)}});c.stroke();c.setLineDash([]);
  P.forEach((q,i)=>{if(i<=k){c.fillStyle=i==P.length-1?'#c9a227':'#8a1c1c';c.beginPath();c.arc(q[0],q[1],i==P.length-1?9:6,0,TAU);c.fill()}});c.restore();
  const rl=y=>{c.fillStyle=lg(c,0,y-12,0,y+12,[[0,'#7a4a1c'],[.5,'#d9a45a'],[1,'#5a3410']]);c.fillRect(x0-12,y-12,ww+24,24);c.fillStyle='#e9c44c';[x0-16,x0+ww+16].forEach(x=>{c.beginPath();c.arc(x,y,14,0,TAU);c.fill()})};rl(top);rl(cy+ph);
  const q=cl((u-.42)/.07);if(q>0){const z=1+(1-E(q))*1.3;c.save();c.translate(w/2,cy+ph*.35);c.scale(z,z);c.globalAlpha=q;c.fillStyle=rg(c,0,-6,4,46,[[0,'#e8503a'],[1,'#8a0f0f']]);c.beginPath();c.arc(0,0,44,0,TAU);c.fill();c.strokeStyle='#ffb0a0';c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();c.arc(0,0,36,0,TAU);c.stroke();c.setLineDash([]);c.fillStyle='#ffd8cc';c.font='800 15px Cinzel,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('SPQR',0,0);c.restore()}},
 ho:(c,w,h,b)=>{const k=E(b)*h*.58;c.fillRect(0,h/2-k,w,k*2)},
 fg:(c,w,h,u,a,b,s)=>{LT(c,1);s.d.forEach(d=>{const y=h-((d[1]*h+u*h*(.3+d[2]))%h);c.fillStyle=`rgba(255,210,100,${.15+.5*d[2]*Math.min(a,1-b*.7)})`;c.beginPath();c.arc(d[0]*w+Math.sin(u*9+d[1]*9)*12,y,1.5+d[2]*2,0,TAU);c.fill()});LT(c,0)}};

/* CYBER: synthwave uplink. Grid floor rushes in, skyline builds, data syncs, glitch, then digital blinds open */
SC.cyber={cap:[.3,'#e8ffff','#ff2a8a'],ev:[[.05,()=>sfx('whoosh')],[.54,()=>{sfx('glitch');shake();vib([20,30,20])}],[.68,()=>tone(880,.12,'square',.07)]],
 init:()=>({bl:N(16,()=>[.35+R()*.65,R()]),o:N(14,i=>(i*5)%14/14*.5)}),
 f(c,w,h,u,a,b,s){const hz=h*.58;c.globalAlpha=a;c.fillStyle=lg(c,0,0,0,h,[[0,'#04050d'],[.58,'#2a0a4a'],[1,'#0a0420']]);c.fillRect(0,0,w,h);
  const sr=w*.3,sy=hz-sr*.08;c.save();c.beginPath();c.rect(0,0,w,hz);c.clip();c.fillStyle=lg(c,0,sy-sr,0,sy+sr,[[0,'#ffe14a'],[.5,'#ff2a8a'],[1,'#6b2cff']]);c.beginPath();c.arc(w/2,sy,sr*E(cl(u*3)),0,TAU);c.fill();c.fillStyle='#2a0a4a';for(let i=0;i<7;i++)c.fillRect(0,sy+i*i*3-4,w,1.5+i*1.5);c.restore();
  const g=E(cl((u-.08)*3)),bw=w/16;s.bl.forEach((q,i)=>{const bh=q[0]*h*.3*g;c.globalAlpha=a;c.fillStyle='#070518';c.fillRect(i*bw,hz-bh,bw*.92,bh);c.strokeStyle='#19f2ff';c.globalAlpha=a*.6;c.lineWidth=1;c.strokeRect(i*bw,hz-bh,bw*.92,bh);c.globalAlpha=a;for(let y=hz-bh+8;y<hz-6;y+=11)for(let x=i*bw+4;x<i*bw+bw-8;x+=9)if(Math.sin(x*y+u*30*q[1])>.35){c.fillStyle=q[1]>.5?'#ff2a8a':'#19f2ff';c.fillRect(x,y,3,4)}});
  c.fillStyle='#0a0420';c.fillRect(0,hz,w,h-hz);c.lineWidth=1.5;c.strokeStyle='#19f2ff';for(let i=-12;i<=12;i++){c.beginPath();c.moveTo(w/2+i*9,hz);c.lineTo(w/2+i*w*.2,h);c.stroke()}c.strokeStyle='#ff2a8a';for(let k=0;k<12;k++){const t=(k+(u*5)%1)/12,y=hz+(h-hz)*t*t;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  const pr=cl(u/.55);c.strokeStyle='#19f2ff';c.strokeRect(w*.2,h*.86,w*.6,10);c.fillStyle='#19f2ff';c.fillRect(w*.2+2,h*.86+2,(w*.6-4)*pr,6);c.font='700 12px "Courier New",monospace';c.textAlign='center';c.fillStyle='#e8ffff';c.fillText('SYNCING MAP '+Math.round(pr*100)+'%',w/2,h*.83);
  c.globalAlpha=1;if(u>.5&&u<.6)for(let i=0;i<6;i++){const y=R()*h,q=8+R()*40;c.drawImage(c.canvas,0,y*DP,w*DP,q*DP,(R()-.5)*50,y,w,q)}},
 ho:(c,w,h,b,s)=>{s.o.forEach((o,i)=>{const f=cl((b-o)*2.6)*w;c.fillRect(w/2-f/2,i*h/14-1,f,h/14+2)})}};

/* SAMURAI: ink and paper. A red sun, mountains, a torii, a brushed enso and a hanko stamp, then ink blooms away */
SC.samurai={cap:[.91,'#10131c','#efe7d2'],ev:[[.05,()=>sfx('whoosh')],[.4,()=>{sfx('click');tone(160,.35,'triangle',.2);shake();vib([20,20,40])}],[.66,()=>sfx('powerup')]],
 init:()=>({bl:N(18,()=>[R(),R(),R()]),p:N(34,()=>[R(),R(),R(),R()])}),
 f(c,w,h,u,a,b,s){c.globalAlpha=a;c.fillStyle='#efe7d2';c.fillRect(0,0,w,h);const cx=w/2,cy=h*.4,r=w*.23,k=E(cl(u*3));
  c.fillStyle='#c8102e';c.globalAlpha=a*cl((u-.08)*6);c.beginPath();c.arc(cx,cy,r*(.8+.2*k),0,TAU);c.fill();c.globalAlpha=a;
  [['#a9b1c4',.7,.07,.011,0],['#59627a',.78,.09,.016,2],['#1c2030',.86,.06,.02,5]].forEach(([col,y0,am,fq,ph])=>{c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=10)c.lineTo(x,h*y0+(1-k)*60-Math.abs(Math.sin(x*fq+ph))*h*am);c.lineTo(w,h);c.fill()});
  const ta=cl((u-.2)*5),ty=cy+r*.15;c.globalAlpha=a*ta;c.fillStyle='#10131c';c.fillRect(cx-r,ty,13,h*.84-ty);c.fillRect(cx+r-13,ty,13,h*.84-ty);c.fillRect(cx-r*.95,ty+r*.42,r*1.9,10);c.beginPath();c.moveTo(cx-r*1.5,ty-6);c.quadraticCurveTo(cx,ty+12,cx+r*1.5,ty-6);c.lineTo(cx+r*1.35,ty+14);c.quadraticCurveTo(cx,ty+30,cx-r*1.35,ty+14);c.fill();c.globalAlpha=a;
  const ep=cl((u-.16)/.3);if(ep>0){c.lineCap='round';c.strokeStyle='#10131c';const n=60,m=Math.floor(n*ep);for(let i=0;i<m;i++){const t0=-PI*.62+i/n*TAU*.94;c.lineWidth=24*(1-i/n*.7);c.globalAlpha=a*(.55+.45*(1-i/n));c.beginPath();c.arc(cx,cy,r*1.38,t0,t0+TAU*.94/n*1.5);c.stroke()}c.globalAlpha=a}
  const hp=cl((u-.4)/.06);if(hp>0){const z=1+(1-E(hp))*.8;c.save();c.translate(w*.82,h*.15);c.scale(z,z);c.globalAlpha=a*hp;c.fillStyle='#c8102e';c.fillRect(-22,-22,44,44);c.fillStyle='#efe7d2';c.font='700 30px "Noto Serif JP",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('道',0,2);c.restore()}},
 ho:(c,w,h,b,s)=>{s.bl.forEach(q=>{c.beginPath();c.arc(q[0]*w,q[1]*h,E(b)*h*(.3+q[2]*.35),0,TAU);c.fill()});if(b>.85){c.globalAlpha=(b-.85)/.15;c.fillRect(0,0,w,h)}},
 fg:(c,w,h,u,a,b,s)=>{c.fillStyle='#f6b9cf';s.p.forEach(p=>{const x=((p[0]+1+Math.sin(u*7+p[1]*9)*.05)%1)*w,y=((p[2]+u*(.5+p[3]*.7))%1)*h;c.globalAlpha=cl(u*5)*(1-b*.4);c.save();c.translate(x,y);c.rotate(u*9+p[1]*9);c.beginPath();c.ellipse(0,0,6+p[3]*4,3+p[3]*2,0,0,TAU);c.fill();c.restore()})}};

/* ICE: a blizzard whiteout under the aurora, a snow crystal grows, then the sheet shatters outward in shards */
SC.ice={cap:[.74,'#f2fcff','#7fd0ff'],ev:[[.05,()=>{sfx('whoosh');tone(1400,.2,'sine',.05)}],[.44,()=>tone(1900,.4,'sine',.06)],[.66,()=>sfx('powerup')]],
 init:()=>({f:N(220,()=>[R(),R(),R(),R()]),o:N(28,()=>.8+R()*.3)}),
 f(c,w,h,u,a,b,s){c.globalAlpha=a;c.fillStyle=lg(c,0,0,0,h,[[0,'#07204a'],[1,'#1b5a9a']]);c.fillRect(0,0,w,h);LT(c,1);
  [['#3dffb0',0],['#6ab8ff',2],['#c06bff',4]].forEach(([col,ph],j)=>{c.beginPath();c.moveTo(0,0);for(let x=0;x<=w;x+=16)c.lineTo(x,h*(.18+j*.07)+Math.sin(x*.012+u*5+ph)*h*.05);c.lineTo(w,0);c.closePath();c.fillStyle=lg(c,0,0,0,h*.45,[[0,col+'00'],[.7,col+'66'],[1,col+'00']]);c.fill()});LT(c,0);
  const z=E(cl((u-.18)/.3))*w*.26,ca=cl((u-.18)*5);if(ca>0){c.save();c.translate(w/2,h*.4);c.globalAlpha=a*ca;c.strokeStyle='#eafcff';c.lineWidth=3;c.lineCap='round';c.shadowColor='#7fd0ff';c.shadowBlur=18;for(let i=0;i<6;i++){c.save();c.rotate(i*PI/3+u*.5);c.beginPath();c.moveTo(0,0);c.lineTo(0,-z);[.38,.62,.84].forEach(t=>{const l=z*.3*(1.25-t);c.moveTo(0,-z*t);c.lineTo(-l,-z*t-l*.8);c.moveTo(0,-z*t);c.lineTo(l,-z*t-l*.8)});c.stroke();c.restore()}c.restore()}},
 ho:(c,w,h,b,s)=>{const n=28,H=hz2(w,h)*.95;c.beginPath();for(let i=0;i<n;i++){const t=i/n*TAU,r=E(b)*H*(i%2?1:.7)*(.8+(s.o[i]-.8)*1);c[i?'lineTo':'moveTo'](w/2+Math.cos(t)*r,h*.42+Math.sin(t)*r)}c.fill()},
 fg:(c,w,h,u,a,b,s)=>{const wn=Math.sin(PI*cl(u/.7));c.strokeStyle='#fff';c.globalAlpha=cl(u*8)*(1-b*.85)*.8;s.f.forEach(q=>{const x=((q[0]+u*(.7+q[2]*3*(.3+wn)))%1)*w,y=((q[1]+u*(.4+q[3]))%1)*h,L=4+q[2]*34*wn;c.lineWidth=.8+q[3]*2;c.beginPath();c.moveTo(x,y);c.lineTo(x-L,y-L*.35);c.stroke()})}};

/* BUGANDA: a sunrise over the acacia plain, three royal drum beats ring out, then barkcloth diamonds open the way */
const BT=[.28,.4,.52];
SC.buganda={cap:[.2,'#fff3c8','#6b0f08'],ev:[...BT.map(t=>[t,drum]),[.68,()=>sfx('powerup')]],init:()=>({}),
 f(c,w,h,u,a,b){const hz=h*.66;c.globalAlpha=a;c.fillStyle=lg(c,0,0,0,hz,[[0,'#2a0808'],[.5,'#c0281c'],[1,'#f2a93a']]);c.fillRect(0,0,w,h);
  const sy=hz+(1-E(cl(u*2.2)))*h*.2,sr=w*.2;c.fillStyle=rg(c,w/2,sy,0,sr*1.6,[[0,'#fff6c0'],[.45,'#f2c94c'],[1,'#f2c94c00']]);c.fillRect(0,0,w,hz);c.beginPath();c.arc(w/2,sy,sr,0,TAU);c.fillStyle='#ffe480';c.fill();
  c.fillStyle='#0b0505';c.fillRect(0,hz,w,h-hz);[[.14,1],[.82,.9],[.62,.55]].forEach(([x,k])=>{const X=x*w,th=h*.17*k;c.fillRect(X-3*k,hz-th,6*k,th);c.beginPath();c.ellipse(X,hz-th,w*.15*k,h*.035*k,0,0,TAU);c.fill();c.beginPath();c.ellipse(X-w*.06*k,hz-th+h*.02*k,w*.08*k,h*.025*k,0,0,TAU);c.fill()});
  const pl=Math.max(0,...BT.map(t=>u>t?Math.exp(-(u-t)*34):0)),dx=w/2,dy=h*.8,sc=1+pl*.12;c.save();c.translate(dx,dy);c.scale(sc,sc);c.fillStyle=lg(c,-50,0,50,0,[[0,'#5a2a0c'],[.5,'#a8541c'],[1,'#4a200a']]);c.beginPath();c.moveTo(-48,-26);c.lineTo(48,-26);c.lineTo(34,48);c.lineTo(-34,48);c.closePath();c.fill();c.strokeStyle='#f2c94c';c.lineWidth=3;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*14,-24);c.lineTo(i*9,46);c.stroke()}c.fillStyle='#e8c88a';c.beginPath();c.ellipse(0,-26,48,13,0,0,TAU);c.fill();c.restore();
  BT.forEach(t=>{if(u>t){const q=(u-t)/.18;if(q<1){c.strokeStyle='#f2c94c';c.globalAlpha=a*(1-q);c.lineWidth=2+6*(1-q);c.beginPath();c.ellipse(dx,dy-26,q*w*.75,q*w*.2,0,0,TAU);c.stroke();c.globalAlpha=a}}});
  for(let x=0;x<w+20;x+=22){const o=(x/22)%2;c.fillStyle=o?'#f2c94c':'#111';c.beginPath();c.moveTo(x,h*.94);c.lineTo(x+11,h*.995);c.lineTo(x+22,h*.94);c.fill();c.fillStyle=o?'#c0281c':'#f2c94c';c.beginPath();c.moveTo(x,0);c.lineTo(x+11,h*.05);c.lineTo(x+22,0);c.fill()}},
 ho:(c,w,h,b)=>{const t=46,hd=hz2(w,h);for(let y=0;y<h+t;y+=t)for(let x=0;x<w+t;x+=t){const d=Math.hypot(x-w/2,y-h/2)/hd,f=cl(b*2.2-d*1.3)*t*1.05;if(f>0){c.beginPath();c.moveTo(x,y-f);c.lineTo(x+f,y);c.lineTo(x,y+f);c.lineTo(x-f,y);c.fill()}}}};

/* GOLD: dunes roll past a golden mosque skyline in a rising sandstorm, then one huge gust sweeps the sky clean */
SC.gold={cap:[.28,'#fff6d8','#7a3a10'],ev:[[.05,()=>sfx('whoosh')],[.62,()=>sfx('powerup')]],init:()=>({g:N(240,()=>[R(),R(),R(),R()])}),
 f(c,w,h,u,a){c.globalAlpha=a;c.fillStyle=lg(c,0,0,0,h,[[0,'#f9cd68'],[.55,'#e8913a'],[1,'#7a3a10']]);c.fillRect(0,0,w,h);c.fillStyle=rg(c,w*.72,h*.2,0,w*.3,[[0,'#fffbe0'],[.25,'#ffe9a0'],[1,'#ffe9a000']]);c.fillRect(0,0,w,h);
  const sk=E(cl(u*2.5));[['#d9922f',.6,.05],['#b8741f',.72,.06],['#7a4510',.84,.05]].forEach(([col,y0,am],j)=>{const F=x=>h*y0+(1-sk)*h*.3+Math.sin(x*.012*(1+j*.3)+u*(2+j*1.5)+j*2)*h*am;c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=10)c.lineTo(x,F(x));c.lineTo(w,h);c.fill();
   if(!j){c.fillStyle='#5a2e0c';const x=w*.28,y=F(x);c.beginPath();c.arc(x,y,34,PI,0);c.fill();c.fillRect(x-34,y,68,14);c.fillRect(x+48,y-70,9,84);c.beginPath();c.moveTo(x+46,y-70);c.lineTo(x+52.5,y-92);c.lineTo(x+59,y-70);c.fill();c.fillRect(x-1.5,y-48,3,16)}})},
 ho:(c,w,h,b)=>{const k=w*.3,X=E(b)*(w+2*k)-k;c.beginPath();c.moveTo(0,0);c.lineTo(X+k,0);c.lineTo(X-k,h);c.lineTo(0,h);c.fill()},
 fg:(c,w,h,u,a,b,s)=>{const wn=.25+Math.sin(PI*cl(u))*.75;c.strokeStyle='#ffe2a0';c.lineWidth=1.4;s.g.forEach(q=>{const x=((q[0]+u*(1.2+q[2]*5*wn))%1)*w,y=q[1]*h,L=8+q[2]*60*wn;c.globalAlpha=cl(u*6)*(.25+.5*q[3])*(1-b*.7);c.beginPath();c.moveTo(x,y);c.lineTo(x-L,y+L*.08);c.stroke()})}};

/* ASTRAL: a ringed planet drifts by, then a hyperspace jump streaks the stars, flashes white and drops out in a soft iris */
SC.astral={cap:[.5,'#fff','#8a6bff'],ev:[[.04,()=>{sfx('whoosh');tone(300,.5,'sawtooth',.06)}],[.56,()=>{sfx('powerup');tone(1200,.3,'sine',.1);shake()}]],init:()=>({s:N(380,()=>[R()*TAU,R(),R()])}),
 f(c,w,h,u,a){c.globalAlpha=a;c.fillStyle='#02010f';c.fillRect(0,0,w,h);LT(c,1);[[.3,.3,'#6a4cff'],[.75,.65,'#c06bff'],[.5,.8,'#2a6aff']].forEach(([x,y,col],i)=>{c.fillStyle=rg(c,x*w+Math.sin(u*3+i)*30,y*h,0,w*.6,[[0,col+'66'],[1,col+'00']]);c.fillRect(0,0,w,h)});LT(c,0);
  const p=E(cl((u-.08)/.42)),pr=w*(.05+.1*p);c.save();c.translate(mx(w*.8,w*.05,p),mx(h*.78,h*.18,p));c.fillStyle=rg(c,-pr*.3,-pr*.3,2,pr,[[0,'#ffe0a0'],[1,'#7a3a8a']]);c.beginPath();c.arc(0,0,pr,0,TAU);c.fill();c.strokeStyle='#ffd9a0aa';c.lineWidth=pr*.12;c.beginPath();c.ellipse(0,0,pr*1.9,pr*.5,-.4,0,TAU);c.stroke();c.restore()},
 ho:(c,w,h,b)=>{const r=E(b)*hz2(w,h)*1.25;c.fillStyle=rg(c,w/2,h/2,r*.55,r,[[0,'#000'],[1,'#0000']]);c.fillRect(0,0,w,h)},
 fg:(c,w,h,u,a,b,s)=>{const cx=w/2,cy=h/2,sp=Math.sin(PI*cl(u/.6)),M2=hz2(w,h)*.55;LT(c,1);s.s.forEach(q=>{const t=(q[1]+u*(.25+q[2]*.6))%1,r=t*t*M2,r0=Math.max(0,r-(2+sp*sp*110)*t),co=Math.cos(q[0]),si=Math.sin(q[0]);c.strokeStyle=q[2]>.66?'#9fe8ff':q[2]>.33?'#d9c0ff':'#fff';c.globalAlpha=a*(1-b)*Math.min(1,t*4);c.lineWidth=.6+t*2;c.beginPath();c.moveTo(cx+co*r0,cy+si*r0);c.lineTo(cx+co*r,cy+si*r);c.stroke()});
  const f=Math.max(0,1-Math.abs(u-.6)*12);if(f>0){c.globalAlpha=f;c.fillStyle='#fff';c.fillRect(0,0,w,h)}LT(c,0)}};

/* ATLANTIS: a dive from sunlit surface to the abyss, sonar pings wake the sunken city, a sonar ring sweeps the map into view */
SC.atlantis={cap:[.4,'#eaffff','#00a8d8'],ev:[[.05,()=>sfx('whoosh')],[.44,()=>tone(520,.6,'sine',.2)],[.52,()=>tone(520,.6,'sine',.12)],[.66,()=>sfx('powerup')]],init:()=>({b:N(90,()=>[R(),R(),R(),R()]),c:N(15,()=>R())}),
 f(c,w,h,u,a,b,s){const d=E(cl(u/.7)),C=(r,g,bl)=>`rgb(${mx(r[0],r[1],d)|0},${mx(g[0],g[1],d)|0},${mx(bl[0],bl[1],d)|0})`;c.globalAlpha=a;c.fillStyle=lg(c,0,0,0,h,[[0,C([90,4],[215,30],[255,90])],[1,C([10,2],[90,8],[170,40])]]);c.fillRect(0,0,w,h);
  LT(c,1);c.fillStyle='#bff';for(let i=0;i<6;i++){const x=w*(i*.2-.1)+Math.sin(u*2+i)*30;c.globalAlpha=a*.11*(1-d*.6);c.beginPath();c.moveTo(x,0);c.lineTo(x+60,0);c.lineTo(x+60-h*.35,h);c.lineTo(x-h*.35,h);c.fill()}LT(c,0);c.globalAlpha=a;
  const g=E(cl((u-.28)/.3)),bw=w/15;s.c.forEach((q,i)=>{const bh=(.08+q*.2)*h*g*(1-Math.abs(i-7)/15*.7);c.fillStyle='#06214a';c.fillRect(i*bw,h-bh,bw*.9,bh);c.fillStyle='#19e0ff';c.fillRect(i*bw+3,h-bh,bw*.9-6,2);if(q>.5){c.beginPath();c.arc(i*bw+bw*.45,h-bh,bw*.4,PI,0);c.fillStyle='#0a3a7a';c.fill()}c.fillStyle='#9ff';for(let y=h-bh+10;y<h-6;y+=12)if((y*i|0)%3)c.fillRect(i*bw+bw*.3,y,3,5)});
  c.fillStyle='#e6ffff';c.font='700 13px "Courier New",monospace';c.textAlign='center';c.globalAlpha=a*(1-b);c.fillText('DEPTH '+Math.round(d*3200)+' m',w/2,h*.09);c.globalAlpha=1;
  for(let k=0;k<3;k++){const t=cl((u-.42-k*.07)/.22);if(t>0&&t<1){c.strokeStyle='#8ff';c.globalAlpha=(1-t)*.8;c.lineWidth=3;c.beginPath();c.arc(w/2,h*.55,t*w*.9,0,TAU);c.stroke()}}},
 ho:(c,w,h,b)=>{c.beginPath();c.arc(w/2,h*.55,E(b)*hz2(w,h),0,TAU);c.fill()},
 fg:(c,w,h,u,a,b,s)=>{c.strokeStyle='#bff';s.b.forEach(q=>{const y=h-(((q[1]+u*(.4+q[2]*.8))*1.2)%1.2)*h;c.globalAlpha=a*.55*(1-b*.6);c.lineWidth=1.2;c.beginPath();c.arc(q[0]*w+Math.sin(u*8+q[1]*9)*10,y,1.5+q[3]*5,0,TAU);c.stroke()});
  if(b>0&&b<1){LT(c,1);c.strokeStyle='#6ff';c.lineWidth=10*(1-b);c.globalAlpha=1-b;c.beginPath();c.arc(w/2,h*.55,E(b)*hz2(w,h),0,TAU);c.stroke();LT(c,0)}}};

/* ELEMENTA: fuchsia reagent floods the screen, an atom spins up, a sodium-orange flame burst, then the liquid drains away */
SC.elementa={cap:[.3,'#fff','#e42ee8'],ev:[[.05,()=>sfx('whoosh')],[.36,()=>{sfx('powerup');tone(660,.2,'sine',.1)}],[.5,()=>{shake();vib(30)}]],init:()=>({b:N(70,()=>[R(),R(),R()]),sp:N(120,()=>[R()*TAU,R(),R()])}),
 f(c,w,h,u,a,b,s){const sy=b>0?h*E(b):h*(1-E(cl(u/.28))),wv=x=>sy+Math.sin(x*.03+u*14)*8;c.globalAlpha=a;c.fillStyle='#1a0420';c.fillRect(0,0,w,h);
  const lq=(dy,c0,c1,al)=>{c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,wv(x)+dy);c.lineTo(w,h);c.fillStyle=lg(c,0,sy,0,h,[[0,c0],[1,c1]]);c.globalAlpha=al;c.fill()};lq(-10,'#ff7af0','#7a0f78',.55);lq(0,'#e42ee8','#4a0a48',1);c.globalAlpha=1;
  s.b.forEach(q=>{const y=h-((q[1]+u*(.3+q[2]*.7))%1)*h;if(y>sy+10){c.strokeStyle='#ffd0fb';c.globalAlpha=.6;c.lineWidth=1.3;c.beginPath();c.arc(q[0]*w,y,2+q[2]*7,0,TAU);c.stroke()}});
  const ac=cl((u-.2)*6)*(1-b);if(ac>0){c.save();c.translate(w/2,h*.45);c.globalAlpha=ac;c.shadowColor='#e42ee8';c.shadowBlur=16;c.strokeStyle='#f8d4f9';c.lineWidth=2.2;for(let k=0;k<3;k++){c.save();c.rotate(k*PI/3+u*2);c.beginPath();c.ellipse(0,0,w*.24,w*.085,0,0,TAU);c.stroke();c.fillStyle='#fff';const t=u*9+k*2;c.beginPath();c.arc(Math.cos(t)*w*.24,Math.sin(t)*w*.085,5,0,TAU);c.fill();c.restore()}c.fillStyle='#ff9a2e';c.shadowColor='#ff9a2e';c.beginPath();c.arc(0,0,13+Math.sin(u*30)*2,0,TAU);c.fill();c.restore()}},
 ho:(c,w,h,b,s,u)=>{const sy=h*E(b);c.beginPath();c.moveTo(0,0);for(let x=0;x<=w;x+=8)c.lineTo(x,sy+Math.sin(x*.03+u*14)*8);c.lineTo(w,0);c.fill()},
 fg:(c,w,h,u,a,b,s)=>{const t=(u-.5)*1.7;if(t>0&&t<1){LT(c,1);s.sp.forEach(q=>{const v=70+q[1]*380;c.fillStyle=q[2]>.4?'#ff9a2e':'#ff7af0';c.globalAlpha=(1-t)*.9;c.beginPath();c.arc(w/2+Math.cos(q[0])*v*t,h*.45+Math.sin(q[0])*v*t+220*t*t,1.5+q[2]*3*(1-t),0,TAU);c.fill()});c.globalAlpha=Math.max(0,1-t*5)*.8;c.fillStyle=rg(c,w/2,h*.45,0,w*.6,[[0,'#fff'],[.3,'#ff9a2e99'],[1,'#0000']]);c.fillRect(0,0,w,h);LT(c,0)}}};

/* JUNGLE: giant fronds close in, a jaguar's golden eyes open and blink in the dark, the canopy swings wide and light pours in */
SC.jungle={cap:[.8,'#fff4c8','#2fa35a'],ev:[[.05,()=>sfx('whoosh')],[.4,()=>tone(180,.3,'triangle',.12)],[.66,()=>sfx('powerup')]],init:()=>({ff:N(46,()=>[R(),R(),R()]),fr:N(16,i=>[i%2?1:-1,.06+(i>>1)/8*.9,R()])}),
 f(c,w,h,u,a,b,s){c.globalAlpha=a;c.fillStyle=lg(c,0,0,0,h,[[0,'#021208'],[1,'#07361c']]);c.fillRect(0,0,w,h);
  const ey=cl((u-.34)*12)*cl((.6-u)*12);if(ey>0){const bl=1-.92*Math.max(0,1-Math.abs(u-.515)/.014);c.save();c.globalAlpha=ey;c.shadowColor='#ffd84a';c.shadowBlur=26;[-36,36].forEach(dx=>{c.fillStyle=rg(c,w/2+dx,h*.46,1,20,[[0,'#fff6b0'],[1,'#e9a21c']]);c.beginPath();c.ellipse(w/2+dx,h*.46,20,11*bl,0,0,TAU);c.fill();c.fillStyle='#050805';c.beginPath();c.ellipse(w/2+dx,h*.46,3.5,10*bl,0,0,TAU);c.fill()});c.restore()}
  const p=E(cl((u-.04)/.3)),o=E(b);s.fr.forEach((q,i)=>{const L=w*(.58+q[2]*.18),sd=q[0];c.save();c.translate(sd>0?w:0,q[1]*h);c.translate(sd*((1-p)*w*.6+o*w*.9),0);c.rotate((sd>0?PI:0)-sd*(q[1]-.5)*1.1+Math.sin(u*3+i)*.07*sd);c.globalAlpha=a*(1-o);c.fillStyle=lg(c,0,0,L,0,[[0,'#0b4a22'],[1,i%3?'#1fa04e':'#4ac96a']]);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.5,-L*.17,L,0);c.quadraticCurveTo(L*.5,L*.12,0,0);c.fill();c.strokeStyle='#0a3a1a';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(L,0);c.stroke();c.restore()})},
 ho:(c,w,h,b)=>{c.globalAlpha=cl(b*1.7);c.fillRect(0,0,w,h)},
 fg:(c,w,h,u,a,b,s)=>{LT(c,1);s.ff.forEach(q=>{const x=q[0]*w+Math.sin(u*5+q[1]*9)*22,y=q[1]*h+Math.cos(u*4+q[2]*9)*22,al=Math.max(0,(.4+.6*Math.sin(u*14+q[2]*20))*cl(u*5)*(1-b*.5));c.globalAlpha=1;c.fillStyle=rg(c,x,y,0,10,[[0,`rgba(255,240,120,${al})`],[1,'rgba(255,240,120,0)']]);c.fillRect(x-10,y-10,20,20)});
  if(b>0&&b<1){c.fillStyle='#ffe9a0';for(let k=0;k<4;k++){c.globalAlpha=.16*Math.sin(PI*b);const x=w*(.15+k*.22);c.beginPath();c.moveTo(x,0);c.lineTo(x+50,0);c.lineTo(x+50-h*.3,h);c.lineTo(x-h*.3,h);c.fill()}}LT(c,0)}};

/* the map's own roads and nodes arrive in each world's style */
const NK={
roman:[[{opacity:0,transform:'scale(2.6) rotate(-30deg)'},{opacity:1,transform:'none'}],'cubic-bezier(.2,1.5,.4,1)'],
cyber:[[{opacity:0,transform:'translateX(-8px)'},{opacity:1,transform:'translateX(5px)',offset:.2},{opacity:.15,transform:'translateX(-4px)',offset:.35},{opacity:1,transform:'none',offset:.5},{opacity:.3,offset:.62},{opacity:1,transform:'none'}],'linear'],
samurai:[[{opacity:0,transform:'scale(.1)'},{opacity:1,transform:'scale(1.18)',offset:.6},{opacity:1,transform:'none'}],'ease-out'],
ice:[[{opacity:0,transform:'scale(0) rotate(120deg)'},{opacity:1,transform:'none'}],'cubic-bezier(.2,.8,.2,1)'],
buganda:[[{opacity:0,transform:'translateY(-26px) scale(.5)'},{opacity:1,transform:'translateY(5px) scale(1.12)',offset:.6},{opacity:1,transform:'none'}],'ease-out'],
gold:[[{opacity:0,transform:'translateY(20px) scale(.6)'},{opacity:1,transform:'none'}],'cubic-bezier(.2,.9,.3,1)'],
astral:[[{opacity:0,transform:'scale(3)'},{opacity:1,transform:'scale(.8)',offset:.7},{opacity:1,transform:'none'}],'ease-out'],
atlantis:[[{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],'ease-out'],
elementa:[[{opacity:0,transform:'scale(0)'},{opacity:1,transform:'scale(1.45)',offset:.5},{opacity:1,transform:'none'}],'ease-out'],
jungle:[[{opacity:0,transform:'scaleY(0)'},{opacity:1,transform:'scaleY(1.15)',offset:.7},{opacity:1,transform:'none'}],'ease-out']};
function nodes(){const sv=document.querySelector('#wmBox svg');if(!sv)return;const[kf,ez]=NK[wid]||NK.roman,Y=n=>+n.getAttribute('transform').split(',')[1].slice(0,-1),ns=[...sv.querySelectorAll('.wmN')].sort((p,q)=>Y(q)-Y(p)),es=[...sv.querySelectorAll('.wmE')];
 es.forEach((l,i)=>{l.setAttribute('pathLength','1');l.animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],{duration:500,delay:i*30,fill:'backwards',easing:'ease-out'})});
 ns.forEach((n,i)=>n.querySelectorAll('circle.b,text').forEach(e=>{e.style.transformBox='fill-box';e.style.transformOrigin=wid==='jungle'?'50% 100%':'50% 50%';e.animate(kf,{duration:560,delay:Math.min(i*50,950),fill:'backwards',easing:ez})}));
 [...$('#s-wmap').children].forEach((e,i)=>{if(e.id!=='wmBox')e.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:480,delay:i*80,fill:'backwards',easing:'ease-out'})});
 setTimeout(()=>{es.forEach(l=>l.removeAttribute('pathLength'));sv.querySelectorAll('.wmN circle.b,.wmN text').forEach(e=>{e.style.transformBox=e.style.transformOrigin=''})},2600)}

const fn=function(){
 const S=SC[wid],app=document.getElementById('app');
 if(!S||RM||gating||!app||!app.clientWidth){wmOpen();return}
 gating=1;const T=S.T||3100,cv=document.createElement('canvas'),c=cv.getContext('2d'),w=app.clientWidth,h=app.clientHeight;DP=Math.min(window.devicePixelRatio||1,1.5);
 cv.id='wmE';cv.width=w*DP;cv.height=h*DP;app.appendChild(cv);
 const s=S.init(w,h),nm=((WORLDS[wid]||{}).n||'').split(' · ')[0],sub=(M.W&&M.W.title)||'',ev=(S.ev||[]).map(e=>[e[0],e[1],0]);
 let t0=0,sw=0,an=0,raf=0;
 const end=()=>{cancelAnimationFrame(raf);cv.remove();gating=0};
 const fr=now=>{try{t0=t0||now;const u=cl((now-t0)/T),a=cl(u/.25),b=cl((u-.6)/.4);
  if(!sw&&u>.34){sw=1;wmUI();go('s-wmap')}
  if(!an&&u>.58){an=1;nodes()}
  ev.forEach(e=>{if(!e[2]&&u>=e[0]){e[2]=1;e[1]()}});
  c.setTransform(DP,0,0,DP,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.shadowBlur=0;c.clearRect(0,0,w,h);
  S.f(c,w,h,u,a,b,s);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.shadowBlur=0;
  const ca=cl((u-.2)*9)*cl((.62-u)*9);if(ca>0){const cp=S.cap;tx(c,nm,w/2,h*cp[0],34,cp[1],cp[2],ca,w*.86);tx(c,sub,w/2,h*cp[0]+30,15,cp[1],cp[2],ca*.85,w*.8)}
  if(b>0){c.globalCompositeOperation='destination-out';c.globalAlpha=1;c.fillStyle='#000';S.ho(c,w,h,b,s,u);c.globalCompositeOperation='source-over';c.globalAlpha=1}
  if(S.fg){c.globalAlpha=1;S.fg(c,w,h,u,a,b,s);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  cv.style.opacity=cl((1-u)*12);
  if(u<1)raf=requestAnimationFrame(fr);else{end();if(!PRO.wmTut){tutI=0;tutPaint();tut.classList.add('on')}}
 }catch(e){console.error(e);end();if(!sw)wmOpen()}};
 raf=requestAnimationFrame(fr)};
fn.SC=SC;return fn})();

wb.onclick=()=>{sfx('click');play('theme');wmEnter()};
$('#wmBox').onclick=e=>{const g=e.target.closest('[data-wn]');if(!g)return;sfx('click');wmBrief(g.dataset.wn)};
const _pu=profUI;profUI=function(){const r=_pu.apply(this,arguments);try{wmTile()}catch(e){}return r};
try{wmTile()}catch(e){}
/* v151: ARIS on the world map. Plain-language omen tips, next-battle advice, twist read-outs, energy warnings and celebrations. Retune the wording here. */
const arOn=()=>{try{return !!(window.ARIS&&ARIS.enabled())}catch(e){return false}};
function omenTip(o,hi){const mid=Math.floor((1+hi)/2),near=f=>{let b=0,bd=1e9;for(let k=1;k<=hi;k++)if(f(k)&&Math.abs(k-mid)<bd){bd=Math.abs(k-mid);b=k}return b};
 if(o==='odd')return '<b>ODD omen:</b> every secret here is odd, so skip all the even numbers! That cuts your options in half.';
 if(o==='even')return '<b>EVEN omen:</b> every secret here is even, so skip all the odd numbers! That cuts your options in half.';
 if(o==='prime'){let c=0;for(let k=2;k<=hi;k++)if(isPrime(k))c++;return `<b>PRIME omen:</b> every secret is a prime (2, 3, 5, 7, 11, 13…). Only ${c} primes fit in 1–${hi}. Try <b>${near(isPrime)}</b> first.`}
 if(o==='three')return `<b>×3 omen:</b> every secret is in the 3 times table (3, 6, 9, 12…). Try <b>${near(k=>k%3===0)}</b> first.`;
 if(o==='five')return `<b>×5 omen:</b> every secret ends in 0 or 5 (5, 10, 15…). Only ${Math.floor(hi/5)} choices in 1–${hi}. Try <b>${near(k=>k%5===0)}</b> first.`;
 if(o==='square')return `<b>n² omen:</b> every secret is a perfect square (1, 4, 9, 16, 25…). Only ${Math.floor(Math.sqrt(hi))} fit in 1–${hi}. Try <b>${near(k=>Number.isInteger(Math.sqrt(k)))}</b> first.`;
 if(o==='high')return `<b>TOP omen:</b> every secret is in the top half, from <b>${mid+1}</b> to ${hi}. Don’t waste guesses below ${mid+1}!`;
 if(o==='low')return `<b>LOW omen:</b> every secret is in the lower half, from 1 to <b>${mid}</b>. Skip everything above ${mid}!`;return ''}
function twLine(tw,name){return tw==='bounty'?`Bounty on ${name} today! Coins ×2 for your stars.`:tw==='storm'?`A storm over ${name} today! The timer is shorter, but points go up.`:tw==='ambush'?`Ambush at ${name} today! The foe starts ahead, but coins ×1.75.`:tw==='curse'?`A curse on ${name} today! One less attempt, but +1 💎 if you win.`:''}
function arBrief(n,p,D){try{if(!arOn()){ARIS.brief(null);return}const t=[],o=omOf(n);
 if(o)t.push(omenTip(o,D.hi));
 if(vHint(n))t.push('Win this with ⭐⭐⭐ and a hidden vault appears!');
 if(p.tw)t.push(esc(twLine(p.tw,n.name)));
 if(hpLeft()<=1)t.push(hpLeft()?'Last energy bar, so make it count!':'No energy left! Bars refill in '+hpTxt()+'.');
 ARIS.brief(t)}catch(e){}}
function arCel(stars,gain,zone,med){if(!arOn())return;const L=regList(wid),last=M.ri>=L.length-1;
 if(zone)ARIS.celebrate(last?'mapWorld':'mapRegion',last?'wow':'cheer');
 else if(med)ARIS.celebrate('mapMedal');
 else if(gain)ARIS.celebrate(stars>=3?'mapStar3':stars===2?'mapStar2':'mapStar1')}
/* v155: the Supreme General of the map Aris is standing on (changes with world and region) */
const bossN=()=>{try{const n=M.W.gen.Z&&M.W.gen.Z.name;return n?n.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()).replace(/ (Of|The|To|And|A)\b/g,m=>m.toLowerCase()):''}catch(e){return ''}};
function arEnergy(){const h=hpLeft();if(h<=0)return{t:`Out of energy! Bars refill in ${hpTxt()}, or spend ${HP_GEMS} 💎 to refill.`,m:'sad'};if(h===1)return{t:'Last energy bar! Make it count.',m:'think'};return null}
function arPlan(){try{if(hpLeft()<=0)return arEnergy();const v=vis(),S=st().s,open=M.N.filter(x=>v[x.id]==='a'),pen={s:0,b:0,e:1.5,g:2.5,k:2,z:4,x:-1},
 tw=x=>(x.kind==='b'||x.kind==='e')?twOf(x.id):'',sc=x=>TIERS.indexOf(par(x).tier)*2+(pen[x.kind]||0)+(tw(x)==='bounty'?-1.5:0)+(vHint(x)?-1:0)+x.d*.15,
 fresh=open.filter(x=>!((S[x.id]||0)>0)).sort((a,b)=>sc(a)-sc(b));
 if(fresh.length){const x=fresh[0],p=par(x);
  return{id:x.id,m:'happy',t:tw(x)==='bounty'?`Try ${x.name}: a Bounty is on today, coins ×2 for stars!`:x.kind==='x'?`The vault at ${x.name} is open! Big loot inside.`:x.kind==='z'?`${x.name}: ${bossN()||'the Supreme General'} waits there. Ready?`:x.kind==='k'?`The Gate is open! Try ${x.name}.`:vHint(x)?`Try ${x.name}: win it with ⭐⭐⭐ and a vault appears!`:p.tier==='Easy'?`Try ${x.name}, there are easy stars there.`:`Try ${x.name} next. Every win lifts the fog.`}}
 const gl=M.N.find(x=>x.kind==='k'&&v[x.id]==='l'),rp=M.N.filter(x=>(S[x.id]||0)>0&&S[x.id]<3&&x.kind!=='x').sort((a,b)=>(S[a.id]||0)-(S[b.id]||0)||a.d-b.d)[0];
 if(gl&&rp)return{id:rp.id,m:'think',t:`The Gate needs ⭐ ${gNeed()}. Replay ${rp.name} for more stars!`};
 if(rp)return{id:rp.id,m:'think',t:`Replay ${rp.name} for more stars. I believe in ⭐⭐⭐!`};
 return{m:'cheer',t:st().d?'Everything here is cleared! Try another region or world.':'Pick a glowing battle and let’s go!'}}catch(e){return null}}
function arTip(step){try{const v=vis(),k=((step%4)+4)%4;
 if(k===0)return arPlan();
 if(k===1){const x=M.N.find(y=>v[y.id]&&v[y.id]!=='s'&&v[y.id]!=='l'&&(y.kind==='b'||y.kind==='e')&&twOf(y.id));return x?{m:'wow',id:x.id,t:twLine(twOf(x.id),x.name)}:null}
 if(k===2){const nv=M.N.filter(y=>y.kind==='x'&&!v[y.id]).length;return nv?{m:'think',t:'A vault is sleeping on this map. Look for a 🗝️ and earn ⭐⭐⭐ next to it!'}:null}
 if(Math.floor(step/4)%2===1&&bossN()){const z=M.N.find(y=>y.kind==='z'),cl=z&&v[z.id]&&v[z.id]!=='s'&&v[z.id]!=='l';return{m:'think',t:cl?`${bossN()} is waiting at the end of this road. Clear the Gate first!`:`${bossN()} rules this map. Beat the route generals and open the Gate!`}}
 return arOn()?{m:'happy',t:'Tap any battle and I’ll explain its omen chip in plain words.'}:null}catch(e){return null}}
window.__wmAris={plan:arPlan,tip:arTip,energy:arEnergy};
window.__wm={WMAPS,WREG,build,vis,par,wmUI,sums,M,st,wid}; try{profUI()}catch(e){}
})();
