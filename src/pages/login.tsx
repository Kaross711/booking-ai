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

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password: pw,
        });
        setLoading(false);

        if (error) {
            setMsg(`Fout: ${error.message}`);
            return;
        }
        router.push("/dashboard");
    }

    return (
        <main className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
                <h1 className="text-xl font-semibold mb-4">Restaurant login</h1>
                <form onSubmit={handlePassword} className="grid gap-3">
                    <input
                        className="bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2"
                        placeholder="E-mail"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        className="bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2"
                        placeholder="Wachtwoord"
                        type="password"
                        value={pw}
                        onChange={(e) => setPw(e.target.value)}
                        required
                    />
                    <button
                        disabled={loading}
                        className="bg-emerald-500 hover:bg-emerald-600 rounded-xl px-4 py-2 font-medium"
                    >
                        {loading ? "Bezig..." : "Inloggen"}
                    </button>
                    {msg && <div className="text-sm text-red-300">{msg}</div>}
                </form>

                {/* Terug-venster */}
                <div className="mt-6 bg-neutral-800 border border-neutral-700 rounded-xl p-4 text-center">
                    <p className="text-neutral-300 mb-2">Wil je terug naar de keuze-pagina?</p>
                    <Link
                        href="/"
                        className="inline-block bg-neutral-700 hover:bg-neutral-600 text-sm text-white px-4 py-2 rounded-lg"
                    >
                        ← Terug naar begin pagina
                    </Link>
                </div>
            </div>
        </main>
    );
}
