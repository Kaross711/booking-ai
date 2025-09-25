import type { AppProps } from "next/app";
import "@/styles/globals.css";
import { SessionContextProvider } from "@supabase/auth-helpers-react";
import { useState } from "react";
import { createPagesBrowserClient } from "@supabase/auth-helpers-nextjs";

export default function MyApp({ Component, pageProps }: AppProps<any>) {
    const [supabaseClient] = useState(() => createPagesBrowserClient());

    return (
        <SessionContextProvider supabaseClient={supabaseClient} initialSession={pageProps.initialSession}>
            <Component {...pageProps} />
        </SessionContextProvider>
    );
}
