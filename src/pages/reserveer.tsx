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
        // Wil je duur kunnen kiezen? Voeg duration_min toe en stuur mee in fetch.
        // duration_min: 90,
    });

    const [submitting, setSubmitting] = useState(false);
    const [resp, setResp] = useState<ApiResp>(null);

    // min value voor datetime-local (nu, afgerond op minuten)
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
                // we tonen user-friendly fout bij submit indien nodig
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
                duration_min: 90, // of: form.duration_min ?? 90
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

                // Form resetten (behalve restaurant)
                setForm((prev) => ({
                    ...prev,
                    customer_name: "",
                    party_size: 2,
                    start_at: "",
                    phone: "",
                    email: "",
                    notes: "",
                    // duration_min: 90,
                }));
            }
        } catch {
            setResp({
                error:
                    "Er ging iets mis met de verbinding. Controleer je netwerk en probeer het opnieuw.",
            });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="min-h-screen bg-neutral-50 text-neutral-900">
            {/* Topbar */}
            <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between">
                <Link href="/" className="text-sm text-emerald-700 hover:text-emerald-800 underline">
                    ← Terug naar home
                </Link>
                <Link href="/login" className="text-sm text-neutral-600 hover:text-neutral-800 underline">
                    Inloggen als restaurant
                </Link>
            </div>

            {/* Header */}
            <section className="max-w-5xl mx-auto px-5 pb-2">
                <h1 className="text-3xl font-semibold tracking-tight">Reserveren</h1>
                <p className="text-neutral-600 mt-1">
                    Plan snel en eenvoudig je tafel. Als er geen exact passende tafel is,
                    kiezen we automatisch de best passende optie (bijv. 3 op een 4-persoons tafel).
                </p>
            </section>

            {/* Form card */}
            <section className="max-w-3xl mx-auto px-5 py-6">
                <form
                    onSubmit={createBooking}
                    className="bg-white border border-neutral-200 shadow-sm rounded-2xl p-6 md:p-7"
                >
                    {/* Restaurant */}
                    <div className="mb-5">
                        <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                            Restaurant
                        </label>
                        <div className="relative">
                            <select
                                className="w-full bg-white rounded-xl px-3 py-2.5 outline-none border border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
                                value={form.restaurant_id}
                                onChange={(e) =>
                                    setForm({ ...form, restaurant_id: e.target.value })
                                }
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
                            {loadingRestaurants && (
                                <div className="absolute inset-0 rounded-xl animate-pulse bg-neutral-100/60 pointer-events-none" />
                            )}
                        </div>
                    </div>

                    {/* Grid: naam / personen */}
                    <div className="grid md:grid-cols-2 gap-4 mb-5">
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                                Naam
                            </label>
                            <input
                                className="w-full bg-white rounded-xl px-3 py-2.5 outline-none border border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
                                placeholder="Naam klant"
                                value={form.customer_name}
                                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                                Aantal personen
                            </label>
                            <select
                                className="w-full bg-white rounded-xl px-3 py-2.5 outline-none border border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
                                value={form.party_size}
                                onChange={(e) =>
                                    setForm({ ...form, party_size: Number(e.target.value) })
                                }
                                required
                            >
                                {PERSON_OPTIONS.map((n) => (
                                    <option key={n} value={n}>
                                        {n} {n === 1 ? "persoon" : "personen"}
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-neutral-500 mt-1">
                                We zoeken automatisch de best passende tafel voor dit aantal.
                            </p>
                        </div>
                    </div>

                    {/* Datum & tijd */}
                    <div className="mb-5">
                        <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                            Datum & tijd
                        </label>
                        <input
                            type="datetime-local"
                            min={minDateTimeLocal}
                            className="w-full bg-white rounded-xl px-3 py-2.5 outline-none border border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
                            value={form.start_at}
                            onChange={(e) => setForm({ ...form, start_at: e.target.value })}
                            required
                        />
                    </div>

                    {/* Contact */}
                    <div className="grid md:grid-cols-2 gap-4 mb-5">
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                                Telefoon (optioneel)
                            </label>
                            <input
                                className="w-full bg-white rounded-xl px-3 py-2.5 outline-none border border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
                                placeholder="06-12345678"
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                                E-mail (optioneel)
                            </label>
                            <input
                                type="email"
                                className="w-full bg-white rounded-xl px-3 py-2.5 outline-none border border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
                                placeholder="naam@voorbeeld.nl"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Notities */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                            Notities
                        </label>
                        <textarea
                            className="w-full bg-white rounded-xl px-3 py-2.5 outline-none border border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
                            placeholder="Bijv. kinderstoel, allergie, rustige tafel…"
                            rows={3}
                            value={form.notes}
                            onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        />
                    </div>

                    {/* (Optioneel) Duur toevoegen */}
                    {/*
          <div className="mb-6">
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              Duur
            </label>
            <select
              className="w-full bg-white rounded-xl px-3 py-2.5 outline-none border border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
              value={form.duration_min}
              onChange={(e) =>
                setForm({ ...form, duration_min: Number(e.target.value) })
              }
            >
              <option value={60}>60 min</option>
              <option value={90}>90 min</option>
              <option value={120}>120 min</option>
            </select>
          </div>
          */}

                    {/* CTA + meldingen */}
                    <div className="flex flex-col gap-3">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl px-4 py-3 font-medium transition"
                        >
                            {submitting ? "Bezig..." : "Reservering plaatsen"}
                        </button>

                        {resp?.booking && (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 p-3">
                                ✅ Je reservering is aangemaakt voor{" "}
                                <span className="font-medium">
                  {new Date(resp.booking.start_at).toLocaleString("nl-NL")}
                </span>{" "}
                                voor <span className="font-medium">{resp.booking.party_size}</span>{" "}
                                {resp.booking.party_size === 1 ? "persoon" : "personen"}.
                            </div>
                        )}
                        {resp?.error && (
                            <div className="rounded-xl border border-red-200 bg-red-50 text-red-800 p-3">
                                ❌ {resp.error}
                            </div>
                        )}
                    </div>
                </form>
            </section>
        </main>
    );
}
