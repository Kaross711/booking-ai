import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseAdmin } from "@/lib/supabase";
import { CancelBookingSchema } from "@/lib/schemas";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

    const parsed = CancelBookingSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { booking_id } = parsed.data;

    const { data, error } = await supabaseAdmin
        .from("bookings")
        .update({ status: "cancelled" })
        .eq("id", booking_id)
        .select("*")
        .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json({ booking: data });
}
