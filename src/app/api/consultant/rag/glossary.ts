/**
 * Building words RO / NL → the English words of the library (most articles are
 * in English). Keys are word STARTS, lowercase without diacritics: "gard"
 * covers gard, garduri, gardul. Longest start wins, so "gradini" can differ
 * from "grad". Add a line when testers ask with a word that finds nothing.
 */
const RO = `
acoperis: roof roofing
acusti: acoustic sound
adancim: depth deep
acces: access
aer: air
argil: clay
asambl: assembly
aerisi: ventilation
afara: outdoor exterior
alee: path access
amenaj: design layout
amplas: placement setback
ancor: anchor
anexa: annex outbuilding
anexe: annex outbuilding
apa: water
apei: water
arbor: tree
architect: architect
arhitect: architect
asigurar: insurance
autoriz: permit
avans: upfront payment deposit
aviz: approval
baie: bathroom
bai: bathroom
balustrad: railing guardrail
banc: bank loan
baterie: battery
beton: concrete
birou: office desk
blat: counter worktop
bransa: utility connection
buget: budget cost
bucatari: kitchen
burlan: downpipe gutter
cabl: cable
cada: bathtub
cadastr: cadastre land registry
caldur: heat heating
camer: room
camin: chimney manhole
canaliz: sewage sewer drainage
canapea: sofa
casa: house home
case: house home
certificat: certificate
chiuvet: sink
cladir: building
clasic: traditional
climatiz: cooling hvac
condens: condensation moisture vapour
constructi: construction building
constructor: contractor builder
construi: construction build
contract: contract
copac: tree
copii: children
copil: child
copertin: canopy
cost: cost price
coridor: corridor
cresc: grow
cumpar: buy purchase
curat: cleaning maintenance
curent: electricity electrical
curte: garden yard
cutremur: seismic earthquake
debara: storage closet
debit: flow
decor: decoration
demont: demountable reversible
depozit: storage
deschid: opening
dimensiun: dimensions size
distant: distance setback clearance
dizabil: accessibility wheelchair
document: documents
drenaj: drainage drain
dormitor: bedroom
dulap: wardrobe cabinet storage
durat: duration timeline
durabil: sustainable durable
dureaz: duration time timeline
dus: shower
echipament: equipment
electric: electrical electricity
energ: energy
etans: airtightness seal
etaj: storey floor
executi: construction execution
extind: extension
faianta: tiles
fatad: facade cladding
fereast: window
ferestr: window
finant: financing loan
finisaj: finishes
fos: septic
fotovolta: solar photovoltaic pv
frig: cold cooling
fum: smoke
fundati: foundation
garaj: garage parking
garanti: guarantee warranty
gard: fence fencing
geam: glazing window
gips: gypsum plasterboard
gradin: garden
gratar: bbq grill
greutat: weight
grind: beam
gros: thickness
grosim: thickness
haine: clothing wardrobe
hol: hallway corridor entrance
ieftin: cheap cost
iluminar: lighting
inalt: height
inaltim: height
incalzir: heating
incendi: fire
inchidere: enclosure
inclin: slope pitch
inghet: frost
inginer: engineer
insonoriz: sound insulation acoustic
instalati: installations mep
instalator: plumbing
interior: interior
intimitat: privacy
inspecti: inspection
intretin: maintenance
invelitoar: roofing covering
iarna: winter
izolat: insulation
izolati: insulation
jardinier: planter
jgheab: gutter
largim: width
lat: width
latim: width
lege: law regulation
legea: law regulation
lemn: timber wood
living: living room
locuint: house home dwelling
lumin: light lighting daylight
lungim: length
macara: crane
magazi: shed storage
mansard: attic
masina: car
masa: table
mese: table
material: materials
mediu: environment
membran: membrane
mobil: furniture
modul: module modular
montaj: assembly installation
montat: assembly installation
mucegai: mould moisture
munca: work
norma: norm standard
notar: notary
nisip: sand
oras: city urban
panou: panel
panouri: panel
panta: slope gradient
parcar: parking
pardose: floor flooring
parter: ground floor
pasiv: passive house
pat: bed
pavaj: paving
peret: wall
perete: wall
pergol: pergola
piatra: stone gravel
piatr: stone gravel
pilon: pile screw piles
pilot: pile screw piles
piscin: pool
placa: slab
placar: cladding
plan: plan
plant: plant planting
plata: payment
platesc: fee cost payment
ploaie: rain rainwater rainfall stormwater
podea: floor flooring
pom: tree
pomp: pump
prag: threshold
prefabric: prefab prefabricated
presiun: pressure
pret: price cost
primari: town hall municipality permit
priza: socket outlets
prize: socket outlets
proiect: project design
propriet: property ownership
racord: utility connection
ramp: ramp
raftu: shelf shelving
recepti: reception handover inspection
reciclar: recycling
recicl: recycling
regul: rules regulation
renov: renovation
reverberat: reverberation
rezist: strength resistance
risip: waste
rosturi: joints
rotil: wheelchair accessibility
sat: village rural
satul: village rural
saun: sauna
scara: stairs
scari: stairs
scaun: chair
scurger: drainage drain
semnatur: signature
septic: septic
sipca: batten
sipci: batten
solar: solar
sol: soil
spati: space clearance
spalat: laundry washing
stalp: post column
standard: standard
strada: street road traffic
stradal: street road traffic
strat: layers buildup
streas: eaves overhang
structur: structure structural
sufrageri: living room dining
suprafat: area surface
surub: screw screw piles
suruburi: screw screw piles
tabla: metal sheet
tavan: ceiling
tax: tax fee
teav: pipe
tevi: pipe
temperatur: temperature
teras: terrace deck
teren: land plot site
termen: deadline time
termic: thermal
tamplar: joinery windows
tigla: tile
trafic: traffic
transport: transport truck delivery
trepte: steps stairs
umbra: shade
umbri: shade shading
umezeal: moisture damp
umiditat: humidity moisture
ulei: oil
urbanism: urbanism urban planning
usa: door
usi: door
utilitat: utilities
vant: wind
vapor: vapour
vara: summer
vata: mineral wool insulation
vecin: neighbour boundary
ventil: ventilation
verde: green
verific: check inspection
vopse: paint
vopsi: paint
zapada: snow
zapez: snow
zgomot: noise sound acoustic
zid: wall
zidar: masonry
`;

const NL = `
aanbouw: extension
aanrecht: counter worktop
afstand: distance setback
afvoer: drainage drain
badkamer: bathroom
bijgebouw: annex outbuilding
bouwen: construction build
brand: fire
buren: neighbour boundary
buur: neighbour boundary
dak: roof
dikte: thickness
deur: door
erfgrens: boundary
fundering: foundation
geluid: noise sound acoustic
helling: slope
heipal: pile
hoogte: height
hout: timber wood
huis: house home
isolat: insulation
kamer: room
kelder: basement
keuken: kitchen
kosten: cost price
kraan: crane
kruipruimte: crawl space
muur: wall
wand: wall
plafond: ceiling
prijs: price cost
raam: window
ramen: window
regen: rain rainwater
riool: sewage sewer
schroefpa: screw piles
schuur: shed storage
schutting: fence fencing
slaapkamer: bedroom
stopcontact: socket outlets
trap: stairs
tuin: garden
vergunning: permit
verlichting: lighting
verwarming: heating
vloer: floor flooring
vocht: moisture
vorst: frost
werkkamer: home office
woning: house home dwelling
zolder: attic
zonnepan: solar photovoltaic pv
`;

const parse = (s: string): [string, string[]][] =>
  s.trim().split("\n").map((l) => {
    const i = l.indexOf(":");
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().split(" ")];
  });

const STARTS = new Map<string, string[]>([...parse(NL), ...parse(RO)]);
const LONGEST = Math.max(...[...STARTS.keys()].map((k) => k.length));

/** Short starts ("apa", "usa", "bai") match whole words only, plus an ending of up to 2 letters. */
const MAX_ENDING_OF_SHORT = 2;

/** English words for a Romanian / Dutch word (normalised), or [] when it is not in the list. */
export function toLibraryWords(word: string): string[] {
  for (let n = Math.min(word.length, LONGEST); n >= 3; n--) {
    const hit = STARTS.get(word.slice(0, n));
    if (hit && (n > 3 || word.length - n <= MAX_ENDING_OF_SHORT)) return hit;
  }
  return [];
}
