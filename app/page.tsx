"use client";

import { useEffect, useRef, useState } from "react";

type Player = { id: string; name: string; score: number };
type Answer = { id: string; playerId: string; name: string; text: string; question: number; house?: boolean };
type Matchup = { id: string; prompt: string; playerIds: string[] };
type Announcer = { name: string; icon: string; line: string };
type Phase = "home" | "lobby" | "countdown" | "prompt" | "vote-intro" | "vote" | "reveal" | "scores" | "final";
type GameState = { phase: Phase; room: string; players: Player[]; round: number; prompts: string[]; promptHistory: string[]; matchups: Matchup[]; assignments: Record<string, number[]>; questionCount: 1 | 2; activeQuestion: number; answers: Answer[]; votes: Record<string, string>; lastPoints: Record<string, number>; lastMedals?: Record<string, number[]>; announcer?: Announcer; highlights?: Answer[]; deadline?: number };
type PeerConnection = { peer: string; open: boolean; send: (data: unknown) => void; on: (event: string, cb: (data?: any) => void) => void; close: () => void };
type PeerInstance = { id: string; on: (event: string, cb: (data?: any) => void) => void; connect: (id: string) => PeerConnection; destroy: () => void };

declare global { interface Window { Peer: new (id?: string, options?: Record<string, unknown>) => PeerInstance } }

const ONE_ANSWER_PROMPTS = [
  "Noah’s funniest announcement on the ark: ____.",
  "A silly name for a Christian coffee shop: ____.",
  "The unofficial 11th commandment: Thou shalt not ____.",
  "The animal Noah had to remind to use an inside voice: ____.",
  "A surprising instrument to add to the worship band: ____.",
  "A youth pastor’s secret superpower: ____.",
  "The snack most likely to appear at every church event: ____.",
  "A new name for the book of Acts: ____.",
  "What David packed for his big day with Goliath: ____.",
  "The most surprising dish at the church potluck: ____.",
  "The first game played on Noah’s ark: ____.",
  "A new flavor of Sunday school snack: ____.",
  "The most useful miracle at cleanup time: ____.",
  "The disciples’ group-chat name: ____.",
  "On the eighth day, everyone took time for ____.",
  "A church sign that would make everyone smile: ____.",
  "The name of Moses’ wilderness travel agency: ____.",
  "The one thing Jonah did not pack for his trip: ____.",
  "The camel's favorite road-trip snack: ____.",
  "A surprising thing to hear from a talking donkey: ____.",
  "The name of Daniel's lion-taming podcast: ____.",
  "The first item sold at the manna food truck: ____.",
  "A terrible name for a boat built by Noah: ____.",
  "The reason the wise men stopped for directions: ____.",
  "Something you should never bring to a church potluck: ____.",
  "The title of David's newest shepherding song: ____.",
  "What Zacchaeus shouted from the tree: ____.",
  "The most competitive Sunday school game: ____.",
  "A rejected name for the Garden of Eden: ____.",
  "The disciples knew it was going to be a long day when ____.",
  "The best way to make forty years in the wilderness fly by: ____.",
  "A Bible character's unlikely hidden talent: ____.",
  "The sign outside the ark's animal cafeteria: ____.",
  "A new holiday celebrating church volunteers: ____.",
  "The youth group's most mysterious lost-and-found item: ____.",
  "A phrase that would make a choir director nervous: ____.",
  "The name of the fastest camel in Jerusalem: ____.",
  "The strangest thing to find in a shepherd's lunchbox: ____.",
  "What the lions wrote in Daniel's yearbook: ____.",
  "A new event for the Bible-times Olympics: ____.",
  "The worst possible sound during silent prayer: ____.",
  "The church bake-sale item nobody can resist: ____.",
  "What Noah said when the rain finally stopped: ____.",
  "The title of Paul's travel memoir: ____.",
  "A slogan for Bethlehem's tourism office: ____.",
  "The most dramatic way to announce snack time: ____.",
  "A tiny miracle that would improve every Monday: ____.",
  "The name of a Bible-themed amusement park ride: ____.",
  "What the sheep do when the shepherd takes a day off: ____.",
  "An unusual prize for memorizing a Bible verse: ____.",
  "The secret ingredient in a legendary church casserole: ____.",
  "A suspicious message in the disciples' group chat: ____.",
  "The first thing to sell out at the ark gift shop: ____.",
  "A funny excuse for being late to worship practice: ____.",
  "The name of a wilderness weather forecast: ____.",
  "What Goliath should have put on his résumé: ____.",
  "The unofficial mascot of the church nursery: ____.",
];

const CHRISTIAN_COMEDY_PROMPTS = [
  "The real reason the church coffee is called a bold roast: ____.",
  "The sentence every pastor hopes nobody says right before the service: ____.",
  "A suspicious new flavor of communion bread: ____.",
  "The worship leader knew the song was going badly when ____.",
  "A terrible slogan for the church nursery: ____.",
  "The youth pastor's most questionable object lesson involved ____.",
  "The one announcement guaranteed to wake up the back row: ____.",
  "A rejected name for the church softball team: ____.",
  "The strangest thing ever donated to a church rummage sale: ____.",
  "The real reason everyone volunteers for potluck cleanup: ____.",
  "A Bible-themed name for a Wi-Fi network: ____.",
  "The worst possible password for the church Wi-Fi: ____.",
  "A surprising item hidden inside the pastor's podium: ____.",
  "The church van's unofficial warning label: ____.",
  "The only thing powerful enough to stop a church potluck line: ____.",
  "The most dramatic possible way to pass the offering plate: ____.",
  "A new church holiday nobody asked for: ____.",
  "The title of a reality show about the church choir: ____.",
  "The choir's secret signal that means, 'We are completely lost': ____.",
  "A terrible first line for a Sunday morning welcome: ____.",
  "The strangest reason someone saved a seat at church: ____.",
  "The church greeter's unexpected catchphrase: ____.",
  "A snack that could divide an entire youth group: ____.",
  "The youth group's rejected mascot: ____.",
  "A church camp activity that lasted exactly eleven seconds: ____.",
  "The worst thing to discover in your sleeping bag at church camp: ____.",
  "A talent nobody expected at the church talent show: ____.",
  "A worship song title written by a very hungry person: ____.",
  "The real meaning of 'joyful noise' in the toddler room: ____.",
  "A new Olympic sport invented during Vacation Bible School: ____.",
  "The VBS craft that accidentally became too powerful: ____.",
  "A headline from the wildest church business meeting ever: ____.",
  "The least useful spiritual gift during a church picnic: ____.",
  "A suspicious excuse for skipping choir practice: ____.",
  "The secret ingredient in the pastor's famous chili: ____.",
  "The strangest prize in a Bible-trivia competition: ____.",
  "A rejected title for the weekly church bulletin: ____.",
  "The church organist's unlikely side hustle: ____.",
  "Something you never want to hear from the church sound booth: ____.",
  "The name of a Christian superhero whose power is oddly specific: ____.",
  "The villain in a church-camp movie would be called ____.",
  "A Christian bookstore section that probably should not exist: ____.",
  "The bumper sticker on the slowest church van: ____.",
  "A terrible flavor for a Bible-study snack: ____.",
  "The sentence that always adds twenty minutes to a church meeting: ____.",
  "A very unhelpful church-directory photo pose: ____.",
  "The forgotten verse of 'This Little Light of Mine' mentions ____.",
  "The fellowship hall's greatest unsolved mystery: ____.",
  "A surprising thing to find written on a prayer-request card: ____.",
  "The church's new drive-through ministry accidentally offers ____.",
  "A rejected name for a Christian dating app: ____.",
  "The most awkward thing to happen during the moment of silence: ____.",
  "The pastor's sermon illustration would have worked better without ____.",
  "The church's new mascot made its entrance by ____.",
  "A miracle every parent quietly requests during children's church: ____.",
  "The announcement that caused every teenager to look up immediately: ____.",
  "The church bake sale's most intimidating dessert: ____.",
  "The one casserole brave enough to require a warning label: ____.",
  "The name of a fragrance inspired by Sunday morning: ____.",
  "The strange new feature in the deluxe church pew: ____.",
  "A reason the baptismal water might start bubbling: ____.",
  "The least convincing reason for arriving halfway through the sermon: ____.",
  "The church secretary's secret code name: ____.",
  "What the puppets say after the children's sermon is over: ____.",
  "The most dramatic item on the church lost-and-found table: ____.",
  "A rejected name for the senior-adult bowling team: ____.",
  "The sign that the church picnic has become too competitive: ____.",
  "The one thing nobody wants to hear before a three-hour choir rehearsal: ____.",
  "An unusual upgrade for the offering plate: ____.",
  "The reason the church bells rang at 3 a.m.: ____.",
  "The title of a cooking show hosted by church ladies: ____.",
  "The most dangerous phrase at a committee meeting: 'Let's also ____.'",
  "What the pastor really means by 'one final thought': ____.",
  "A terrible way to demonstrate faith during an object lesson: ____.",
  "The church camp counselor's emergency announcement: ____.",
  "A strange thing for the congregation to say in unison: ____.",
  "The unofficial eleventh fruit of the Spirit: ____.",
  "The surprise guest nobody expected at the nativity play: ____.",
  "The wise men's fourth gift, which was wisely left at home: ____.",
  "The angel's rejected opening line to the shepherds: ____.",
  "Noah's least helpful animal passenger: ____.",
  "The animal most likely to be banned from Noah's ark talent show: ____.",
  "What Noah wrote in his one-star review of the weather: ____.",
  "The ark's most ridiculous onboard amenity: ____.",
  "The first complaint filed aboard Noah's ark: ____.",
  "The name of Noah's animal-roommate matching service: ____.",
  "The sign posted outside Daniel's lions' den: ____.",
  "What the lions whispered when Daniel walked in: ____.",
  "Daniel's surprisingly effective lion-calming technique: ____.",
  "David's rejected strategy for defeating Goliath: ____.",
  "What Goliath's mother packed in his lunch: ____.",
  "The title of David's pre-battle pump-up song: ____.",
  "The first thing Jonah said after getting back on dry land: ____.",
  "Jonah's least flattering nickname inside the fish: ____.",
  "The fish's review of having Jonah as a houseguest: ____.",
  "Moses' most awkward announcement after reaching the Red Sea: ____.",
  "The wilderness snack nobody wanted after forty years: ____.",
  "The Israelites' rejected name for their wilderness hiking club: ____.",
  "A feature Moses wished his staff had included: ____.",
  "The sign at the entrance to the Promised Land: ____.",
  "What Zacchaeus forgot to check before climbing the tree: ____.",
  "The review Zacchaeus left for his favorite tree branch: ____.",
  "The disciples' group chat went silent immediately after Peter typed ____.",
  "The disciples' most confusing inside joke: ____.",
  "The least useful thing to bring on a fishing trip with Peter: ____.",
  "What the disciples ordered at the late-night drive-through: ____.",
  "The rejected title of Paul's travel blog: ____.",
  "Paul knew the road trip was off to a rough start when ____.",
  "The strangest souvenir Paul brought home from his travels: ____.",
  "The name of Samson's least successful hair product: ____.",
  "Samson's barber's final words before the haircut: ____.",
  "The most unexpected item in Esther's royal closet: ____.",
  "Esther's palace group-chat name: ____.",
  "Ruth's secret technique for winning every harvest competition: ____.",
  "The first thing Adam blamed on the talking snake: ____.",
  "The Garden of Eden's rejected theme-park attraction: ____.",
  "The serpent's least convincing sales pitch: ____.",
  "The name of a cooking show filmed in the Garden of Eden: ____.",
  "A terrible name for a manna-based breakfast cereal: ____.",
  "The manna food truck's least popular menu item: ____.",
  "The commandment most likely to appear on a refrigerator magnet: ____.",
  "A Bible character who would be surprisingly good at karaoke: ____.",
  "A Bible character's funniest possible social-media username: ____.",
  "The Bible-times invention that was immediately recalled: ____.",
  "A terrible slogan for camel rental in Bethlehem: ____.",
  "The most suspicious item for sale in a Bible-times marketplace: ____.",
  "The sport nobody wants added to the Bible-times Olympics: ____.",
  "A complaint overheard in the longest line at the heavenly banquet: ____.",
  "The cloud's unexpected announcement before the pillar started moving: ____.",
  "The funniest possible name for a shepherd's sheepdog: ____.",
  "The sheep's secret plan when the shepherd falls asleep: ____.",
  "A psalm written after stepping on a toy in the dark: ____.",
  "The proverb your grandmother would add to the Bible: ____.",
  "A beatitude written specifically for exhausted parents: ____.",
  "Finish this questionable proverb: Better one cookie in the hand than ____.",
  "The title of a Bible story retold as a game show: ____.",
  "A modern convenience that would confuse everyone in Bible times: ____.",
  "The worst thing to shout while marching around Jericho: ____.",
  "The Jericho marching band's rejected song choice: ____.",
  "The real reason the walls of Jericho finally gave up: ____.",
  "Something surprisingly difficult to explain to a camel: ____.",
  "The camel's excuse for holding up the caravan: ____.",
  "A rejected flavor of locust served by John the Baptist: ____.",
  "The strangest headline in the Bethlehem Daily News: ____.",
  "A Bible-times job that desperately needed better advertising: ____.",
  "The name of a sitcom about twelve disciples sharing one house: ____.",
  "The funniest possible ending to a very serious sermon: ____.",
];

const PROMPT_TEMPLATES = [
  "The worst slogan for {topic}: ____.", "A rejected mascot for {topic}: ____.",
  "The secret password at {topic}: ____.", "The strangest rule at {topic}: ____.",
  "The funniest thing overheard at {topic}: ____.", "A snack nobody expected at {topic}: ____.",
  "The official dance move of {topic}: ____.", "A suspicious announcement at {topic}: ____.",
  "The least helpful invention for {topic}: ____.", "A terrible souvenir from {topic}: ____.",
  "The one thing guaranteed to cause giggles at {topic}: ____.", "A surprising new job at {topic}: ____.",
  "The title of a reality show about {topic}: ____.", "A warning label for {topic}: ____.",
  "The newest attraction at {topic}: ____.", "A nickname that {topic} definitely did not request: ____.",
  "The most dramatic entrance at {topic}: ____.", "A rejected theme song for {topic}: ____.",
  "The oddest item in the lost-and-found at {topic}: ____.", "The headline after a wild day at {topic}: ____.",
  "The unofficial uniform at {topic}: ____.", "A sign that would confuse everyone at {topic}: ____.",
  "The worst possible weather forecast for {topic}: ____.", "A new holiday inspired by {topic}: ____.",
  "The souvenir T-shirt from {topic} says: ____.", "A tiny problem that became a huge deal at {topic}: ____.",
  "The most unexpected sound at {topic}: ____.", "A silly reason to arrive late to {topic}: ____.",
  "The best name for a food truck parked at {topic}: ____.", "A brand-new competition held at {topic}: ____.",
  "The thing everyone pretends not to notice at {topic}: ____.", "A five-star review of {topic} would say: ____."
];

const PROMPT_TOPICS = [
  "Noah's ark", "the church potluck", "the youth room", "Sunday school", "the Garden of Eden", "the wilderness campout", "Bethlehem", "Jericho", "the disciples' group chat", "Daniel's lion den", "David's sheep pasture", "Jonah's boat ride", "the manna food truck", "the church nursery", "worship-band rehearsal", "the ark gift shop", "a Bible-times Olympics", "the wise men's road trip", "Zacchaeus's treehouse", "the camel parking lot", "the choir loft", "the fellowship hall", "the church bake sale", "a shepherd convention", "the Red Sea beach day", "the promised-land welcome center", "the church picnic", "a Bible-character talent show", "the Sunday-morning coffee line", "the volunteer appreciation dinner", "a biblical petting zoo", "the greatest church game night ever"
];

const GENERAL_TOPICS = [
  "the school cafeteria", "a family road trip", "the neighborhood block party", "a birthday party", "the grocery store", "a pet talent show", "the dentist's waiting room", "a camping trip", "the school bus", "a backyard barbecue", "a science fair", "the town parade", "a sleepover", "the local library", "a miniature golf course", "the zoo", "an amusement park", "a water park", "a cooking contest", "the lost-and-found", "a superhero headquarters", "a secret clubhouse", "a robot convention", "a pirate ship", "a space station", "the moon", "a time machine", "a haunted-but-friendly house", "a dragon's birthday", "a wizard school", "a fairy-tale castle", "a talking-animal town", "a snow day", "summer camp", "a family reunion", "a holiday dinner", "the first day of school", "picture day", "a spelling bee", "a school play", "a soccer game", "a bowling alley", "a skating rink", "a trampoline park", "a messy bedroom", "the kitchen at midnight", "a crowded elevator", "an airport", "a hotel breakfast", "a museum", "a toy store", "a candy factory", "a pizza restaurant", "an ice-cream truck", "a dog park", "a cat café", "a farm", "an underwater city", "a dinosaur theme park", "a cloud kingdom", "a tiny alien planet", "a video-game world", "a family game night", "the world's strangest office"
];

const GENERAL_PROMPT_TEMPLATES = [
  "The worst thing to yell during {topic}: ____.", "A product nobody needs at {topic}: ____.",
  "The title of a movie about {topic}: ____.", "A new flavor inspired by {topic}: ____.",
  "The weirdest thing a tour guide could say at {topic}: ____.", "A terrible piece of advice for surviving {topic}: ____.",
  "The number-one reason someone gets kicked out of {topic}: ____.", "A surprisingly useful superpower at {topic}: ____.",
  "The most dramatic thing that could happen at {topic}: ____.", "A mystery smell discovered at {topic}: ____.",
  "The name of a band formed at {topic}: ____.", "A ridiculous new world record set at {topic}: ____.",
  "The last thing you want to hear at {topic}: ____.", "A secret menu item available only at {topic}: ____.",
  "The oddest thing to bring home from {topic}: ____.", "A strange compliment someone might receive at {topic}: ____.",
  "The worst name for a team from {topic}: ____.", "A rejected emoji representing {topic}: ____.",
  "The plot twist nobody expected at {topic}: ____.", "The world's least convincing excuse for leaving {topic}: ____.",
  "A new rule that would make {topic} much sillier: ____.", "The sound effect that should play during {topic}: ____.",
  "A tiny villain whose evil plan involves {topic}: ____.", "The grand prize for winning at {topic}: ____.",
  "What aliens would misunderstand about {topic}: ____.", "The first sentence in a children's book about {topic}: ____.",
  "A headline nobody expected to read about {topic}: ____.", "The name of a perfume inspired by {topic}: ____.",
  "A terrible thing to serve for lunch at {topic}: ____.", "A new dance craze that started at {topic}: ____.",
  "The real reason everyone remembers {topic}: ____.", "A one-star review of {topic} would complain about: ____."
];

const PROMPT_LIBRARY = [
  ...ONE_ANSWER_PROMPTS,
  ...CHRISTIAN_COMEDY_PROMPTS,
  ...PROMPT_TEMPLATES.flatMap(template => PROMPT_TOPICS.map(topic => template.replace("{topic}", topic))),
  ...PROMPT_TEMPLATES.flatMap(template => GENERAL_TOPICS.map(topic => template.replace("{topic}", topic))),
  ...GENERAL_PROMPT_TEMPLATES.flatMap(template => GENERAL_TOPICS.map(topic => template.replace("{topic}", topic))),
];

const BIBLE_ANNOUNCERS: Announcer[] = [
  { name: "Noah", icon: "🛶", line: "Two by two, pick the answer that floats your boat!" },
  { name: "Esther", icon: "👑", line: "The choices have arrived. Choose with courage!" },
  { name: "David", icon: "🎵", line: "Tune up your thumbs and choose the funniest one!" },
  { name: "Miriam", icon: "🥁", line: "Drumroll, please—your votes decide this one!" },
  { name: "Daniel", icon: "🦁", line: "Be brave. The funniest answers are waiting!" },
  { name: "Ruth", icon: "🌾", line: "Gather up the giggles and choose your favorite!" },
  { name: "Deborah", icon: "🌴", line: "The answers are ready. Let wisdom—and laughter—win!" },
  { name: "Peter", icon: "🐟", line: "Cast your vote for the catch of the round!" },
];

const FINAL_LASH_PROMPTS = [
  "WORD LASH: Invent a restaurant with this word in its name: MANNA",
  "WORD LASH: Name a new roadside attraction using this word: CAMEL",
  "WORD LASH: Create a movie title containing this word: HALLELUJAH",
  "WORD LASH: Invent a helpful app with this word in its name: SHEPHERD",
  "WORD LASH: Name a championship event using this word: POTLUCK",
  "ACRO LASH: What could A.R.K. stand for?",
  "ACRO LASH: What could B.I.G. stand for?",
  "ACRO LASH: What could P.R.A.Y. stand for?",
  "ACRO LASH: What could S.I.N. stand for?",
  "ACRO LASH: What could F.I.S.H. stand for?",
  "COMIC LASH: Noah looks over the side of the ark and says: ____.",
  "COMIC LASH: David reaches into his bag and says to Goliath: ____.",
  "COMIC LASH: Jonah wakes up inside the fish and announces: ____.",
  "COMIC LASH: Moses sees the long wilderness road and says: ____.",
  "COMIC LASH: Daniel enters the lions' den and whispers: ____.",
  "WORD LASH: Invent a kitchen gadget with this word in its name: SPATULA",
  "WORD LASH: Name a fancy hotel using this word: PENGUIN",
  "WORD LASH: Create a scary movie title containing this word: HOMEWORK",
  "WORD LASH: Invent a new holiday featuring this word: MUSTACHE",
  "WORD LASH: Name a family restaurant using this word: SPACESHIP",
  "WORD LASH: Invent a superhero with this word in the name: PANCAKE",
  "WORD LASH: Name a dance craze using this word: SNEAKERS",
  "WORD LASH: Create a website with this word in its name: PICKLE",
  "ACRO LASH: What could P.E.T. stand for?",
  "ACRO LASH: What could S.N.K. stand for?",
  "ACRO LASH: What could S.C.H. stand for?",
  "ACRO LASH: What could R.B.T. stand for?",
  "ACRO LASH: What could P.Z.A. stand for?",
  "ACRO LASH: What could F.A.M. stand for?",
  "COMIC LASH: A squirrel opens a tiny briefcase and announces: ____.",
  "COMIC LASH: The family dog walks into the kitchen wearing sunglasses and says: ____.",
  "COMIC LASH: An alien tries pizza for the first time and declares: ____.",
  "COMIC LASH: A superhero arrives thirty minutes late and explains: ____.",
  "COMIC LASH: The principal opens the world's strangest lost-and-found box and says: ____.",
  "COMIC LASH: A pirate discovers the treasure chest contains only: ____.",
  "COMIC LASH: A robot attempts its first joke and says: ____.",
  "COMIC LASH: A dinosaur cautiously enters a grocery store and asks: ____."
];

const WARMUP_PROMPTS = [
  "The church potluck added a new rule: ____.",
  "The fellowship hall vending machine only accepts ____.",
  "The choir's surprise encore was called ____.",
  "The youth group mascot refuses to leave home without ____.",
];
const WRITE_SECONDS = { 1: 30, 2: 60, 3: 45 };
const VOTE_SECONDS = 12;
const FINAL_VOTE_SECONDS = 20;
const SAFETY_QUIPS = ["I was counting the camels.", "Ask me after the potluck.", "Manna made me do it.", "A very confused sheep.", "Insert joyful noise here.", "My answer is still wandering in the wilderness."];

const COLORS = ["#ff6b5e", "#f3b43f", "#55c7a6", "#6f86ff", "#d36bec", "#ff8d4d"];
const BIBLE_BADGES = ["🛶", "🐑", "🐟", "🕊️", "🌈", "⭐", "🪨", "🏺"];
const GAME_VERSION = "2026.12.01.1";
const clean = (value: string, max = 80) => value.replace(/[<>]/g, "").trim().slice(0, max);
const makeRoom = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
const peerId = (room: string) => `amen-party-${room.toLowerCase()}`;

function normalizeState(raw: any): GameState {
  const players: Player[] = Array.isArray(raw?.players) ? raw.players : [];
  const prompts: string[] = Array.isArray(raw?.prompts) ? raw.prompts.filter(Boolean) : [];
  const questionCount: 1 | 2 = raw?.questionCount === 1 ? 1 : 2;
  const fallbackIndexes = prompts.map((_, index) => index).slice(0, questionCount);
  return {
    phase: raw?.phase || "home", room: raw?.room || "", players, round: Number(raw?.round) || 0,
    prompts, promptHistory: Array.isArray(raw?.promptHistory) ? raw.promptHistory.slice(-25) : prompts.slice(-25),
    matchups: Array.isArray(raw?.matchups) ? raw.matchups : prompts.map((prompt, index) => ({ id: `legacy-${index}`, prompt, playerIds: players.map(p => p.id) })),
    assignments: raw?.assignments && typeof raw.assignments === "object" ? raw.assignments : Object.fromEntries(players.map(p => [p.id, fallbackIndexes])),
    questionCount, activeQuestion: Number(raw?.activeQuestion) || 0,
    answers: Array.isArray(raw?.answers) ? raw.answers : [], votes: raw?.votes && typeof raw.votes === "object" ? raw.votes : {}, lastPoints: raw?.lastPoints && typeof raw.lastPoints === "object" ? raw.lastPoints : {}, highlights: Array.isArray(raw?.highlights) ? raw.highlights : [], lastMedals: raw?.lastMedals && typeof raw.lastMedals === "object" ? raw.lastMedals : {}, deadline: raw?.deadline,
  };
}

function loadPeer(): Promise<void> {
  if (typeof window !== "undefined" && window.Peer) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-peerjs]');
    if (existing) { existing.addEventListener("load", () => resolve()); return; }
    const script = document.createElement("script");
    script.src = "https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js";
    script.dataset.peerjs = "true";
    script.onload = () => resolve(); script.onerror = () => reject(new Error("Could not load multiplayer service"));
    document.head.appendChild(script);
  });
}

export default function Home() {
  const [mode, setMode] = useState<"host" | "player" | null>(null);
  const [screen, setScreen] = useState<"landing" | "join">("landing");
  const [roomInput, setRoomInput] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [answers, setAnswers] = useState(["", ""]);
  const [submitted, setSubmitted] = useState(false);
  const [voted, setVoted] = useState(false);
  const [state, setState] = useState<GameState>({ phase: "home", room: "", players: [], round: 0, prompts: [], promptHistory: [], matchups: [], assignments: {}, questionCount: 2, activeQuestion: 0, answers: [], votes: {}, lastPoints: {} });
  const peerRef = useRef<PeerInstance | null>(null);
  const connections = useRef<Map<string, PeerConnection>>(new Map());
  const stateRef = useRef(state);
  const playerId = useRef("");
  const playerSession = useRef<{ room: string; name: string } | null>(null);
  const reconnectTimer = useRef<number | null>(null);
  const reconnectAttempts = useRef(0);
  const connecting = useRef(false);
  if (!playerId.current) {
    const savedId = typeof window !== "undefined" ? window.localStorage.getItem("good-word-player-id") : null;
    playerId.current = savedId || crypto.randomUUID();
    if (typeof window !== "undefined" && !savedId) window.localStorage.setItem("good-word-player-id", playerId.current);
  }
  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { if (state.phase === "prompt") { setAnswers(["", ""]); setSubmitted(false); setStatus(""); } }, [state.phase, state.round]);
  useEffect(() => {
    if (mode !== "host" || state.phase !== "countdown" || !state.deadline) return;
    const timer = window.setTimeout(() => broadcast({ ...stateRef.current, phase: "prompt", deadline: Date.now() + (WRITE_SECONDS[stateRef.current.round as 1 | 2 | 3] * 1000) }), Math.max(0, state.deadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, [mode, state.phase, state.deadline]);
  useEffect(() => {
    if (mode !== "host" || state.phase !== "prompt" || !state.deadline) return;
    const timer = window.setTimeout(() => beginVote(stateRef.current), Math.max(0, state.deadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, [mode, state.phase, state.deadline]);
  useEffect(() => {
    if (mode !== "host" || state.phase !== "vote-intro" || !state.deadline) return;
    const timer = window.setTimeout(() => {
      const current = stateRef.current;
      const seconds = current.round === 3 ? FINAL_VOTE_SECONDS : VOTE_SECONDS;
      broadcast({ ...current, phase: "vote", deadline: Date.now() + seconds * 1000 });
    }, Math.max(0, state.deadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, [mode, state.phase, state.deadline]);
  useEffect(() => {
    if (mode !== "host" || state.phase !== "vote" || !state.deadline) return;
    const timer = window.setTimeout(() => reveal(stateRef.current), Math.max(0, state.deadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, [mode, state.phase, state.deadline]);
  useEffect(() => {
    if (mode !== "host" || state.phase !== "reveal" || !state.deadline) return;
    const timer = window.setTimeout(() => nextRound(), Math.max(0, state.deadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, [mode, state.phase, state.deadline]);
  useEffect(() => {
    if (mode !== "host" || state.phase !== "scores" || !state.deadline) return;
    const timer = window.setTimeout(() => continueAfterScores(), Math.max(0, state.deadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, [mode, state.phase, state.deadline]);
  useEffect(() => {
    const resume = () => {
      if (document.visibilityState === "visible" && playerSession.current && !connections.current.get("host")?.open) scheduleReconnect(100);
    };
    window.addEventListener("online", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      window.removeEventListener("online", resume);
      document.removeEventListener("visibilitychange", resume);
      if (reconnectTimer.current) window.clearTimeout(reconnectTimer.current);
      peerRef.current?.destroy();
    };
  }, []);

  const broadcast = (next: GameState) => {
    stateRef.current = next;
    setState(next);
    connections.current.forEach(c => c.open && c.send({ type: "state", state: next }));
  };

  async function hostGame() {
    setStatus("Opening a room…");
    try {
      await loadPeer();
      const room = makeRoom();
      const peer = new window.Peer(peerId(room)); peerRef.current = peer;
      peer.on("open", () => {
        setMode("host"); setStatus("");
        const lobby: GameState = { phase: "lobby", room, players: [], round: 0, prompts: [], promptHistory: [], matchups: [], assignments: {}, questionCount: 2, activeQuestion: 0, answers: [], votes: {}, lastPoints: {} };
        stateRef.current = lobby;
        setState(lobby);
      });
      peer.on("connection", (conn: PeerConnection) => {
        conn.on("open", () => conn.send({ type: "state", state: stateRef.current }));
        conn.on("data", (raw: any) => handleHostMessage(conn, raw));
        conn.on("close", () => connections.current.forEach((saved, key) => { if (saved === conn) connections.current.delete(key); }));
      });
      peer.on("error", () => setStatus("That room could not open. Please try again."));
    } catch { setStatus("Multiplayer could not start. Check your connection and try again."); }
  }

  function handleHostMessage(conn: PeerConnection, msg: any) {
    const current = stateRef.current;
    if (msg.type === "join") {
      const playerName = clean(msg.name, 18);
      if (!playerName) return;
      const exists = current.players.some(p => p.id === msg.playerId);
      if (!exists && current.players.length >= 10) { conn.send({ type: "join-error", message: "This room already has 10 players." }); return; }
      const next = { ...current, players: exists ? current.players : [...current.players, { id: msg.playerId, name: playerName, score: 0 }] };
      connections.current.set(msg.playerId, conn); broadcast(next); return;
    }
    if (msg.type === "answer" && current.phase === "prompt" && !current.answers.some(a => a.playerId === msg.playerId)) {
      const p = current.players.find(x => x.id === msg.playerId); if (!p) return;
      const assigned = current.assignments[p.id] || [];
      const texts: string[] = (Array.isArray(msg.texts) ? msg.texts : []).slice(0, assigned.length).map((text: unknown) => clean(String(text || ""), 100));
      if (!assigned.length || !texts.some(Boolean)) { conn.send({ type: "answer-error", message: `Please write at least one answer.` }); return; }
      const received = texts.map((text: string, index: number) => ({ id: `${p.id}-${current.round}-${assigned[index]}`, playerId: p.id, name: p.name, text, question: assigned[index] })).filter(answer => answer.text);
      const next = { ...current, answers: [...current.answers, ...received] };
      broadcast(next);
      conn.send({ type: "answer-accepted", round: current.round });
      const assignedPlayers = next.players.filter(player => next.assignments[player.id]?.length).length;
      if (new Set(next.answers.map(a => a.playerId)).size === assignedPlayers && assignedPlayers > 1) beginVote(next);
      return;
    }
    if (msg.type === "vote") {
      if (current.phase !== "vote") { conn.send({ type: "vote-error", message: "Voting is not open yet." }); return; }
      const matchup = current.matchups[current.activeQuestion];
      const chosenAnswer = current.answers.find(a => a.id === msg.choice && a.question === current.activeQuestion);
      if (!chosenAnswer || chosenAnswer.house) { conn.send({ type: "vote-error", message: "That answer is no longer available. Please choose again." }); return; }
      if (current.round === 3) {
        const finalists = current.players.filter(p => current.assignments[p.id]?.length);
        if (!current.assignments[msg.playerId]?.length) { conn.send({ type: "vote-error", message: "You joined after the final round began." }); return; }
        const medalCount = availableMedals(current, msg.playerId);
        const rank = Number(msg.rank);
        const voterPrefix = `${msg.playerId}:${current.round}:${current.activeQuestion}:`;
        if (!Number.isInteger(rank) || rank < 0 || rank >= medalCount) { conn.send({ type: "vote-error", message: "Please choose the highlighted medal." }); return; }
        if (chosenAnswer.playerId === msg.playerId) { conn.send({ type: "vote-error", message: "Choose somebody else's answer." }); return; }
        if (Object.entries(current.votes).some(([key, answer]) => key.startsWith(voterPrefix) && answer === msg.choice)) { conn.send({ type: "vote-error", message: "Give each medal to a different answer." }); return; }
        const key = `${voterPrefix}${rank}`;
        if (current.votes[key]) { conn.send({ type: "vote-accepted", final: true, rank }); return; }
        const next = { ...current, votes: { ...current.votes, [key]: msg.choice } }; broadcast(next);
        conn.send({ type: "vote-accepted", final: true, rank });
        const expected = finalists.reduce((total, player) => total + availableMedals(current, player.id), 0);
        if (Object.keys(next.votes).length >= expected) reveal(next);
        return;
      }
      const outsideVoters = eligibleVoters(current);
      if ((!isSharedVote(current) && matchup?.playerIds.includes(msg.playerId)) || chosenAnswer.playerId === msg.playerId) { conn.send({ type: "vote-error", message: "This is your matchup, so you sit this vote out." }); return; }
      const key = `${msg.playerId}:${current.round}:${current.activeQuestion}`;
      if (current.votes[key]) { conn.send({ type: "vote-accepted" }); return; }
      const next = { ...current, votes: { ...current.votes, [key]: msg.choice } }; broadcast(next);
      conn.send({ type: "vote-accepted" });
      const connectedVoters = outsideVoters.filter(p => connections.current.get(p.id)?.open);
      if (Object.keys(next.votes).length >= connectedVoters.length) reveal(next);
      return;
    }
  }

  function scheduleReconnect(delay?: number) {
    if (!playerSession.current || reconnectTimer.current !== null || connecting.current) return;
    const wait = delay ?? Math.min(8000, 750 * 2 ** reconnectAttempts.current);
    setStatus("Connection paused — rejoining your seat…");
    reconnectTimer.current = window.setTimeout(() => {
      reconnectTimer.current = null;
      const saved = playerSession.current;
      if (saved) connectPlayer(saved.room, saved.name, true);
    }, wait);
  }

  async function connectPlayer(room: string, playerName: string, reconnecting = false) {
    if (connecting.current) return;
    connecting.current = true;
    if (!reconnecting) setStatus("Joining the room…");
    try {
      peerRef.current?.destroy(); connections.current.clear();
      await loadPeer();
      const peer = new window.Peer(); peerRef.current = peer;
      peer.on("open", () => {
        if (peerRef.current !== peer) return;
        const conn = peer.connect(peerId(room));
        conn.on("open", () => {
          if (peerRef.current !== peer) return;
          connections.current.set("host", conn);
          playerSession.current = { room, name: playerName };
          reconnectAttempts.current = 0; connecting.current = false;
          conn.send({ type: "join", playerId: playerId.current, name: playerName, version: GAME_VERSION });
          setMode("player"); setStatus(reconnecting ? "Back in the game!" : "");
        });
        conn.on("data", (msg: any) => {
          if (msg.type === "state") { const safe = normalizeState(msg.state); stateRef.current = safe; setState(safe); setSubmitted(safe.answers.some((a: Answer) => a.playerId === playerId.current)); setVoted(Boolean(safe.votes[`${playerId.current}:${safe.round}:${safe.activeQuestion}`])); setStatus(""); }
          if (msg.type === "answer-accepted") { setSubmitted(true); setStatus(""); }
          if (msg.type === "answer-error") { setSubmitted(false); setStatus(msg.message); }
          if (msg.type === "vote-accepted") { if (!msg.final) setVoted(true); setStatus(msg.final ? "Medal recorded!" : "Vote recorded!"); }
          if (msg.type === "vote-error") { if (stateRef.current.round !== 3) setVoted(false); setStatus(msg.message); }
          if (msg.type === "join-error") { playerSession.current = null; connecting.current = false; setMode(null); setScreen("join"); setStatus(msg.message); }
        });
        conn.on("close", () => {
          if (connections.current.get("host") !== conn) return;
          connections.current.delete("host"); connecting.current = false; scheduleReconnect();
        });
        window.setTimeout(() => {
          if (!conn.open && peerRef.current === peer) {
            connecting.current = false; reconnectAttempts.current += 1;
            reconnecting ? scheduleReconnect() : setStatus("Room not found. Check the code and try again.");
          }
        }, 7000);
      });
      peer.on("error", () => {
        if (peerRef.current !== peer) return;
        connecting.current = false; reconnectAttempts.current += 1;
        if (playerSession.current && reconnecting) scheduleReconnect();
        else { playerSession.current = null; setMode(null); setScreen("join"); setStatus("Room not found. Check the code and try again."); peer.destroy(); }
      });
    } catch {
      connecting.current = false; reconnectAttempts.current += 1;
      if (playerSession.current && reconnecting) scheduleReconnect(); else setStatus("Could not connect. Check your internet and try again.");
    }
  }

  async function joinGame() {
    const room = clean(roomInput.toUpperCase(), 6); const playerName = clean(name, 18);
    if (room.length !== 6 || !playerName) { setStatus("Enter the 6-letter room code and your name."); return; }
    playerSession.current = { room, name: playerName };
    reconnectAttempts.current = 0;
    await connectPlayer(room, playerName);
    return;
    setStatus("Joining the room…");
    try {
      peerRef.current?.destroy(); connections.current.clear();
      await loadPeer();
      const peer = new window.Peer(); peerRef.current = peer;
      peer.on("open", () => {
        const conn = peer.connect(peerId(room));
        conn.on("open", () => { connections.current.set("host", conn); conn.send({ type: "join", playerId: playerId.current, name: playerName, version: GAME_VERSION }); setMode("player"); setStatus(""); });
        conn.on("data", (msg: any) => {
          if (msg.type === "state") { const safe = normalizeState(msg.state); stateRef.current = safe; setState(safe); setSubmitted(safe.answers.some((a: Answer) => a.playerId === playerId.current)); setVoted(Boolean(safe.votes[`${playerId.current}:${safe.round}:${safe.activeQuestion}`])); setStatus(""); }
          if (msg.type === "answer-accepted") { setSubmitted(true); setStatus(""); }
          if (msg.type === "answer-error") { setSubmitted(false); setStatus(msg.message); }
          if (msg.type === "vote-accepted") { if (!msg.final) setVoted(true); setStatus(msg.final ? "Medal recorded!" : "Vote recorded!"); }
          if (msg.type === "vote-error") { if (stateRef.current.round !== 3) setVoted(false); setStatus(msg.message); }
          if (msg.type === "join-error") { setMode(null); setScreen("join"); setStatus(msg.message); }
        });
        conn.on("close", () => setStatus("The host ended the room."));
        setTimeout(() => { if (!conn.open) setStatus("Room not found. Check the code and try again."); }, 7000);
      });
      peer.on("error", () => { if (peerRef.current !== peer) return; setMode(null); setScreen("join"); setStatus("Room not found. Check the code and try again."); peer.destroy(); });
    } catch { setStatus("Could not connect. Check your internet and try again."); }
  }

  function startRound(source = stateRef.current) {
    if (source.players.length < 3) { setStatus("Invite at least 3 players to start."); return; }
    setStatus("");
    const nextRoundNumber = source.round + 1;
    if (nextRoundNumber === 1 || nextRoundNumber === 3 || source.players.length === 3) {
      const pool = nextRoundNumber === 1 ? WARMUP_PROMPTS : nextRoundNumber === 3 ? FINAL_LASH_PROMPTS : PROMPT_LIBRARY;
      const fresh = pool.filter(item => !source.promptHistory.includes(item));
      const choices = fresh.length ? fresh : pool;
      const prompt = choices[Math.floor(Math.random() * choices.length)];
      const assignments = Object.fromEntries(source.players.map(p => [p.id, [0]]));
      const matchups = [{ id: "shared-" + nextRoundNumber, prompt, playerIds: source.players.map(p => p.id) }];
      broadcast({ ...source, phase: "countdown", round: nextRoundNumber, prompts: [prompt], promptHistory: [...source.promptHistory, prompt].slice(-25), matchups, assignments, questionCount: 1, activeQuestion: 0, answers: [], votes: {}, lastPoints: {}, lastMedals: {}, announcer: undefined, deadline: Date.now() + (nextRoundNumber === 1 ? 1000 : 2500) });
      return;
    }
    const shuffled = [...source.players];
    for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
    const matchups: Matchup[] = [];
    const recent = new Set((source.promptHistory || []).slice(-25));
    const roundPrompts = new Set<string>();
    const assignments: Record<string, number[]> = Object.fromEntries(source.players.map(p => [p.id, []]));
    for (let index = 0; index < shuffled.length; ) {
      const count = shuffled.length - index === 3 ? 3 : 2;
      const contestants = shuffled.slice(index, index + count);
      const available = PROMPT_LIBRARY.filter(prompt => !recent.has(prompt) && !roundPrompts.has(prompt));
      const prompt = available[Math.floor(Math.random() * available.length)];
      roundPrompts.add(prompt);
      for (const contestant of contestants) assignments[contestant.id].push(matchups.length);
      matchups.push({ id: `${nextRoundNumber}-${index}`, prompt, playerIds: contestants.map(contestant => contestant.id) });
      index += count;
    }
    const prompts = matchups.map(m => m.prompt);
    broadcast({ ...source, phase: "countdown", round: nextRoundNumber, prompts, promptHistory: [...source.promptHistory, ...prompts].slice(-25), matchups, assignments, questionCount: 1, activeQuestion: 0, answers: [], votes: {}, lastPoints: {}, lastMedals: {}, announcer: undefined, deadline: Date.now() + 2500 });
  }
  function beginVote(source = stateRef.current) {
    if (source.phase !== "prompt") return;
    if (source.round === 1) {
      broadcast({ ...source, phase: "reveal", deadline: Date.now() + 8000 });
      return;
    }
    const answers = [...source.answers];
    source.matchups.forEach((matchup, question) => matchup.playerIds.forEach((id, index) => {
      if (!answers.some(a => a.playerId === id && a.question === question)) {
        const player = source.players.find(p => p.id === id);
        if (player) answers.push({ id: `${id}-${source.round}-${question}-safety`, playerId: id, name: player.name, text: SAFETY_QUIPS[(question + index + source.round) % SAFETY_QUIPS.length], question, house: true });
      }
    }));
    const announcer = BIBLE_ANNOUNCERS[Math.floor(Math.random() * BIBLE_ANNOUNCERS.length)];
    broadcast({ ...source, answers, phase: "vote-intro", activeQuestion: 0, votes: {}, lastPoints: {}, lastMedals: {}, announcer, deadline: Date.now() + 1800 });
  }
  function reveal(source = stateRef.current) {
    const lastPoints: Record<string, number> = {};
    const lastMedals: Record<string, number[]> = {};
    if (source.round === 3) {
      const finalistCount = source.players.filter(p => source.assignments[p.id]?.length).length;
      const weights = finalistCount <= 4 ? [1000, 500] : [1000, 750, 500];
      Object.entries(source.votes).forEach(([key, answerId]) => { const rank = Number(key.split(":").pop()); lastPoints[answerId] = (lastPoints[answerId] || 0) + (weights[rank] || 0); (lastMedals[answerId] ||= []).push(rank); });
    } else {
      const counts: Record<string, number> = {}; Object.values(source.votes).forEach(id => counts[id] = (counts[id] || 0) + 1);
      const contenders = source.answers.filter(a => a.question === source.activeQuestion);
      const totalVotes = contenders.reduce((sum, a) => sum + (counts[a.id] || 0), 0);
      const topVotes = Math.max(0, ...contenders.map(a => counts[a.id] || 0));
      const multiplier = (source.round === 2 ? 2 : 1) * (isSharedVote(source) ? 1 : (source.matchups[source.activeQuestion]?.playerIds.length ?? 2) / 2);
      contenders.forEach(a => {
        const votePoints = totalVotes ? Math.round((counts[a.id] || 0) / totalVotes * 1000) * multiplier : 0;
        const won = topVotes > 0 && (counts[a.id] || 0) === topVotes;
        const unanimous = totalVotes > 1 && (counts[a.id] || 0) === totalVotes;
        lastPoints[a.id] = votePoints + (won ? (unanimous ? 250 : 100) * multiplier : 0);
      });
    }
    const winner = source.answers.filter(answer => !answer.house && answer.question === source.activeQuestion && lastPoints[answer.id] > 0)
      .sort((a, b) => lastPoints[b.id] - lastPoints[a.id])[0];
    const highlights = winner ? [...(source.highlights ?? []), winner].slice(-2) : source.highlights;
    const players = source.players.map(p => ({ ...p, score: p.score + source.answers.filter(a => a.playerId === p.id && a.question === source.activeQuestion).reduce((sum, a) => sum + (lastPoints[a.id] || 0), 0) }));
    broadcast({ ...source, phase: "reveal", players, highlights, lastPoints, lastMedals, deadline: Date.now() + (source.round === 3 ? 7000 : 4500) });
  }
  function nextRound() {
    const current = stateRef.current;
    if (current.phase !== "reveal") return;
    if (current.round === 1) { startRound(current); return; }
    if (current.activeQuestion < current.matchups.length - 1) {
      broadcast({ ...current, phase: "vote", activeQuestion: current.activeQuestion + 1, votes: {}, deadline: Date.now() + VOTE_SECONDS * 1000 });
      return;
    }
    broadcast({ ...current, phase: "scores", deadline: Date.now() + 4000 });
  }
  function continueAfterScores() {
    const current = stateRef.current;
    current.round >= 3 ? broadcast({ ...current, phase: "final" }) : startRound(current);
  }
  function rematch() {
    const current = stateRef.current;
    if (current.phase !== "final") return;
    broadcast({ ...current, phase: "lobby", round: 0, players: current.players.map(player => ({ ...player, score: 0 })),
      prompts: [], matchups: [], assignments: {}, activeQuestion: 0, answers: [], votes: {},
      lastPoints: {}, lastMedals: {}, highlights: [], announcer: undefined, deadline: undefined });
  }
  function holdReveal() {
    const current = stateRef.current;
    if (current.phase === "reveal") broadcast({ ...current, deadline: undefined });
  }
  function submitAnswer() { const conn = connections.current.get("host"); const count = state.assignments[playerId.current]?.length || 0; const required = answers.slice(0, count); if (!conn?.open || !count || !required.some(a => a.trim())) { setStatus("Write at least one answer."); return; } setStatus("Sending answers…"); conn.send({ type: "answer", playerId: playerId.current, texts: required }); }
  function submitVote(choice: string, rank?: number) { const conn = connections.current.get("host"); if (!conn?.open || (voted && state.round !== 3)) return; setStatus("Recording vote…"); conn.send({ type: "vote", playerId: playerId.current, choice, rank }); }

  const sortedPlayers = [...state.players].sort((a,b) => b.score - a.score);
  if (mode === "host") return <HostView state={state} players={sortedPlayers} status={status} onStart={() => startRound()} onVote={beginVote} onNext={nextRound} onHold={holdReveal} onRematch={rematch} />;
  if (mode === "player") return <PlayerView state={state} me={playerId.current} answers={answers} setAnswers={setAnswers} submitted={submitted} voted={voted} onAnswer={submitAnswer} onVote={submitVote} status={status} />;

  return <main className="landing">
    <div className="showLights" aria-hidden="true">{Array.from({length:14},(_,i)=><i key={i}/>)}</div>
    <div className="landingBurst" aria-hidden="true"/>
    <nav><div className="brand"><span className="spark">✦</span> GOOD WORD</div><div className="tag">A party game for good people</div></nav>
    <section className="hero">
      <div className="onAir"><i/> LIVE FROM THE FELLOWSHIP HALL</div>
      <div className="eyebrow">CHURCH NIGHT JUST GOT FUNNIER</div>
      <h1><span>THE</span> GOOD WORD<br/><em>GAME SHOW!</em></h1>
      <p className="lede">A hilarious, wholesome battle of wit for youth groups, small groups, and anyone who knows the potluck is the real main event.</p>
      {screen === "landing" ? <div className="actions"><button className="primary" onClick={hostGame}>HOST A GAME <span>→</span></button><button className="secondary" onClick={() => setScreen("join")}>JOIN A ROOM</button></div> :
      <div className="joinCard"><label>ROOM CODE<input autoFocus value={roomInput} onChange={e => setRoomInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0,6))} placeholder="ABC123" /></label><label>YOUR NAME<input value={name} onChange={e => setName(e.target.value.slice(0,18))} placeholder="Esther" onKeyDown={e => e.key === "Enter" && joinGame()} /></label><button className="primary" onClick={joinGame}>LET’S GO <span>→</span></button><button className="back" onClick={() => setScreen("landing")}>← Back</button></div>}
      {status && <p className="status" role="alert">{status}</p>}
    </section>
    <div className="promptCard"><span>TONIGHT’S PROMPT</span><p>“The disciples’ group chat was definitely called…”</p><div className="fakeAnswer">Bread &amp; Besties <b>+300</b></div></div>
    <footer><span>3 rounds · 3–10 players · all ages</span><span>Made for laughs, built with grace.</span></footer>
  </main>;
}

function HostView({ state, players, status, onStart, onVote, onNext, onHold, onRematch }: { state: GameState; players: Player[]; status: string; onStart: () => void; onVote: () => void; onNext: () => void; onHold: () => void; onRematch: () => void }) {
  const outsideVoters = eligibleVoters(state);
  const expectedVotes = state.round === 3 ? state.players.reduce((total, player) => total + availableMedals(state, player.id), 0) : outsideVoters.length;
  return <main className="game host"><header className="gameHeader"><div className="brand"><span className="spark">✦</span> GOOD WORD</div><div className="roomPill">JOIN AT THIS SITE · CODE <b>{state.room}</b></div></header>
    {state.phase === "lobby" && <section className="center"><div className="eyebrow">THE FLOCK IS GATHERING</div><h2>Room <em>{state.room}</em></h2><p>Players join with the room code and their name.</p><div className="playerGrid">{players.map((p,i) => <div className="playerChip" key={p.id} style={{"--chip":COLORS[i%COLORS.length]} as React.CSSProperties}><i>{BIBLE_BADGES[i%BIBLE_BADGES.length]}</i>{p.name}</div>)}{players.length === 0 && <div className="waiting">Waiting for the first player…</div>}</div><button className="primary" onClick={onStart}>START GAME <span>→</span></button>{status && <p className="status">{status}</p>}</section>}
    {state.phase === "countdown" && <section className="center bubblyTransition"><div className="bubble b1"/><div className="bubble b2"/><div className="bubble b3"/><div className="eyebrow">ROUND {state.round} IS BUBBLING UP</div><h2>Get ready!</h2><Countdown deadline={state.deadline} /></section>}
    {state.phase === "prompt" && <section className="center round"><div className="eyebrow">{state.round === 3 ? "THE FINAL BLESSING · EVERYONE ANSWERS · 45 SECONDS" : state.round === 1 ? "WARM-UP · ONE PROMPT · 30 SECONDS" : `ROUND 2 OF 3 · ${state.questionCount === 1 ? "ONE QUESTION" : "TWO QUESTIONS"} · 60 SECONDS`}</div><Countdown deadline={state.deadline} /><div className="assignmentSplash"><b>{state.round !== 2 || isSharedVote(state) ? "ALL" : state.matchups.length}</b><span>{state.round !== 2 || isSharedVote(state) ? "PLAYERS · ONE SHARED CHALLENGE" : "MATCHUPS"}</span><p>{state.round === 1 ? state.prompts[0] : state.round === 3 ? "Vote for your favorite answers with medals." : isSharedVote(state) ? state.prompts[0] : "Each player gets one prompt."}</p></div><p>{new Set(state.answers.map(a => a.playerId)).size} of {state.players.filter(p => state.assignments[p.id]?.length).length} players answered</p><div className="progress"><i style={{width:`${state.players.length ? new Set(state.answers.map(a => a.playerId)).size/state.players.length*100 : 0}%`}} /></div><button className="secondary light" disabled={new Set(state.answers.map(a => a.playerId)).size < 2} onClick={() => onVote()}>{state.round === 1 ? "SHOW ANSWERS" : "START VOTING"}</button></section>}
    {state.phase === "vote" && <section className="center round voteStage"><div className="eyebrow">{state.round === 3 ? "THE FINAL BLESSING · AWARD YOUR MEDALS" : `MATCHUP ${state.activeQuestion + 1} OF ${state.matchups.length} · ${VOTE_SECONDS} SECONDS TO VOTE`}</div><div className="voteTimer"><Countdown deadline={state.deadline} /></div>{state.round === 3 ? <FinalPromptDisplay prompt={state.prompts[0]} /> : <h2>{state.prompts[state.activeQuestion]}</h2>}<div className={`answerGrid ${state.round === 3 ? "finalAnswers" : ""}`}>{state.answers.filter(a=>a.question===state.activeQuestion).map((a,i) => <div className="answerCard bounceIn" style={{animationDelay:`${i*.1}s`}} key={a.id}>{a.text}{a.house && <small> · House quip</small>}</div>)}</div><p>{Object.keys(state.votes).length} of {expectedVotes} {state.round === 3 ? "medals" : "eligible votes"} are in</p><div className="autoReveal">RESULTS REVEAL AUTOMATICALLY</div></section>}
    {state.phase === "reveal" && state.round === 1 && <section className="center round revealStage">
      <div className="eyebrow">THE WARM-UP</div><h2>{state.prompts[0]}</h2>
      <div className="answerGrid">{state.answers.map(answer => <div className="answerCard result" key={answer.id}><p>{answer.text}</p><small>{answer.name}</small></div>)}</div>
      {!state.answers.length && <p>On to the next round!</p>}
      <RevealControls held={!state.deadline} onHold={onHold} onNext={onNext} />
    </section>}
    {state.phase === "reveal" && state.round !== 1 && <section className="center round revealStage"><Confetti /><div className="winnerBurst">{state.round === 3 ? "FINAL BLESSINGS!" : isUnanimous(state) ? "PERFECT PRAISE!" : "HOLY MOLY!"}</div><div className="eyebrow">{state.round === 3 ? "BRONZE · SILVER · GOLD" : `MATCHUP ${state.activeQuestion + 1} OF ${state.matchups.length} · THE GOOD WORD GOES TO…`}</div>{state.round === 3 ? <FinalPromptDisplay prompt={state.prompts[0]} /> : <h2>{state.prompts[state.activeQuestion]}</h2>}<div className={`answerGrid ${state.round === 3 ? "finalAnswers" : ""}`}>{[...state.answers].filter(a=>a.question===state.activeQuestion).sort((a,b) => (state.lastPoints[b.id] || 0)-(state.lastPoints[a.id] || 0)).map((a,i) => <div className={`answerCard result ${i===0 && state.lastPoints[a.id] > 0 ? "winner" : ""}`} key={a.id}><p>{a.text}</p>{state.round === 3 ? <MedalWave ranks={state.lastMedals?.[a.id] || []} /> : <VoteTokens state={state} answerId={a.id} />}<span>{BIBLE_BADGES[state.players.findIndex(p=>p.id===a.playerId)%BIBLE_BADGES.length]} {a.house ? "House quip" : a.name}</span>{state.round < 3 && <small>{votePercent(state,a.id)}% of the vote</small>}<b>+<AnimatedNumber value={state.lastPoints[a.id] || 0} delay={state.round === 3 ? 3000 : 900} /> pts</b></div>)}</div><RevealControls held={!state.deadline} onHold={onHold} onNext={onNext} /></section>}
    {state.phase === "scores" && <section className="center standings"><div className="eyebrow">ROUND {state.round} OF 3 COMPLETE</div><h2>Here’s where<br/><em>everybody stands.</em></h2><div className="leaderboard animatedBoard">{players.map((p,i) => <div key={p.id} style={{animationDelay:`${i*.12}s`}}><span>{BIBLE_BADGES[state.players.findIndex(x=>x.id===p.id)%BIBLE_BADGES.length]} {i+1}</span><b>{p.name}</b><strong><AnimatedNumber value={p.score} delay={i*120} /></strong></div>)}</div><div className="autoReveal">{state.round >= 3 ? "GRAND WINNER COMING UP…" : `ROUND ${state.round+1} IS COMING UP…`}</div></section>}
    {state.phase === "final" && <section className="center finalWinner"><Confetti /><div className="crown">♛</div><div className="eyebrow">THE GRAND WINNER</div><h2><em>{players[0]?.name || "Everybody"}</em></h2><p>{players[0]?.score || 0} glorious points</p><div className="leaderboard">{players.map((p,i) => <div key={p.id}><span>{i+1}</span><b>{p.name}</b><strong>{p.score}</strong></div>)}</div><div className="answerGrid">{state.highlights?.map((answer, index) => <div className="answerCard result" key={index}><p>{answer.text}</p><small>{answer.name}</small></div>)}</div><button className="primary" onClick={onRematch}>REMATCH <span>↻</span></button></section>}
    {state.phase === "vote-intro" && <VoteIntro announcer={state.announcer} />}
  </main>;
}

function PlayerView({ state, me, answers, setAnswers, submitted, voted, onAnswer, onVote, status }: { state: GameState; me: string; answers: string[]; setAnswers: (s:string[])=>void; submitted:boolean; voted:boolean; onAnswer:()=>void; onVote:(id:string,rank?:number)=>void; status:string }) {
  const myName = state.players.find(p => p.id === me)?.name || "Player";
  const assigned = state.assignments?.[me] || [];
  const activeMatchup = state.matchups?.[state.activeQuestion];
  const sittingOut = !isSharedVote(state) && activeMatchup?.playerIds.includes(me);
  return <main className="phone"><header><div className="brand"><span className="spark">✦</span> GOOD WORD</div><span>{myName}</span></header>
    {state.phase === "lobby" && <section><div className="bigIcon">✓</div><h2>You’re in!</h2><p>Look up at the host screen. The game will begin soon.</p><div className="miniPlayers">{state.players.map((p,i) => <span key={p.id}>{BIBLE_BADGES[i%BIBLE_BADGES.length]} {p.name}</span>)}</div></section>}
    {state.phase === "countdown" && <section className="bubblyTransition"><div className="bubble b1"/><div className="bubble b2"/><div className="bubble b3"/><div className="eyebrow">ROUND {state.round}</div><h2>Get ready!</h2><Countdown deadline={state.deadline} /></section>}
    {state.phase === "prompt" && <section><div className="eyebrow">ROUND {state.round} · {assigned.length === 1 ? "ONE QUESTION" : assigned.length === 2 ? "ANSWER BOTH" : "JOINED MID-ROUND"}</div><Countdown deadline={state.deadline} />{!assigned.length ? <><div className="bigIcon">👀</div><h3>You’re in!</h3><p>Vote this round. Your questions begin next round.</p></> : submitted ? <><div className="bigIcon">✦</div><h3>{"Answer sent!"}</h3><p>Now prepare to defend your comedy honor.</p></> : <>{assigned.map((matchupIndex,i)=><div className="phonePrompt" key={matchupIndex}><span>YOUR QUESTION {i+1}</span><h3>{state.matchups[matchupIndex]?.prompt}</h3><textarea autoFocus={i===0} maxLength={100} value={answers[i]} onChange={e => { const next=[...answers]; next[i]=e.target.value; setAnswers(next); }} placeholder="Type something funny…"/><div className="count">{answers[i].length}/100</div></div>)}<button className="primary" disabled={!answers.slice(0,assigned.length).some(a=>a.trim())} onClick={onAnswer}>SEND {assigned.length === 2 && answers.every(a => a.trim()) ? "BOTH" : "ANSWER"} <span>→</span></button></>}</section>}
    {state.phase === "vote" && state.round === 3 && <FinalMedalVote state={state} me={me} onVote={onVote} />}
    {state.phase === "vote" && state.round !== 3 && <section className="phoneVote"><div className="voteNow">{sittingOut ? "YOUR MATCHUP!" : "VOTE NOW!"}</div><div className="eyebrow">MATCHUP {state.activeQuestion + 1} OF {state.matchups.length} · {VOTE_SECONDS} SECONDS</div><div className="voteTimer"><Countdown deadline={state.deadline} /></div><h2>{state.prompts[state.activeQuestion]}</h2>{sittingOut ? <><div className="bigIcon">⚔</div><h3>You’re in this matchup</h3><p>Sit this vote out and watch the host screen.</p></> : voted ? <><div className="bigIcon">✓</div><h3>Vote locked!</h3><p>Watch the host screen for the winner.</p></> : <div className="voteList">{state.answers.filter(a=>a.question===state.activeQuestion && a.playerId !== me && !a.house).map(a => <button key={a.id} onClick={()=>onVote(a.id)}>{a.text}</button>)}</div>}</section>}
    {(state.phase === "reveal" || state.phase === "scores" || state.phase === "final") && <section><div className="bigIcon">✦</div><h2>{state.phase === "final" ? "Amen to that!" : state.phase === "scores" ? "Score check!" : "Results are in"}</h2><p>Look up at the host screen.</p><div className="myScore">YOUR SCORE <b>{state.players.find(p=>p.id===me)?.score || 0}</b></div></section>}
    {status && <p className="status">{status}</p>}
    {state.phase === "vote-intro" && <VoteIntro announcer={state.announcer} compact />}
  </main>;
}

function VoteIntro({ announcer, compact = false }: { announcer?: Announcer; compact?: boolean }) {
  const character = announcer || BIBLE_ANNOUNCERS[0];
  return <section className={`center voteIntro ${compact ? "compact" : ""}`}>
    <div className="transitionRays"/><div className="swoosh sw1">WHOOOSH!</div><div className="swoosh sw2">POP!</div><div className="voteBubble vb1"/><div className="voteBubble vb2"/><div className="voteStar">★</div>
    <div className="announcerCharacter" aria-label={`${character.name} announces voting`}><div className="characterHalo"/><div className="characterFace">{character.icon}</div><b>{character.name}</b></div>
    <div className="speechBubble"><span>IT'S TIME TO</span><h2>VOTE!</h2><p>{character.line}</p></div>
  </section>;
}

function FinalMedalVote({ state, me, onVote }: { state: GameState; me: string; onVote: (id: string, rank?: number) => void }) {
  const finalistCount = state.players.filter(p => state.assignments[p.id]?.length).length;
  const medalNames = finalistCount <= 4 ? ["🥇 GOLD", "🥈 SILVER"] : ["🥇 GOLD", "🥈 SILVER", "🥉 BRONZE"];
  const prefix = `${me}:${state.round}:${state.activeQuestion}:`;
  const myVotes = Object.entries(state.votes).filter(([key]) => key.startsWith(prefix));
  const rank = myVotes.length;
  const picked = new Set(myVotes.map(([,answer]) => answer));
  const choices = state.answers.filter(a => a.question === state.activeQuestion && a.playerId !== me && !a.house && !picked.has(a.id));
  if (!state.assignments[me]?.length) return <section><div className="bigIcon">👀</div><h2>Final round in progress</h2><p>You joined after it began. Watch the host screen for the winner.</p></section>;
  return <section className="phoneVote finalMedalVote"><div className="voteNow">FINAL BLESSING!</div><div className="eyebrow">{FINAL_VOTE_SECONDS} SECONDS · AWARD YOUR MEDALS</div><div className="voteTimer"><Countdown deadline={state.deadline} /></div><FinalPromptDisplay prompt={state.prompts[0]} compact />{rank >= medalNames.length || choices.length === 0 ? <><div className="bigIcon">✓</div><h3>Medals locked!</h3><p>Look up for the grand reveal.</p></> : <><div className="medalPrompt">Choose your {medalNames[rank]}</div><div className="voteList medalList">{choices.map(a => <button key={a.id} onClick={() => onVote(a.id, rank)}>{a.text}</button>)}</div></>}</section>;
}

function FinalPromptDisplay({ prompt, compact = false }: { prompt: string; compact?: boolean }) {
  const split = prompt.indexOf(":");
  const kind = split > -1 ? prompt.slice(0, split) : "FINAL LASH";
  const challenge = split > -1 ? prompt.slice(split + 1).trim() : prompt;
  if (kind === "WORD LASH") {
    const wordSplit = challenge.lastIndexOf(":");
    const instruction = wordSplit > -1 ? challenge.slice(0, wordSplit) : challenge;
    const word = wordSplit > -1 ? challenge.slice(wordSplit + 1).trim() : "SURPRISE";
    return <div className={`finalPrompt wordLash ${compact ? "compactPrompt" : ""}`}><span>{kind}</span><p>{instruction}</p><strong>{word}</strong></div>;
  }
  if (kind === "ACRO LASH") {
    const letters = (challenge.match(/[A-Z](?=\.|$)/g) || ["F","U","N"]);
    return <div className={`finalPrompt acroLash ${compact ? "compactPrompt" : ""}`}><span>{kind}</span><p>Invent the funniest meaning for:</p><div>{letters.map((letter,i)=><b key={i}>{letter}</b>)}</div></div>;
  }
  const sceneIcons = ["🐿️","🐕","👽","🦸","🏴‍☠️","🤖","🦖","🛶"];
  const icon = sceneIcons[prompt.length % sceneIcons.length];
  return <div className={`finalPrompt comicLash ${compact ? "compactPrompt" : ""}`}><span>{kind}</span><div className="comicPanel"><i>{icon}</i><p>{challenge.replace(/____\.?$/, "")}</p><b>?</b></div></div>;
}

function VoteTokens({ state, answerId }: { state: GameState; answerId: string }) {
  const voters = Object.entries(state.votes).filter(([,id]) => id === answerId).map(([key]) => key.split(":")[0]);
  return <div className="voteTokens" aria-label={`${voters.length} votes`}>{voters.map((id,i) => { const playerIndex = state.players.findIndex(p => p.id === id); return <i key={`${id}-${i}`} style={{animationDelay:`${i*.18}s`}}>{BIBLE_BADGES[(playerIndex < 0 ? i : playerIndex)%BIBLE_BADGES.length]}</i>; })}</div>;
}

function MedalWave({ ranks }: { ranks: number[] }) {
  const medals = ["🥇","🥈","🥉"];
  return <div className="medalWave" aria-label={`${ranks.length} medals`}>{[...ranks].sort((a,b)=>b-a).map((rank,i)=><i key={`${rank}-${i}`} style={{animationDelay:`${(2-rank)*.8+i*.08}s`}}>{medals[rank]}</i>)}</div>;
}

function RevealControls({ held, onHold, onNext }: { held: boolean; onHold: () => void; onNext: () => void }) {
  return <div className="actions"><button className="secondary light" onClick={onNext}>CONTINUE</button>{held ? <span>Reveal held</span> : <button className="secondary light" onClick={onHold}>HOLD REVEAL</button>}</div>;
}

function isSharedVote(state: GameState) {
  return state.round === 2 && state.matchups.length === 1 && state.matchups[0].playerIds.length === 3;
}

function eligibleVoters(state: GameState) {
  const matchup = state.matchups[state.activeQuestion];
  return state.players.filter(player => isSharedVote(state)
    ? state.answers.some(answer => answer.question === state.activeQuestion && !answer.house && answer.playerId !== player.id)
    : !matchup?.playerIds.includes(player.id));
}

function availableMedals(state: GameState, playerId: string) {
  if (!state.assignments[playerId]?.length) return 0;
  const finalists = state.players.filter(player => state.assignments[player.id]?.length).length;
  const choices = state.answers.filter(answer => answer.question === state.activeQuestion && !answer.house && answer.playerId !== playerId).length;
  return Math.min(finalists <= 4 ? 2 : 3, choices);
}

function votePercent(state: GameState, answerId: string) {
  const answers = state.answers.filter(a => a.question === state.activeQuestion);
  const total = Object.values(state.votes).filter(id => answers.some(a => a.id === id)).length;
  return total ? Math.round(Object.values(state.votes).filter(id => id === answerId).length / total * 100) : 0;
}

function isUnanimous(state: GameState) {
  if (state.round === 3) return false;
  const answers = state.answers.filter(a => a.question === state.activeQuestion);
  const total = Object.values(state.votes).filter(id => answers.some(a => a.id === id)).length;
  return total > 1 && answers.some(a => Object.values(state.votes).filter(id => id === a.id).length === total);
}

function Countdown({ deadline }: { deadline?: number }) {
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.ceil(((deadline || Date.now()) - Date.now()) / 1000)));
  useEffect(() => { const tick = () => setSeconds(Math.max(0, Math.ceil(((deadline || Date.now()) - Date.now()) / 1000))); tick(); const timer = window.setInterval(tick, 250); return () => window.clearInterval(timer); }, [deadline]);
  return <div className={`timer ${seconds <= 5 ? "urgent" : ""}`} aria-live="polite"><div className="timerTicks" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{"--tick":i} as React.CSSProperties}/>)}</div><span key={seconds}>{seconds || "GO!"}</span></div>;
}

function AnimatedNumber({ value, delay = 0 }: { value: number; delay?: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    setShown(0);
    let frame = 0;
    const startTimer = window.setTimeout(() => {
      const started = performance.now();
      const run = (now: number) => {
        const progress = Math.min(1, (now - started) / 900);
        setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) frame = requestAnimationFrame(run);
      };
      frame = requestAnimationFrame(run);
    }, delay);
    return () => { window.clearTimeout(startTimer); cancelAnimationFrame(frame); };
  }, [value, delay]);
  return <span className="rollingPoints">{shown.toLocaleString()}</span>;
}

function Confetti() {
  return <div className="confetti" aria-hidden="true">{Array.from({length:28},(_,i)=><i key={i} style={{"--x":`${(i*37)%100}%`,"--delay":`${(i%7)*.08}s`,"--color":COLORS[i%COLORS.length]} as React.CSSProperties} />)}</div>;
}
