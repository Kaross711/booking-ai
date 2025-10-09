// src/pages/api/bookings/update.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseAdmin } from "@/lib/supabase";

/**
 * Wijzigt een reservering (start_at / party_size) en wijst automatisch
 * nieuwe tafel/tafel-combinatie toe met minimale overcapaciteit.
 * Retourneert booking inclusief table_labels (via view).
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "PATCH") return res.status(405).json({ error: "Method not allowed" });

    const { booking_id, start_at, party_size, duration_min = 90 } = req.body || {};

    if (!booking_id || !start_at || !party_size) {
        return res.status(400).json({
            error: "Ontbrekende velden. Vul boeking, datum & tijd en aantal personen in.",
        });
    }

    const { data, error } = await supabaseAdmin.rpc("update_booking_with_reassign", {
        p_booking_id: String(booking_id),
        p_start_at: new Date(String(start_at)).toISOString(),
        p_party_size: Number(party_size),
        p_duration_min: Number(duration_min),
    });

    if (error) {
        let message = "Kon reservering niet wijzigen. Probeer een andere tijd of pas het aantal aan.";
        if (error.message?.includes("no_table_allocation")) {
            message = "Op dit tijdstip is er geen geschikte tafel vrij voor dit aantal personen.";
        }
        if (error.message?.includes("booking_not_found")) {
            message = "Reservering niet gevonden.";
        }
        return res.status(400).json({ error: message });
    }

    return res.status(200).json({ booking: data });
}
