import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseAdmin } from "@/lib/supabase";
import { AvailabilitySchema } from "@/lib/schemas";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

    const parsed = AvailabilitySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { restaurant_id, start_at, duration_min, party_size } = parsed.data;

    const start = new Date(start_at);
    const end = new Date(start.getTime() + duration_min * 60000);

    // 1) Actieve tafels
    const { data: tables, error: tErr } = await supabaseAdmin
        .from("tables")
        .select("id, seats, is_active")
        .eq("restaurant_id", restaurant_id)
        .eq("is_active", true);
    if (tErr) return res.status(500).json({ error: tErr.message });

    // 2) Overlappende boekingen:
    //   (start_at <= gevraagde eindtijd) AND (end_at >= gevraagde starttijd)
    const { data: bookings, error: bErr } = await supabaseAdmin
        .from("bookings")
        .select("table_ids, start_at, end_at, status")
        .eq("restaurant_id", restaurant_id)
        .neq("status", "cancelled")
        .lte("start_at", end.toISOString())
        .gte("end_at", start.toISOString());
    if (bErr) return res.status(500).json({ error: bErr.message });

    const occupied = new Set<string>();
    (bookings ?? []).forEach(b => (b.table_ids ?? []).forEach((tid: string) => occupied.add(tid)));

    const freeTables = (tables ?? []).filter(t => !occupied.has(t.id));
    const single = freeTables.find(t => t.seats >= party_size);
    if (single) {
        return res.json({ available: true, allocation: [single.id], start_at, end_at: end.toISOString() });
    }

    return res.json({ available: false, reason: "Geen geschikte tafel vrij (of te klein)" });
}
