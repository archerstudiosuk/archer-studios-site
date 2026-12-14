"use client";

import { useEffect, useMemo, useState } from "react";
import { formatPrice } from "@/content/classes";
import { Button } from "./Button";
import s from "./BookingFlow.module.css";

type Slot = { start: string; end: string };
type Day = { date: string; slots: Slot[] };
type Instance = { id: string; title?: string; sessions: string[]; seatsLeft: number };
type Data = { kind: "slot"; days: Day[] } | { kind: "event"; instances: Instance[] };

const TZ = "Europe/London";
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...o });
const timeF = fmt({ hour: "2-digit", minute: "2-digit" });
const dayF = fmt({ weekday: "long", day: "numeric", month: "long" });
const monthF = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

function monthsOf(days: Day[]) {
  const keys = [...new Set(days.map((d) => d.date.slice(0, 7)))];
  return keys;
}

export function BookingFlow({
  slug,
  name,
  pricePence,
  priceNote,
  needsAddress,
  durationMinutes,
}: {
  slug: string;
  name: string;
  pricePence: number;
  priceNote: string;
  needsAddress?: boolean;
  durationMinutes: number;
}) {
  const [data, setData] = useState<Data | null>(null);
  const [loadError, setLoadError] = useState("");
  const [month, setMonth] = useState(0);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [cohort, setCohort] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("cancelled")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL once on arrival
      setError("Payment cancelled. Pick a time again whenever you are ready.");
    }
    fetch(`/api/availability/${slug}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Data) => {
        setData(d);
        if (d.kind === "slot") {
          const first = d.days.find((x) => x.slots.length);
          if (first) {
            setDate(first.date);
            setMonth(monthsOf(d.days).indexOf(first.date.slice(0, 7)));
          }
        }
      })
      .catch(() => setLoadError("The calendar would not load. Refresh, or email us and we will book you in."));
  }, [slug]);

  const months = useMemo(() => (data?.kind === "slot" ? monthsOf(data.days) : []), [data]);
  const byDate = useMemo(
    () => new Map(data?.kind === "slot" ? data.days.map((d) => [d.date, d.slots]) : []),
    [data],
  );

  const ready = data?.kind === "slot" ? !!slot : !!cohort;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classSlug: slug,
        start: slot ?? undefined,
        cohortId: cohort ?? undefined,
        name: f.get("name"),
        email: f.get("email"),
        phone: f.get("phone"),
        address: f.get("address") ?? undefined,
        notes: f.get("notes"),
      }),
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    if (res?.ok && body?.url) {
      window.location.href = body.url;
      return;
    }
    setBusy(false);
    setError(body?.error ?? "Something went wrong. Try again in a moment.");
  }

  if (loadError) return <p className={s.error}>{loadError}</p>;
  if (!data) return <div className={s.loading} aria-busy="true">Loading the calendar</div>;

  return (
    <form className={s.flow} onSubmit={submit}>
      <fieldset className={s.step}>
        <legend className={s.legend}>
          <span>When</span>
          {data.kind === "slot" && slot && (
            <span className={s.chosen}>
              {dayF.format(new Date(slot))}, {timeF.format(new Date(slot))}
            </span>
          )}
        </legend>

        {data.kind === "slot" ? (
          <div className={s.calendarWrap}>
            <Calendar
              monthKey={months[month]}
              byDate={byDate}
              selected={date}
              onSelect={(d) => {
                setDate(d);
                setSlot(null);
              }}
              onPrev={month > 0 ? () => setMonth(month - 1) : undefined}
              onNext={month < months.length - 1 ? () => setMonth(month + 1) : undefined}
            />
            <div className={s.times}>
              <p className={s.timesHead}>{date ? dayF.format(new Date(`${date}T12:00:00Z`)) : "Pick a day"}</p>
              {date && (byDate.get(date)?.length ?? 0) === 0 && (
                <p className={s.muted}>Nothing free that day.</p>
              )}
              <div className={s.timeGrid} role="radiogroup" aria-label="Start time">
                {date &&
                  byDate.get(date)?.map((sl) => (
                    <button
                      type="button"
                      key={sl.start}
                      role="radio"
                      aria-checked={slot === sl.start}
                      className={s.time}
                      onClick={() => setSlot(sl.start)}
                    >
                      {timeF.format(new Date(sl.start))}
                      <span>to {timeF.format(new Date(sl.end))}</span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        ) : (
          <div className={s.cohorts} role="radiogroup" aria-label="Date">
            {data.instances.length === 0 && <p className={s.muted}>New dates are on the way. Email us to go on the list.</p>}
            {data.instances.map((c) => (
              <button
                type="button"
                key={c.id}
                role="radio"
                aria-checked={cohort === c.id}
                disabled={c.seatsLeft === 0}
                className={s.cohort}
                onClick={() => setCohort(c.id)}
              >
                <span className={s.cohortDate}>{c.title ?? c.sessions.map((x) => dayF.format(new Date(x))).join(" and ")}</span>
                <span className={s.cohortMeta}>
                  {c.title ? `${dayF.format(new Date(c.sessions[0]))}, ` : ""}
                  {timeF.format(new Date(c.sessions[0]))} to{" "}
                  {timeF.format(new Date(new Date(c.sessions[0]).getTime() + durationMinutes * 60000))}
                  {c.sessions.length > 1 ? " both days" : ""}
                </span>
                <span className={s.seats}>
                  {c.seatsLeft === 0 ? "Full" : c.seatsLeft === 1 ? "Last seat" : `${c.seatsLeft} seats left`}
                </span>
              </button>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset className={s.step} disabled={!ready}>
        <legend className={s.legend}>
          <span>Who</span>
        </legend>
        <div className={s.fields}>
          <label className={s.field}>
            <span>Name</span>
            <input name="name" required autoComplete="name" minLength={2} />
          </label>
          <label className={s.field}>
            <span>Email</span>
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label className={s.field}>
            <span>Phone <small>optional</small></span>
            <input name="phone" type="tel" autoComplete="tel" />
          </label>
          {needsAddress && (
            <label className={`${s.field} ${s.wide}`}>
              <span>Where are we coming to?</span>
              <input name="address" required autoComplete="street-address" placeholder="Street, town and postcode" />
            </label>
          )}
          <label className={`${s.field} ${s.wide}`}>
            <span>What are you working on? <small>optional</small></span>
            <textarea name="notes" rows={3} placeholder="Your DAW, the music you love, what keeps getting in the way" />
          </label>
        </div>
      </fieldset>

      <div className={s.pay}>
        <div>
          <p className={s.total}>{formatPrice(pricePence)}</p>
          <p className={s.muted}>
            {name}, {priceNote}. Card, Apple Pay or Google Pay via Stripe. Full refund if you cancel 48 hours or more before.
          </p>
        </div>
        <Button type="submit" variant="signal" disabled={!ready || busy}>
          {busy ? "Holding your spot" : "Continue to payment"}
        </Button>
      </div>
      <p className={s.error} role="alert" aria-live="polite">
        {error}
      </p>
    </form>
  );
}

function Calendar({
  monthKey,
  byDate,
  selected,
  onSelect,
  onPrev,
  onNext,
}: {
  monthKey: string;
  byDate: Map<string, Slot[]>;
  selected: string | null;
  onSelect: (d: string) => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const [y, m] = monthKey.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const cells: (string | null)[] = [
    ...Array(lead).fill(null),
    ...Array.from({ length: daysIn }, (_, i) => `${monthKey}-${String(i + 1).padStart(2, "0")}`),
  ];
  return (
    <div className={s.calendar}>
      <div className={s.calHead}>
        <button type="button" onClick={onPrev} disabled={!onPrev} aria-label="Previous month">
          ←
        </button>
        <p aria-live="polite">{monthF.format(first)}</p>
        <button type="button" onClick={onNext} disabled={!onNext} aria-label="Next month">
          →
        </button>
      </div>
      <div className={s.calGrid} role="grid">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className={s.dow} aria-hidden="true">
            {d}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const slots = byDate.get(d);
          const open = !!slots?.length;
          return (
            <button
              type="button"
              key={d}
              className={s.day}
              disabled={!open}
              aria-pressed={selected === d}
              aria-label={`${d}${open ? `, ${slots!.length} times free` : ", unavailable"}`}
              onClick={() => onSelect(d)}
            >
              {Number(d.slice(8))}
              {open && <i />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
