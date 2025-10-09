// src/pages/index.tsx
import Link from "next/link";

export default function Home() {
    return (
        <main className="min-h-screen bg-neutral-50 text-neutral-900 flex items-center justify-center p-6">
            <div className="w-full max-w-lg bg-white border border-neutral-200 shadow-sm rounded-2xl p-8">
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-semibold tracking-tight">Welkom bij het reserveringssysteem</h1>
                    <p className="text-neutral-600 mt-2">
                        Maak als gast een reservering of log in als restaurant om boekingen te beheren.
                    </p>
                </div>

                <div className="grid gap-3">
                    <Link
                        href="/reserveer"
                        className="block text-center bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 py-3 font-medium transition"
                    >
                        Reservering maken
                    </Link>
                    <Link
                        href="/login"
                        className="block text-center bg-white hover:bg-neutral-50 border border-neutral-300 rounded-xl px-4 py-3 font-medium transition"
                    >
                        Inloggen als restaurant
                    </Link>
                </div>

                <div className="mt-6 rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                    <p className="text-sm text-emerald-900">
                        Tip: geen exacte tafel nodig – we kiezen automatisch de best passende optie
                        (bijv. 3 op een 4-persoons tafel).
                    </p>
                </div>
            </div>
        </main>
    );
}
