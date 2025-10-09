// src/pages/login.tsx
import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase-browser";
import { useRouter } from "next/router";
import Link from "next/link";

export default function Login() {
    const supabase = getSupabaseBrowser();
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [pw, setPw] = useState("");
    const [msg, setMsg] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handlePassword(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMsg(null);

        const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
        setLoading(false);

        if (error) {
            setMsg("Inloggen mislukt. Controleer e-mail en wachtwoord en probeer opnieuw.");
            return;
        }
        router.push("/dashboard");
    }

    return (
        <main className="min-h-screen bg-neutral-50 text-neutral-900 flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-white border border-neutral-200 shadow-sm rounded-2xl p-7">
                <h1 className="text-2xl font-semibold tracking-tight mb-1">Restaurant login</h1>
                <p className="text-sm text-neutral-600 mb-6">
                    Log in om reserveringen te beheren.
                </p>

                <form onSubmit={handlePassword} className="grid gap-3">
                    <input
                        className="bg-white rounded-xl px-3 py-2.5 outline-none border border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
                        placeholder="E-mail"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        className="bg-white rounded-xl px-3 py-2.5 outline-none border border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
                        placeholder="Wachtwoord"
                        type="password"
                        value={pw}
                        onChange={(e) => setPw(e.target.value)}
                        required
                    />
                    <button
                        disabled={loading}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl px-4 py-3 font-medium transition"
                    >
                        {loading ? "Bezig..." : "Inloggen"}
                    </button>
                    {msg && (
                        <div className="rounded-xl border border-red-200 bg-red-50 text-red-800 p-3 text-sm">
                            ❌ {msg}
                        </div>
                    )}
                </form>

                <div className="mt-6 bg-neutral-50 border border-neutral-200 rounded-xl p-4 text-center">
                    <p className="text-neutral-600 mb-2">Wil je terug naar de keuze-pagina?</p>
                    <Link
                        href="/"
                        className="inline-block bg-neutral-800 hover:bg-neutral-700 text-sm text-white px-4 py-2 rounded-lg"
                    >
                        ← Terug naar beginpagina
                    </Link>
                </div>
            </div>
        </main>
    );
}
