import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseAdmin } from "@/lib/supabase";
import { UpdateBookingSchema } from "@/lib/schemas";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "PATCH") return res.status(405).json({ error: "Method not allowed" });

    const parsed = UpdateBookingSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { booking_id, start_at, party_size, notes } = parsed.data;

    const updates: any = {};
    if (start_at) updates.start_at = new Date(start_at).toISOString();
    if (party_size) updates.party_size = party_size;
    if (notes !== undefined) updates.notes = notes;

    const { data, error } = await supabaseAdmin
        .from("bookings")
        .update(updates)
        .eq("id", booking_id)
        .select("*")
        .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json({ booking: data });
}
