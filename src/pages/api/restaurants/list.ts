import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseAdmin } from "@/lib/supabase";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

    const { data, error } = await supabaseAdmin
        .from("restaurants")
        .select("id, name")
        .order("name");

    if (error) return res.status(500).json({ error: error.message });
    res.json({ restaurants: data });
}
