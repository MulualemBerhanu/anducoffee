export const regions = ["Yirgacheffe", "Sidama", "Guji", "West Arsi"] as const;
export const processes = ["Natural", "Washed", "Honey"] as const;

export type Region = (typeof regions)[number];
export type Process = (typeof processes)[number];

export type Lot = {
  id: string;
  code: string;
  name: string;
  region: Region;
  place: string;
  station: string;
  altitude: number;
  process: Process;
  source: "garden" | "station";
  variety: string;
  score: number;
  notes: string[];
  profile: string;
  bags: number;
  harvest: string;
  status: "Sample ready" | "In the lab" | "On the beds" | "At the station";
};

export const lots: Lot[] = [
  {
    id: "idido-014",
    code: "IDD-014",
    name: "Idido",
    region: "Yirgacheffe",
    place: "Idido, Gedeo",
    station: "Idido",
    altitude: 2040,
    process: "Natural",
    source: "garden",
    variety: "Heirloom",
    score: 87.25,
    notes: ["jasmine", "bergamot", "white peach"],
    profile:
      "Jasmine opens the cup, bergamot keeps it bright, and white peach stays after the sip.",
    bags: 36,
    harvest: "2026/27",
    status: "Sample ready",
  },
  {
    id: "konga-006",
    code: "KNG-006",
    name: "Konga",
    region: "Yirgacheffe",
    place: "Konga, Gedeo",
    station: "Idido",
    altitude: 1985,
    process: "Washed",
    source: "station",
    variety: "Heirloom",
    score: 86.5,
    notes: ["lemon zest", "black tea", "cane sugar"],
    profile: "Lemon zest and black tea on the nose, with cane sugar in a clean finish.",
    bags: 28,
    harvest: "2026/27",
    status: "In the lab",
  },
  {
    id: "halo-021",
    code: "GDB-021",
    name: "Halo",
    region: "Yirgacheffe",
    place: "Gedeb, Gedeo",
    station: "Idido",
    altitude: 2080,
    process: "Natural",
    source: "garden",
    variety: "Heirloom",
    score: 88,
    notes: ["strawberry", "cocoa nib", "florals"],
    profile: "Strawberry and cocoa nib up front, with florals running underneath.",
    bags: 22,
    harvest: "2026/27",
    status: "Sample ready",
  },
  {
    id: "cheri-011",
    code: "CHR-011",
    name: "Cheri",
    region: "Sidama",
    place: "Cheri, Sidama",
    station: "Cheri",
    altitude: 2090,
    process: "Washed",
    source: "station",
    variety: "Heirloom",
    score: 86.75,
    notes: ["orange blossom", "bergamot", "honey"],
    profile: "Orange blossom and bergamot, closing on honey without weight.",
    bags: 48,
    harvest: "2026/27",
    status: "Sample ready",
  },
  {
    id: "bensa-003",
    code: "BNS-003",
    name: "Bensa",
    region: "Sidama",
    place: "Bensa, Sidama",
    station: "Cheri",
    altitude: 1960,
    process: "Honey",
    source: "garden",
    variety: "Heirloom",
    score: 86,
    notes: ["apricot", "brown sugar", "tea rose"],
    profile: "Apricot and brown sugar, with a tea-rose aroma that lifts the cup.",
    bags: 18,
    harvest: "2026/27",
    status: "On the beds",
  },
  {
    id: "buleye-019",
    code: "BLY-019",
    name: "Buleye",
    region: "Guji",
    place: "Hambela, Guji",
    station: "Hambela",
    altitude: 2110,
    process: "Natural",
    source: "garden",
    variety: "Heirloom",
    score: 88.5,
    notes: ["blueberry", "dark chocolate", "jasmine"],
    profile: "Blueberry and dark chocolate, jasmine lingering at the edges.",
    bags: 40,
    harvest: "2026/27",
    status: "Sample ready",
  },
  {
    id: "uraga-008",
    code: "URG-008",
    name: "Uraga",
    region: "Guji",
    place: "Uraga, Guji",
    station: "Hambela",
    altitude: 1920,
    process: "Washed",
    source: "station",
    variety: "Heirloom",
    score: 85.75,
    notes: ["peach", "cocoa", "sweet lime"],
    profile: "Peach and cocoa, cut with a line of sweet lime.",
    bags: 30,
    harvest: "2026/27",
    status: "At the station",
  },
  {
    id: "nensebo-004",
    code: "NSB-004",
    name: "Nensebo",
    region: "West Arsi",
    place: "Nensebo, West Arsi",
    station: "Nensebo",
    altitude: 2010,
    process: "Natural",
    source: "garden",
    variety: "Heirloom",
    score: 87.5,
    notes: ["tropical fruit", "honeycomb", "black tea"],
    profile: "Tropical fruit and honeycomb, finished with black tea.",
    bags: 32,
    harvest: "2026/27",
    status: "In the lab",
  },
];

export const gardens = lots.filter((lot) => lot.source === "garden");

export const paths = [
  {
    id: "gardens",
    num: "01",
    title: "Single gardens",
    kicker: "The Garden Return",
    text: "Growers with at least two hectares sell under their own garden name. Teke finds the buyer, sends the sample, and grades the lot. As much as eighty-eight percent of the price returns to the garden. A contract is accepted only when the grower agrees the number.",
    href: "/partners",
    link: "Meet the program",
  },
  {
    id: "stations",
    num: "02",
    title: "Stations",
    kicker: "Four hills",
    text: "Where one garden cannot fill a lot, a station can. Ripe cherries from neighboring plots are collected the same day and processed washed, honey, natural, or as a small experiment — at Idido, Cheri, Hambela, and Nensebo.",
    href: "/origins",
    link: "Visit the stations",
  },
  {
    id: "estates",
    num: "03",
    title: "Estate gardens",
    kicker: "Planted for a long harvest",
    text: "Teke is planting gardens of its own, beginning in Gedeo, with a second site underway in Hambela. Around each estate, an out-grower circle invites neighboring smallholders to pick and feed the soil to the same standard.",
    href: "/story",
    link: "Read the house",
  },
] as const;

export const stations = [
  {
    id: "idido",
    num: "01",
    name: "Idido",
    region: "Yirgacheffe",
    zone: "Gedeo",
    altitude: "2,040 m",
    process: "Natural & washed",
    sensory: "Jasmine, citrus, stone fruit",
    text: "In Gedeo, coffee still grows in the garden, among enset and shade trees, in one of the most closely settled highlands in Africa. The name Yirgacheffe has traveled farther than the town. It is used for coffees from across the zone, and the cups people remember still come from places such as Yirgacheffe, Gedeb, and Kochere. At Idido we take fruit from those gardens and decide, lot by lot, whether it wants the clarity of a washed cup or the fruit of a slow natural.",
  },
  {
    id: "cheri",
    num: "02",
    name: "Cheri",
    region: "Sidama",
    zone: "Sidama",
    altitude: "2,090 m",
    process: "Washed & honey",
    sensory: "Orange blossom, tea, honey",
    text: "Sidama is its own region, home of the Sidama people and a long washed-coffee tradition. Bensa, Cheri, and the high woredas around them tend toward citrus, tea, and a clean sweetness. The Cheri station is built for washed lots, with a smaller honey line beside the tanks. Pulp is composted. Fermentation water is settled and neutralized before it leaves the yard.",
  },
  {
    id: "hambela",
    num: "03",
    name: "Hambela",
    region: "Guji",
    zone: "West Guji",
    altitude: "2,110 m",
    process: "Natural",
    sensory: "Blueberry, cocoa, florals",
    text: "Guji coffee spent years traveling under other names. It belongs to the Guji Oromo highlands, and it tastes like itself: deep fruit, florals, a cocoa finish. Hambela — Buleye and the villages around it — is the heart of this station. Raised beds face the wind. A second estate garden is being planted on this same hillside, so the station and the estate can share a standard of picking.",
  },
  {
    id: "nensebo",
    num: "04",
    name: "Nensebo",
    region: "West Arsi",
    zone: "West Arsi",
    altitude: "2,010 m",
    process: "Natural",
    sensory: "Tropical fruit, honeycomb, tea",
    text: "Nensebo is the coffee woreda of Arsi, pressed against the Sidama highlands. Grain country surrounds it. The coffee is a highland exception: cooler nights, a long dry, and naturals with a tropical, honeyed cup. The woreda became known through the Cup of Excellence. We treat it as its own origin, not as a footnote to its famous neighbors.",
  },
] as const;

export const steps = [
  {
    id: "plant",
    title: "Planting",
    text: "Select quality coffee seeds, raise the seedlings in a nursery, and transplant them into prepared soil.",
  },
  {
    id: "harvest",
    title: "Harvesting",
    text: "Carefully handpick fully ripe coffee cherries.",
  },
  {
    id: "collect",
    title: "Collection",
    text: "Collect the freshly harvested cherries and carry them to the processing station.",
  },
  {
    id: "sort",
    title: "Sorting",
    text: "Separate ripe, high-quality cherries from unripe, damaged, and defective fruit.",
  },
  {
    id: "pulp",
    title: "Pulping",
    text: "Washed and honey lots only. The skin comes off the cherry. A natural keeps the fruit and skips this step.",
  },
  {
    id: "wash",
    title: "Washing",
    text: "Washed lots only. The mucilage is rinsed away. Honey lots keep some of it. Natural lots are not washed.",
  },
  {
    id: "dry",
    title: "Drying",
    text: "Dry the coffee on raised beds, or another suitable surface, until it reaches the right moisture.",
  },
  {
    id: "rest",
    title: "Resting & storage",
    text: "Store the dried coffee under controlled conditions so the quality can settle before hulling.",
  },
  {
    id: "hull",
    title: "Hulling",
    text: "Hull the dried parchment, or the dried cherry, so the dry skin comes away from the bean.",
  },
  {
    id: "mill",
    title: "Milling",
    text: "Mill and grade the green coffee. This is the step that turns a dried lot into coffee ready to cup and pack.",
  },
  {
    id: "cup",
    title: "Quality control & cupping",
    text: "Cup representative samples for aroma, flavor, acidity, body, and overall quality.",
  },
  {
    id: "pack",
    title: "Packaging",
    text: "Pack the approved green coffee in sacks.",
  },
  {
    id: "sell",
    title: "Sales & contracting",
    text: "Meet the buyer, send the sample, agree the price, and close the sale.",
  },
] as const;

export type StepId = (typeof steps)[number]["id"];
export type PathwayId = "washed" | "natural" | "honey";

export const pathways: Record<
  PathwayId,
  {
    label: string;
    line: string;
    stages: readonly StepId[];
    titles?: Partial<Record<StepId, string>>;
    leads?: Partial<Record<StepId, string>>;
    details?: Partial<Record<StepId, string>>;
  }
> = {
  washed: {
    label: "Washed",
    line: "Skin off, mucilage rinsed away, dried as parchment.",
    stages: ["plant", "harvest", "collect", "sort", "pulp", "wash", "dry", "rest", "hull", "mill", "cup", "pack", "sell"],
    titles: { mill: "Sorting & grading" },
    leads: { pulp: "The skin comes off", wash: "The mucilage is rinsed away", dry: "Dried as parchment", hull: "The parchment comes away" },
    details: {
      dry: "Washed lots reach the beds as clean parchment, with the mucilage already rinsed away.",
      hull: "In a washed lot, hulling takes off the dried parchment.",
    },
  },
  natural: {
    label: "Natural",
    line: "The whole cherry dries with the fruit and skin still on.",
    stages: ["plant", "harvest", "collect", "sort", "dry", "rest", "hull", "mill", "cup", "pack", "sell"],
    titles: { mill: "Sorting & grading" },
    leads: { dry: "Dried as whole cherry", hull: "The dried cherry comes away" },
    details: {
      dry: "A natural keeps the fruit. It skips pulping and washing, and the whole cherry goes to the beds.",
      hull: "In a natural, hulling takes off the dried cherry: skin, fruit, and parchment together.",
    },
  },
  honey: {
    label: "Honey",
    line: "Skin off, some mucilage kept, dried as parchment.",
    stages: ["plant", "harvest", "collect", "sort", "pulp", "dry", "rest", "hull", "mill", "cup", "pack", "sell"],
    titles: { mill: "Sorting & grading" },
    leads: { pulp: "The skin comes off", dry: "Dried with the mucilage kept", hull: "The parchment comes away" },
    details: {
      pulp: "Honey lots are pulped like washed lots, then go to the beds without the full wash.",
      dry: "Honey lots keep some of the mucilage on the parchment while they dry. They are not washed first.",
      hull: "In a honey lot, hulling takes off the dried parchment and what is left of the mucilage.",
    },
  },
};

export const stageNotes: Partial<Record<StepId, string>> = {
  plant: "Where we plant, enset and indigenous trees go in with the coffee. Specialty lots are garden coffee: shade-grown, above 1,800 meters.",
  cup: "A small sample is roasted in the lab only so it can be cupped. It is a quality check. The coffee Teke sells stays green.",
  pack: "Approved lots are packed as green coffee, in sacks.",
  sell: "Teke finds the buyer, sends the sample, and grades the lot. A contract is accepted only when the grower agrees the number.",
};

export const practices = [
  {
    title: "No seal we have not earned",
    text: "The gardens we plant and the fruit we buy are grown without synthetic fertilizer, insecticide, or pesticide. Compost is fallen leaves, cut weeds, manure, and coffee pulp. That is the practice. An organic certifier has not signed a seal, and we do not print one.",
  },
  {
    title: "Shade, above 1,800 m",
    text: "Specialty lots are garden coffee: shade-grown, mixed with food crops, above 1,800 meters. Where we plant, enset and indigenous trees go in with the coffee. Enset holds rainy-season water and lets it back into the soil through the dry months.",
  },
  {
    title: "The water leaves clean",
    text: "Pulp and fermentation water can sour a stream if they leave the yard untreated. We compost the pulp, settle the organic matter, and neutralize the acidity before water leaves a station.",
  },
] as const;

export const standards = [
  {
    title: "Origin",
    text: "Ethiopian coffee, traceable to zone, woreda, kebele, and garden.",
  },
  {
    title: "SCA protocol",
    text: "Every lot on the offer sheet is cupped in Addis Ababa to the SCA protocol.",
  },
  {
    title: "Q practice",
    text: "Processing decisions are made with Q-grader discipline, from cherry reception to final grade.",
  },
] as const;

export const storySections = [
  {
    id: "line",
    heading: "One line, from tree to sack",
    paragraphs: [
      "Teke exists to carry a garden's green coffee out with its name intact. Too many coffees change hands until the only name left is a region. We keep the other names: the zone, the woreda, the kebele, the garden, the day the cherry came in.",
      "The cupping lab is in Addis Ababa. The work of the harvest is east of the Rift, on volcanic soils that have long given Ethiopia its most celebrated cups. We cannot swear the ash is the reason. We can taste the result.",
    ],
  },
  {
    id: "sources",
    heading: "Three ways a lot begins",
    paragraphs: [
      "Some coffees are single gardens, sold under the grower’s own name through the Garden Return. Some are station lots, built from neighboring plots and processed under one roof. Some, in the seasons ahead, will be estate coffees from gardens Teke is planting now.",
      "The first estate is underway in Gedeo. A second is being prepared in Hambela, Guji. Wherever we plant, we also open an out-grower circle, so smallholders beside the estate can work to the same picking and soil standard and still sell as themselves.",
    ],
  },
  {
    id: "garden",
    heading: "Grown as a garden, not a field",
    paragraphs: [
      "Our specialty lots are shade-grown above 1,800 meters, in mixed plots where coffee shares ground with food crops. That garden style keeps the soil fed and produces the sweet, fruity, floral cups typical of these highlands.",
      "We do not use synthetic fertilizer, insecticide, or pesticide, and neither do the gardens we buy from. Compost is made from fallen leaves, cut weeds, manure, and coffee pulp. A certifier’s seal is a separate step. The practice is already the rule.",
    ],
  },
  {
    id: "ground",
    heading: "What we return to the ground",
    paragraphs: [
      "Where we plant, indigenous shade and enset go in with the coffee. Enset holds rainy-season water in its trunk and lets it back into the soil through the dry months. Leaves that fall become the next compost. For every stretch of coffee, the hillside stays a hillside, not a bare crop.",
      "At the wet mill, pulp and fermentation water are the dangerous leftovers. Together they can strip oxygen from a stream and sour it. We settle the organic matter and neutralize the acidity before water leaves the station.",
    ],
  },
  {
    id: "people",
    heading: "What we return to the grower",
    paragraphs: [
      "A station is also a place of work — through the harvest, and in the quieter months of milling, maintenance, and planting. The larger promise is the Garden Return.",
      "A grower with two hectares or more can sell under their own name. Teke finds the market, sends samples, and cups and grades the lot. We keep a transparent share for that work. As much as eighty-eight percent of the price goes back to the garden. Nothing is final until the grower agrees the price, and the buyer can see how the number was made.",
    ],
  },
] as const;

export const principles = [
  {
    title: "Price, in the open",
    text: "Teke’s share covers the sample and the grade. The rest returns to the garden. Contracts move only when the grower accepts the price. The coffee is sold under the garden’s name.",
  },
  {
    title: "Traceable to the tree line",
    text: "Every single-garden lot can be followed to state, zone, woreda, kebele, and garden. Station lots name the mill, the altitude, and the process. If we cannot say where it stood, we do not put it on the sheet.",
  },
  {
    title: "A cup worth the name",
    text: "We connect buyers with gardens that already care about picking and drying. Every offer is cupped in Addis. If it does not clear a specialty standard, it does not carry a Teke lot code.",
  },
] as const;

export const volumes = ["A first sample", "Several bags", "A season’s program"] as const;

export const credits = [
  { name: "Ripe cherry", author: "Roger Burger", license: "CC0" },
  { name: "Cherry cluster", author: "Daniel Case", license: "CC BY-SA 4.0" },
  { name: "Green coffee", author: "Michael Allen Smith", license: "CC BY-SA 2.0" },
  { name: "Highland, Ethiopia", author: "Barrowbob", license: "CC BY-SA 4.0" },
] as const;
