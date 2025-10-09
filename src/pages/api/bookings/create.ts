// src/pages/api/bookings/create.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseAdmin } from "@/lib/supabase";

const isDev = process.env.NODE_ENV !== "production";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

    try {
        const {
            restaurant_id, customer_name, party_size, start_at,
            duration_min = 90, phone = "", email = "", notes = "",
        } = req.body || {};

        if (!restaurant_id || !customer_name || !party_size || !start_at) {
            console.error("[BOOKING_CREATE_VALIDATION]", { restaurant_id, customer_name, party_size, start_at });
            return res.status(400).json({ error: "Ontbrekende velden." });
        }

        const { data, error } = await supabaseAdmin.rpc("create_booking_with_auto_assign", {
            p_restaurant_id: String(restaurant_id),
            p_customer_name: String(customer_name),
            p_party_size: Number(party_size),
            p_start_at: new Date(String(start_at)).toISOString(),
            p_duration_min: Number(duration_min),
            p_phone: String(phone),
            p_email: String(email),
            p_notes: String(notes),
        });

        if (error) {
            console.error("[BOOKING_CREATE_RPC_ERROR]", error);
            return res.status(400).json({
                error:
                    error.message?.includes("no_table_allocation")
                        ? "Op dit tijdstip is er geen geschikte tafel vrij voor dit aantal personen."
                        : isDev
                            ? `${error.message || "Onbekende fout"} (code=${error.code ?? "?"})`
                            : "Er ging iets mis bij het maken van de reservering.",
            });
        }

        return res.status(200).json({ booking: data });
    } catch (e: any) {
        console.error("[BOOKING_CREATE_HANDLER_ERROR]", e);
        return res.status(500).json({
            error: isDev ? e?.message || "Internal error" : "Er ging iets mis bij het maken van de reservering.",
        });
    }
}
