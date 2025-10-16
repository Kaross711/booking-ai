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
        <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-50 text-neutral-900 flex items-center justify-center p-6 relative overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-10 right-20 w-64 h-64 bg-emerald-200/30 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-10 left-20 w-80 h-80 bg-emerald-300/20 rounded-full blur-3xl" style={{ animation: 'pulse 4s ease-in-out infinite' }} />
            </div>

            {/* Floating food emojis */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Coffee */}
                <div className="absolute top-24 left-[12%] text-5xl opacity-25" style={{ animation: 'float 9s ease-in-out infinite' }}>
                    ☕
                </div>
                {/* Croissant */}
                <div className="absolute top-32 right-[18%] text-6xl opacity-30" style={{ animation: 'float 11s ease-in-out infinite', animationDelay: '3s' }}>
                    🥐
                </div>
                {/* Restaurant */}
                <div className="absolute bottom-28 left-[15%] text-5xl opacity-25" style={{ animation: 'float 10s ease-in-out infinite', animationDelay: '5s' }}>
                    🏨
                </div>
                {/* Dessert */}
                <div className="absolute top-[55%] right-[20%] text-5xl opacity-30" style={{ animation: 'float 12s ease-in-out infinite', animationDelay: '2s' }}>
                    🍰
                </div>
                {/* Cocktail */}
                <div className="absolute bottom-24 right-[12%] text-6xl opacity-25" style={{ animation: 'float 10s ease-in-out infinite', animationDelay: '4s' }}>
                    🍸
                </div>
                {/* Burger */}
                <div className="absolute top-[35%] left-[8%] text-5xl opacity-30" style={{ animation: 'float 9s ease-in-out infinite', animationDelay: '1s' }}>
                    🍔
                </div>
            </div>

            <style jsx>{`
                @keyframes float {
                    0%, 100% {
                        transform: translateY(0px) translateX(0px) rotate(0deg);
                    }
                    25% {
                        transform: translateY(-50px) translateX(30px) rotate(10deg);
                    }
                    50% {
                        transform: translateY(-100px) translateX(-30px) rotate(-10deg);
                    }
                    75% {
                        transform: translateY(-50px) translateX(30px) rotate(8deg);
                    }
                }
            `}</style>

            <div className="relative z-10 w-full max-w-md">
                <div className="bg-white/80 backdrop-blur-sm border border-neutral-200 shadow-xl rounded-3xl p-8">
                    {/* Logo/Icon */}
                    <div className="text-center mb-8">
                        <div className="inline-block mb-4">
                            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl shadow-lg flex items-center justify-center">
                                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight mb-2 bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
                            Restaurant login
                        </h1>
                        <p className="text-neutral-600">
                            Log in om reserveringen te beheren.
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handlePassword} className="space-y-4">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-neutral-700 ml-1">
                                E-mail
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg className="w-5 h-5 text-neutral-400 group-focus-within:text-emerald-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                    </svg>
                                </div>
                                <input
                                    className="w-full bg-white rounded-xl pl-10 pr-4 py-3 outline-none border-2 border-neutral-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all"
                                    placeholder="naam@restaurant.nl"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-neutral-700 ml-1">
                                Wachtwoord
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg className="w-5 h-5 text-neutral-400 group-focus-within:text-emerald-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                    </svg>
                                </div>
                                <input
                                    className="w-full bg-white rounded-xl pl-10 pr-4 py-3 outline-none border-2 border-neutral-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all"
                                    placeholder="••••••••"
                                    type="password"
                                    value={pw}
                                    onChange={(e) => setPw(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="group w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl px-6 py-3.5 font-semibold transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                        >
                            <span className="flex items-center justify-center gap-2 text-white">
                                {loading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        <span className="text-white">Bezig met inloggen...</span>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-white">Inloggen</span>
                                        <svg className="w-5 h-5 text-white transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                        </svg>
                                    </>
                                )}
                            </span>
                        </button>

                        {msg && (
                            <div className="rounded-xl border-2 border-red-200 bg-red-50 text-red-800 p-4 flex items-start gap-3">
                                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-sm">{msg}</p>
                            </div>
                        )}
                    </form>

                    {/* Back to home */}
                    <div className="mt-8 pt-6 border-t border-neutral-200 text-center">
                        <p className="text-neutral-600 mb-3 text-sm">Wil je terug naar de keuze-pagina?</p>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Terug naar beginpagina
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
}