/**
 * Semmy's Local Personality Engine (Zero AI/API calls)
 * Moods, auto-greetings, section reactions, funny remarks, and all 9 costume dialogues.
 */

export type SemmyMood = "neutral" | "happy" | "curious" | "chill" | "excited";

export interface SemmyReaction {
  text: string;
  mood: SemmyMood;
}

export const AUTO_GREETING: SemmyReaction = {
  text: "Hey there! I'm Semmy",
  mood: "happy",
};

export const RETURN_GREETINGS: SemmyReaction[] = [
  { text: "Hi there, again!", mood: "happy" },
  { text: "Hello again!", mood: "excited" },
  { text: "Missed me?", mood: "excited" },
  { text: "Back again! Ready when you are.", mood: "happy" },
  { text: "Hey again! What did I miss?", mood: "curious" },
  { text: "And we're back! ;)", mood: "excited" },
];

export const SECTION_REACTIONS: Record<string, SemmyReaction[]> = {
  work: [
    { text: "work work work only", mood: "excited" },
    { text: "Peep those project specs inside the folders.", mood: "curious" },
  ],
  experience: [
    { text: "busy timeline!", mood: "happy" },
    { text: "You can drag the timeline view left and right.", mood: "curious" },
  ],
  github: [
    { text: "all those orange squares? Real daily commits.", mood: "happy" },
    { text: "No fake greens here, just steady shipping.", mood: "chill" },
  ],
  stack: [
    { text: "thick stack ;)", mood: "curious" },
    { text: "Click '+ check ..' to see the full stack!", mood: "happy" },
  ],
  freelance: [
    { text: "looks like he builds fast.", mood: "excited" },
    { text: "Concept to production — no fluff.", mood: "chill" },
  ],
  contact: [
    { text: "even better, schedule a call!", mood: "happy" },
    { text: "Fun fact: pressing 'Ctrl+C' copies Adarsh's email.", mood: "curious" },
  ],
};

export const FUNNY_IDLE_REMARKS: SemmyReaction[] = [
  { text: "I'm literally a semicolon and I still have better posture.", mood: "chill" },
  { text: "Wait... did someone forget a semicolon in prod?", mood: "curious" },
  { text: "Double-click me if you want the real AI scoop.", mood: "happy" },
  { text: "Still here, still floating, zero memory leaks.", mood: "chill" },
  { text: "I could tell you a UDP joke, but you might not get it.", mood: "happy" },
  { text: "My favorite temperature? 200 OK.", mood: "chill" },
  { text: "Psst - try clicking those dotted dividers!", mood: "curious" },
];

export const CLICK_REACTIONS: SemmyReaction[] = [
  { text: ";) still running.", mood: "happy" },
  { text: "Hey! That tickles.", mood: "excited" },
  { text: "No syntax errors here.", mood: "chill" },
  { text: "Careful, I bite, just kidding.", mood: "chill"},
  { text: "Thats a lot of attention for a semicolon", mood: "chill" },
  { text: "Double-click me to open chat!", mood: "happy" },
  { text: "Curious mind detected.", mood: "curious" },
  { text: "Always shipping ;", mood: "excited" },
];

export const COSTUME_REACTIONS: Record<string, SemmyReaction[]> = {
  default: [
    { text: "Cozy muffler I have", mood: "chill" },
    { text: "Scarf matches the theme, obviously.", mood: "happy" },
  ],
  explorer: [
    { text: "just exploring.", mood: "curious" },
    { text: "Packed snacks and production logs.", mood: "happy" },
  ],
  coder: [
    { text: "Lo-fi beats and clean code only.", mood: "chill" },
    { text: "locked in.", mood: "excited" },
  ],
  wizard: [
    { text: "going to cast magic now.", mood: "excited" },
    { text: "Any sufficiently clean code is magic.", mood: "chill" },
  ],
  astronaut: [
    { text: "no air here as well.", mood: "chill" },
    { text: "Houston, all microservices are nominal.", mood: "happy" },
  ],
  ninja: [
    { text: "shhh... I'm the silent type.", mood: "chill" },
    { text: "Refactored three files before you blinked.", mood: "excited" },
  ],
  robot: [
    { text: "beep beep boop boop", mood: "curious" },
    { text: "Compiling witty response... done.", mood: "happy" },
  ],
  knight: [
    { text: "None shall pass without passing tests", mood: "excited" },
    { text: "None shall pass without passing tests!", mood: "happy" },
  ],
  mage: [
    { text: "consulting the ancient doc.", mood: "curious" },
    { text: "Mana reserves at 100%. Ask away!", mood: "happy" },
  ],
  cosmic: [
    { text: "orbiting systems.", mood: "chill" },
    { text: "Everything scales at galactic speed.", mood: "excited" },
  ],
};

function pickFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getReturnGreeting(): SemmyReaction {
  return pickFrom(RETURN_GREETINGS);
}

export function getClickReaction(costumeId = "default"): SemmyReaction {
  const costumePool = COSTUME_REACTIONS[costumeId] || [];
  return pickFrom([...costumePool, ...CLICK_REACTIONS]);
}

export function getRandomIdleRemark(costumeId = "default"): SemmyReaction {
  const costumePool = COSTUME_REACTIONS[costumeId] || [];
  return pickFrom([...FUNNY_IDLE_REMARKS, ...costumePool]);
}

export function getSectionReaction(sectionId: string): SemmyReaction | null {
  const pool = SECTION_REACTIONS[sectionId];
  if (!pool || pool.length === 0) return null;
  return pickFrom(pool);
}
