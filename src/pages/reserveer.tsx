// src/pages/reserveer.tsx
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Restaurant = { id: string; name: string };
type ApiResp =
    | { booking: any; error?: undefined }
    | { error: string; booking?: undefined }
    | null;

const PERSON_OPTIONS = Array.from({ length: 12 }).map((_, i) => i + 1);

export default function Reserveer() {
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [loadingRestaurants, setLoadingRestaurants] = useState(true);

    const [form, setForm] = useState({
        restaurant_id: "",
        customer_name: "",
        party_size: 2,
        start_at: "",
        phone: "",
        email: "",
        notes: "",
    });

    const [submitting, setSubmitting] = useState(false);
    const [resp, setResp] = useState<ApiResp>(null);

    const minDateTimeLocal = useMemo(() => {
        const d = new Date();
        d.setSeconds(0, 0);
        return d.toISOString().slice(0, 16);
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const r = await fetch("/api/restaurants/list");
                const data = await r.json();
                setRestaurants(data.restaurants || []);
            } catch {
                // error handling
            } finally {
                setLoadingRestaurants(false);
            }
        })();
    }, []);

    async function createBooking(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        setResp(null);

        try {
            const payload = {
                ...form,
                party_size: Number(form.party_size),
                start_at: new Date(form.start_at).toISOString(),
                duration_min: 90,
            };

            const r = await fetch("/api/bookings/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!r.ok) {
                const err = await r.json().catch(() => ({}));
                const message =
                    typeof err?.error === "string"
                        ? err.error
                        : "Er ging iets mis bij het maken van de reservering. Probeer een andere tijd of pas het aantal personen aan.";
                setResp({ error: message });
            } else {
                const data = await r.json();
                setResp({ booking: data.booking });

                setForm((prev) => ({
                    ...prev,
                    customer_name: "",
                    party_size: 2,
                    start_at: "",
                    phone: "",
                    email: "",
                    notes: "",
                }));
            }
        } catch {
            setResp({
                error: "Er ging iets mis met de verbinding. Controleer je netwerk en probeer het opnieuw.",
            });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-50 text-neutral-900">
            {/* Floating food emojis */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                {/* Sushi */}
                <div className="absolute top-16 left-[8%] text-6xl opacity-25" style={{ animation: 'float 10s ease-in-out infinite' }}>
                    🍣
                </div>
                {/* Wine bottle */}
                <div className="absolute top-28 right-[12%] text-5xl opacity-30" style={{ animation: 'float 11s ease-in-out infinite', animationDelay: '2s' }}>
                    🍾
                </div>
                {/* Pizza slice */}
                <div className="absolute bottom-32 left-[15%] text-6xl opacity-25" style={{ animation: 'float 10s ease-in-out infinite', animationDelay: '4s' }}>
                    🍕
                </div>
                {/* Ramen */}
                <div className="absolute top-[50%] right-[18%] text-5xl opacity-30" style={{ animation: 'float 12s ease-in-out infinite', animationDelay: '1s' }}>
                    🍜
                </div>
                {/* Lobster */}
                <div className="absolute bottom-28 right-[10%] text-6xl opacity-25" style={{ animation: 'float 11s ease-in-out infinite', animationDelay: '5s' }}>
                    🦞
                </div>
                {/* Soup */}
                <div className="absolute top-[40%] left-[6%] text-5xl opacity-30" style={{ animation: 'float 9s ease-in-out infinite', animationDelay: '3s' }}>
                    🍲
                </div>
                {/* Bread */}
                <div className="absolute bottom-44 left-[25%] text-5xl opacity-25" style={{ animation: 'float 12s ease-in-out infinite', animationDelay: '6s' }}>
                    🥖
                </div>
                {/* Ice cream */}
                <div className="absolute top-[65%] right-[22%] text-6xl opacity-30" style={{ animation: 'float 9s ease-in-out infinite', animationDelay: '2.5s' }}>
                    🍨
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

            {/* Topbar */}
            <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between relative z-10">
                <Link href="/" className="group flex items-center gap-2 text-sm text-emerald-700 hover:text-emerald-800 font-medium transition-colors">
                    <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Terug naar home
                </Link>
                <Link href="/login" className="text-sm text-neutral-600 hover:text-neutral-800 font-medium transition-colors px-4 py-2 rounded-lg hover:bg-white">
                    Inloggen als restaurant
                </Link>
            </div>

            {/* Header */}
            <section className="max-w-5xl mx-auto px-5 pb-6 relative z-10">
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-neutral-200">
                    <h1 className="text-4xl font-bold tracking-tight mb-3 bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
                        Reserveren
                    </h1>
                    <p className="text-neutral-600 text-lg">
                        Plan snel en eenvoudig je tafel. Als er geen exact passende tafel is,
                        kiezen we automatisch de best passende optie.
                    </p>
                </div>
            </section>

            {/* Form card */}
            <section className="max-w-3xl mx-auto px-5 pb-12 relative z-10">
                <form onSubmit={createBooking} className="bg-white/80 backdrop-blur-sm border border-neutral-200 shadow-xl rounded-3xl p-8">
                    {/* Restaurant */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-700 mb-2 ml-1">
                            Restaurant
                        </label>
                        <div className="relative">
                            <select
                                className="w-full bg-white rounded-xl px-4 py-3.5 outline-none border-2 border-neutral-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all appearance-none cursor-pointer"
                                value={form.restaurant_id}
                                onChange={(e) => setForm({ ...form, restaurant_id: e.target.value })}
                                required
                                disabled={loadingRestaurants}
                            >
                                <option value="">
                                    {loadingRestaurants ? "Restaurants laden..." : "Kies een restaurant..."}
                                </option>
                                {restaurants.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        {r.name}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                                <svg className="w-5 h-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Grid: naam / personen */}
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-semibold text-neutral-700 mb-2 ml-1">
                                Naam
                            </label>
                            <input
                                className="w-full bg-white rounded-xl px-4 py-3.5 outline-none border-2 border-neutral-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all"
                                placeholder="Naam klant"
                                value={form.customer_name}
                                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-neutral-700 mb-2 ml-1">
                                Aantal personen
                            </label>
                            <div className="relative">
                                <select
                                    className="w-full bg-white rounded-xl px-4 py-3.5 outline-none border-2 border-neutral-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all appearance-none cursor-pointer"
                                    value={form.party_size}
                                    onChange={(e) => setForm({ ...form, party_size: Number(e.target.value) })}
                                    required
                                >
                                    {PERSON_OPTIONS.map((n) => (
                                        <option key={n} value={n}>
                                            {n} {n === 1 ? "persoon" : "personen"}
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                                    <svg className="w-5 h-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-xs text-neutral-500 mt-2 ml-1">
                                We zoeken automatisch de best passende tafel
                            </p>
                        </div>
                    </div>

                    {/* Datum & tijd */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-700 mb-2 ml-1">
                            Datum & tijd
                        </label>
                        <input
                            type="datetime-local"
                            min={minDateTimeLocal}
                            className="w-full bg-white rounded-xl px-4 py-3.5 outline-none border-2 border-neutral-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all"
                            value={form.start_at}
                            onChange={(e) => setForm({ ...form, start_at: e.target.value })}
                            required
                        />
                    </div>

                    {/* Contact */}
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-semibold text-neutral-700 mb-2 ml-1">
                                Telefoon <span className="text-neutral-400 font-normal">(optioneel)</span>
                            </label>
                            <input
                                className="w-full bg-white rounded-xl px-4 py-3.5 outline-none border-2 border-neutral-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all"
                                placeholder="06-12345678"
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-neutral-700 mb-2 ml-1">
                                E-mail <span className="text-neutral-400 font-normal">(optioneel)</span>
                            </label>
                            <input
                                type="email"
                                className="w-full bg-white rounded-xl px-4 py-3.5 outline-none border-2 border-neutral-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all"
                                placeholder="naam@voorbeeld.nl"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Notities */}
                    <div className="mb-8">
                        <label className="block text-sm font-semibold text-neutral-700 mb-2 ml-1">
                            Notities
                        </label>
                        <textarea
                            className="w-full bg-white rounded-xl px-4 py-3.5 outline-none border-2 border-neutral-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all resize-none"
                            placeholder="Bijv. kinderstoel, allergie, rustige tafel…"
                            rows={4}
                            value={form.notes}
                            onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        />
                    </div>

                    {/* CTA + meldingen */}
                    <div className="space-y-4">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="group w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl px-6 py-4 font-bold text-lg transition-all duration-300 shadow-md hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed transform hover:-translate-y-1"
                        >
                            <span className="flex items-center justify-center gap-3">
                                {submitting ? (
                                    <>
                                        <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Bezig met reserveren...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        Reservering plaatsen
                                    </>
                                )}
                            </span>
                        </button>

                        {resp?.booking && (
                            <div className="rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100/50 text-emerald-900 p-5 shadow-md">
                                <div className="flex items-start gap-3">
                                    <div className="flex-shrink-0">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
                                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg mb-1">Reservering bevestigd!</h3>
                                        <p className="text-emerald-800">
                                            Je reservering is aangemaakt voor{" "}
                                            <span className="font-semibold">
                                                {new Date(resp.booking.start_at).toLocaleString("nl-NL")}
                                            </span>{" "}
                                            voor <span className="font-semibold">{resp.booking.party_size}</span>{" "}
                                            {resp.booking.party_size === 1 ? "persoon" : "personen"}.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                        {resp?.error && (
                            <div className="rounded-2xl border-2 border-red-200 bg-red-50 text-red-800 p-5 shadow-md">
                                <div className="flex items-start gap-3">
                                    <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <p>{resp.error}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </form>
            </section>
        </main>
    );
}