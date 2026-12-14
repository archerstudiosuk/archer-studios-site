// Prices are a proposal from market research, awaiting Ed's review.

/** Placeholder photography from Unsplash until the shoot. */
export const stock = (id: string) => `https://images.unsplash.com/photo-${id}`;

export type Tone = "ink" | "clay" | "moss" | "dusk" | "sea";

type Base = {
  slug: string;
  name: string;
  accent: string; // the italic words in the heading
  summary: string;
  description: string[];
  forWho: string;
  youLeaveWith: string[];
  pricePence: number;
  durationMinutes: number; // per session
  where: string;
  tone: Tone;
  image: string;
};

/** Private sessions booked into open time on the calendar. */
export type SlotClass = Base & {
  kind: "slot";
  /** Start times offered each open day, Salisbury time. */
  starts: string[];
  /** Ask for the student's address when we travel to them. */
  needsAddress?: boolean;
  /** Clear time needed either side, e.g. for travel. */
  bufferMinutes?: number;
};

/** Group classes on fixed dates with limited seats. */
export type EventClass = Base & {
  kind: "event";
  capacity: number;
  priceNote: string;
  instances: { id: string; title?: string; sessions: string[] /* local "YYYY-MM-DDTHH:MM" */ }[];
};

export type ClassType = SlotClass | EventClass;

/** First day the calendar opens. */
export const OPENS_ON = "2027-02-01";
export const BOOKING_WINDOW_DAYS = 90;
export const MIN_NOTICE_HOURS = 24;

/** Saturday and Sunday of the last full weekend of a month, "YYYY-MM-DD". */
export function lastWeekend(year: number, month: number) {
  const last = new Date(Date.UTC(year, month, 0)); // month is 1-based here
  const back = (last.getUTCDay() + 7 - 0) % 7; // days back to Sunday
  const sun = new Date(Date.UTC(year, month - 1, last.getUTCDate() - back));
  const sat = new Date(sun.getTime() - 86400000);
  if (sat.getUTCMonth() !== month - 1) return null;
  return [sat.toISOString().slice(0, 10), sun.toISOString().slice(0, 10)] as const;
}

function weekendInstances(fromYear: number, fromMonth: number, count: number) {
  const out: EventClass["instances"] = [];
  for (let i = 0; i < count; i++) {
    const m0 = fromMonth - 1 + i;
    const y = fromYear + Math.floor(m0 / 12);
    const m = (m0 % 12) + 1;
    const wk = lastWeekend(y, m);
    if (wk) out.push({ id: `weekend-${wk[0]}`, sessions: [`${wk[0]}T10:00`, `${wk[1]}T10:00`] });
  }
  return out;
}

export const classes: ClassType[] = [
  {
    kind: "slot",
    slug: "one-to-one",
    name: "1-2-1 in the studio",
    accent: "your record",
    summary:
      "Two hours in the room with a producer who has written and produced international hits. Your project on the screen, nothing off limits.",
    description: [
      "No syllabus and no slides. Bring a session that has stalled, a sound you cannot find or a habit you want to break, and we pull it apart together on proper monitors.",
      "Beginners start with the bones: how Ableton or Logic thinks, how a groove sits, why the kick and the bass keep arguing. Working producers and artists usually come for arrangement, vocal production, sound design or a second pair of ears before a release.",
    ],
    forWho: "Anyone from first loop to first release, in Ableton Live or Logic Pro, in any genre.",
    youLeaveWith: [
      "The session file, further along than when you walked in",
      "Notes and screen recordings of the techniques we used",
      "A short brief on what to work on before next time",
    ],
    durationMinutes: 120,
    pricePence: 15000,
    starts: ["10:00", "13:00", "16:00", "19:00"],
    where: "The studio, Salisbury",
    tone: "ink",
    image: stock("1760926421866-4ce684285fa6"),
  },
  {
    kind: "slot",
    slug: "online",
    name: "1-2-1 online",
    accent: "from anywhere",
    summary:
      "Ninety minutes over a shared screen. Same ears, same honesty, no travel. Good for a quick unblock or a mix check before release.",
    description: [
      "We meet on a video call with your session shared and high quality audio streamed straight from your DAW, so we hear exactly what you hear.",
      "Ideal between studio visits, or if you live too far from Salisbury to come in regularly.",
    ],
    forWho: "Producers anywhere in the UK or Europe with a decent pair of headphones.",
    youLeaveWith: [
      "A recording of the whole call",
      "Written notes on every change we made",
      "References and next steps for your track",
    ],
    durationMinutes: 90,
    pricePence: 9500,
    starts: ["09:30", "12:00", "17:00", "20:00"],
    where: "Online, by video call",
    tone: "sea",
    image: stock("1632582204758-5ac65783517a"),
  },
  {
    kind: "slot",
    slug: "at-yours",
    name: "1-2-1 at yours",
    accent: "your setup",
    summary:
      "Two hours in your own space, on your own gear. We fix the room, the template and the workflow you actually use every day.",
    description: [
      "Learning on your own setup means nothing gets lost in translation. We can tune your monitoring, build templates, sort your routing and then make music in the space where you will keep making it.",
      "Available within about twenty miles of Salisbury, including Wilton, Amesbury, Romsey, Andover, Warminster and Shaftesbury.",
    ],
    forWho: "Home studio producers who want their room and workflow sorted properly.",
    youLeaveWith: [
      "A setup that is tuned, organised and ready to write in",
      "Custom templates for Ableton or Logic",
      "Notes and recordings of the session",
    ],
    durationMinutes: 120,
    pricePence: 19000,
    starts: ["10:00", "14:00", "18:00"],
    needsAddress: true,
    bufferMinutes: 45,
    where: "Your place, within about 20 miles of Salisbury",
    tone: "moss",
    image: stock("1681683967405-7efef2cd810c"),
  },
  {
    kind: "event",
    slug: "group-weekend",
    name: "Group weekend",
    accent: "idea to finished track",
    summary:
      "The last weekend of every month. Six people, two days, one finished track each by Sunday evening.",
    description: [
      "Saturday is writing: rhythm, sound selection, chords and toplines, arrangement. Sunday is finishing: vocal production, mixing, and a playback of everyone's track at the end.",
      "Small enough that nobody hides, big enough to hear how other people solve the same problem. All genres, Ableton or Logic.",
    ],
    forWho: "Beginners through to intermediate producers who want a deadline and a crew.",
    youLeaveWith: [
      "A finished track and the full project",
      "A sample and preset pack built over the weekend",
      "Five producers in and around Salisbury you will want to work with",
    ],
    durationMinutes: 420,
    capacity: 6,
    pricePence: 39500,
    priceNote: "for both days",
    instances: weekendInstances(2027, 2, 7),
    where: "The studio, Salisbury",
    tone: "dusk",
    image: stock("1760780567530-389d8a3fba75"),
  },
  {
    kind: "event",
    slug: "workshops",
    name: "Workshops",
    accent: "one thing, done properly",
    summary:
      "One evening, one subject, eight people. Vocal production, the mixdown, writing hooks. Three hours on the craft behind records that travel.",
    description: [
      "Each workshop takes a single skill and goes deep, using real sessions and the techniques behind records that have charted across Europe.",
      "Bring a laptop with Ableton or Logic, or just bring a notebook and your ears.",
    ],
    forWho: "Producers, writers and artists who want a specific skill sharpened.",
    youLeaveWith: [
      "The workshop session files",
      "A written breakdown of the techniques",
      "A clear way to use it on your own music the next morning",
    ],
    durationMinutes: 180,
    capacity: 8,
    pricePence: 7500,
    priceNote: "per workshop",
    instances: [
      { id: "vocals-2027-02", title: "Vocal production", sessions: ["2027-02-11T18:30"] },
      { id: "mixdown-2027-03", title: "The mixdown", sessions: ["2027-03-11T18:30"] },
      { id: "hooks-2027-04", title: "Writing hooks that stick", sessions: ["2027-04-08T18:30"] },
    ],
    where: "The studio, Salisbury",
    tone: "clay",
    image: stock("1518972559570-7cc1309f3229"),
  },
];

export function getClass(slug: string) {
  return classes.find((c) => c.slug === slug);
}

export function formatPrice(pence: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: pence % 100 === 0 ? 0 : 2,
  }).format(pence / 100);
}

export function formatDuration(minutes: number) {
  if (minutes % 60 === 0) return `${minutes / 60} hours`;
  const h = Math.floor(minutes / 60);
  return `${h}h ${minutes % 60}m`;
}

export function describeLength(c: ClassType) {
  if (c.kind === "slot") return formatDuration(c.durationMinutes);
  if (c.slug === "group-weekend") return "Saturday and Sunday, 10 till 5";
  return `One evening, ${formatDuration(c.durationMinutes)}`;
}
