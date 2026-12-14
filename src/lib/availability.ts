import "server-only";
import {
  BOOKING_WINDOW_DAYS,
  MIN_NOTICE_HOURS,
  OPENS_ON,
  classes,
  lastWeekend,
  type EventClass,
  type SlotClass,
} from "@/content/classes";
import { db } from "./db";
import { addDays, localDateKey, localToUtc } from "./time";

type Range = { start: number; end: number };

export type Slot = { start: string; end: string };
export type DayAvailability = { date: string; slots: Slot[] };

const toUtc = (local: string) => {
  const [date, time] = local.split("T");
  return localToUtc(date, time);
};

/** Every group session, which blocks private bookings. */
function eventRanges(): Range[] {
  const out: Range[] = [];
  for (const c of classes) {
    if (c.kind !== "event") continue;
    for (const inst of c.instances)
      for (const sess of inst.sessions) {
        const s = toUtc(sess).getTime();
        out.push({ start: s, end: s + c.durationMinutes * 60000 });
      }
  }
  return out;
}

/** The last weekend of each month is kept for group classes. */
function isGroupWeekend(date: string) {
  const [y, m] = date.split("-").map(Number);
  return lastWeekend(y, m)?.includes(date) ?? false;
}

async function busyRanges(from: Date, to: Date): Promise<Range[]> {
  const client = db();
  const ranges = eventRanges();
  if (!client) return ranges;

  await client.rpc("expire_stale_holds");
  const [bookings, blackouts] = await Promise.all([
    client
      .from("bookings")
      .select("starts_at, ends_at")
      .is("cohort_id", null)
      .in("status", ["pending", "confirmed"])
      .lt("starts_at", to.toISOString())
      .gt("ends_at", from.toISOString()),
    client
      .from("blackouts")
      .select("starts_at, ends_at")
      .lt("starts_at", to.toISOString())
      .gt("ends_at", from.toISOString()),
  ]);
  if (bookings.error) throw bookings.error;
  if (blackouts.error) throw blackouts.error;
  for (const r of [...bookings.data, ...blackouts.data]) {
    ranges.push({ start: new Date(r.starts_at).getTime(), end: new Date(r.ends_at).getTime() });
  }
  return ranges;
}

export async function slotAvailability(cls: SlotClass): Promise<DayAvailability[]> {
  const now = Date.now();
  const earliest = now + MIN_NOTICE_HOURS * 3600000;
  const today = localDateKey(new Date(now));
  const first = today > OPENS_ON ? today : OPENS_ON;
  const lastDay = addDays(today, BOOKING_WINDOW_DAYS);
  const busy = await busyRanges(new Date(now), localToUtc(addDays(lastDay, 1), "00:00"));
  const len = cls.durationMinutes * 60000;
  const pad = (cls.bufferMinutes ?? 0) * 60000;

  const days: DayAvailability[] = [];
  for (let date = first; date <= lastDay; date = addDays(date, 1)) {
    const slots: Slot[] = [];
    if (!isGroupWeekend(date)) {
      for (const t of cls.starts) {
        const start = localToUtc(date, t).getTime();
        const end = start + len;
        if (start < earliest) continue;
        if (busy.some((b) => b.start < end + pad && b.end > start - pad)) continue;
        slots.push({ start: new Date(start).toISOString(), end: new Date(end).toISOString() });
      }
    }
    days.push({ date, slots });
  }
  return days;
}

export type InstanceAvailability = {
  id: string;
  title?: string;
  sessions: string[];
  seatsLeft: number;
};

export async function eventAvailability(cls: EventClass): Promise<InstanceAvailability[]> {
  const client = db();
  const taken = new Map<string, number>();
  if (client) {
    await client.rpc("expire_stale_holds");
    const { data, error } = await client
      .from("bookings")
      .select("cohort_id")
      .eq("class_slug", cls.slug)
      .in("status", ["pending", "confirmed"]);
    if (error) throw error;
    for (const r of data) taken.set(r.cohort_id, (taken.get(r.cohort_id) ?? 0) + 1);
  }
  const cutoff = Date.now() + MIN_NOTICE_HOURS * 3600000;
  return cls.instances
    .map((inst) => ({
      id: inst.id,
      title: inst.title,
      sessions: inst.sessions.map((x) => toUtc(x).toISOString()),
      seatsLeft: Math.max(0, cls.capacity - (taken.get(inst.id) ?? 0)),
    }))
    .filter((i) => new Date(i.sessions[0]).getTime() > cutoff);
}
