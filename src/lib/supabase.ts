// src/lib/supabase.ts
import { createClient } from "@supabase/supabase-js";

function req(name: string) {
    const v = process.env[name];
    if (!v) {
        // Deze error zie je in de server logs, niet in de browser
        throw new Error(`[ENV] Missing ${name}. Check your .env.local at project root`);
    }
    return v;
}

export const supabaseAdmin = createClient(
    req("SUPABASE_URL"),
    req("SUPABASE_SERVICE_ROLE"), // server-side only
    { auth: { autoRefreshToken: false, persistSession: false } }
);

export const supabaseAnon = createClient(
    req("SUPABASE_URL"),
    req("SUPABASE_ANON_KEY")
);
