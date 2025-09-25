import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseAdmin } from "@/lib/supabase";
import { CreateBookingSchema } from "@/lib/schemas";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

    const parsed = CreateBookingSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { restaurant_id, customer_name, phone, email, party_size, start_at, duration_min, notes } = parsed.data;

    const start = new Date(start_at);
    const end = new Date(start.getTime() + duration_min * 60000);

    // Actieve tafels
    const { data: tables, error: tErr } = await supabaseAdmin
        .from("tables")
        .select("id, seats, is_active")
        .eq("restaurant_id", restaurant_id)
        .eq("is_active", true);
    if (tErr) return res.status(500).json({ error: tErr.message });

    // Overlappende boekingen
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
    const chosen = freeTables.find(t => t.seats >= party_size);
    if (!chosen) return res.status(409).json({ error: "Geen geschikte tafel beschikbaar" });

    const { data, error } = await supabaseAdmin
        .from("bookings")
        .insert({
            restaurant_id,
            customer_name,
            phone,
            email,
            party_size,
            start_at: start.toISOString(),
            end_at: end.toISOString(),
            status: "confirmed",
            table_ids: [chosen.id],
            notes
        })
        .select("*")
        .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json({ booking: data });
}
