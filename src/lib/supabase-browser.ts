import { createPagesBrowserClient } from "@supabase/auth-helpers-nextjs";

export function getSupabaseBrowser() {
    return createPagesBrowserClient();
}
