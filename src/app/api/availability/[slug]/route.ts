import { getClass } from "@/content/classes";
import { eventAvailability, slotAvailability } from "@/lib/availability";

export async function GET(_req: Request, ctx: RouteContext<"/api/availability/[slug]">) {
  const { slug } = await ctx.params;
  const cls = getClass(slug);
  if (!cls) return Response.json({ error: "Unknown class" }, { status: 404 });
  try {
    const data =
      cls.kind === "slot"
        ? { kind: "slot", days: await slotAvailability(cls) }
        : { kind: "event", instances: await eventAvailability(cls) };
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Could not load the calendar" }, { status: 500 });
  }
}
