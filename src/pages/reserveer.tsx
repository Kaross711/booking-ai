import { useEffect, useState } from "react";
import Link from "next/link";

type Restaurant = { id: string; name: string };
type ApiResp =
    | { booking: any; error?: undefined }
    | { error: any; booking?: undefined }
    | null;

export default function Home() {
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

    useEffect(() => {
        (async () => {
            try {
                const r = await fetch("/api/restaurants/list");
                const data = await r.json();
                setRestaurants(data.restaurants || []);
            } catch (e) {
                console.error("Kon restaurants niet laden", e);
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
            const data = await r.json();
            setResp(data);
        } catch (err: any) {
            setResp({ error: err?.message ?? "Onbekende fout" });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="min-h-screen bg-neutral-950 text-neutral-100 p-6">
            <div className="max-w-5xl mx-auto">
                {/* 🔹 Topbar met navigatie-links */}
                <div className="flex items-center justify-between mb-6">
                    <Link href="/" className="text-sm text-emerald-400 underline">
                        ← Terug naar home
                    </Link>
                    <Link href="/login" className="text-sm text-neutral-300 underline">
                        Inloggen als restaurant
                    </Link>
                </div>

                <h1 className="text-2xl font-semibold mb-2">
                    Reserveringssysteem (MVP zonder voice)
                </h1>
                <p className="text-neutral-300 mb-6">Maak snel een reservering aan.</p>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* FORM */}
                    <form
                        onSubmit={createBooking}
                        className="bg-neutral-900 rounded-2xl p-5 shadow-lg border border-neutral-800"
                    >
                        <div className="grid gap-3">
                            {/* Restaurant dropdown */}
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1">
                                    Restaurant
                                </label>
                                <select
                                    className="w-full bg-neutral-800 rounded-xl px-3 py-2 outline-none border border-neutral-700 focus:border-emerald-500"
                                    value={form.restaurant_id}
                                    onChange={(e) =>
                                        setForm({ ...form, restaurant_id: e.target.value })
                                    }
                                    required
                                    disabled={loadingRestaurants}
                                >
                                    <option value="">
                                        {loadingRestaurants
                                            ? "Restaurants laden..."
                                            : "Kies een restaurant..."}
                                    </option>
                                    {restaurants.map((r) => (
                                        <option key={r.id} value={r.id}>
                                            {r.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Naam */}
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1">
                                    Naam klant
                                </label>
                                <input
                                    className="w-full bg-neutral-800 rounded-xl px-3 py-2 outline-none border border-neutral-700 focus:border-emerald-500"
                                    placeholder="Naam klant"
                                    value={form.customer_name}
                                    onChange={(e) =>
                                        setForm({ ...form, customer_name: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            {/* Aantal personen */}
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1">
                                    Aantal personen
                                </label>
                                <input
                                    type="number"
                                    min={1}
                                    className="w-full bg-neutral-800 rounded-xl px-3 py-2 outline-none border border-neutral-700 focus:border-emerald-500"
                                    value={form.party_size}
                                    onChange={(e) =>
                                        setForm({ ...form, party_size: Number(e.target.value) })
                                    }
                                    required
                                />
                            </div>

                            {/* Datum/tijd */}
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1">
                                    Datum & tijd
                                </label>
                                <input
                                    type="datetime-local"
                                    className="w-full bg-neutral-800 rounded-xl px-3 py-2 outline-none border border-neutral-700 focus:border-emerald-500"
                                    value={form.start_at}
                                    onChange={(e) =>
                                        setForm({ ...form, start_at: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            {/* Contact (optioneel) */}
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1">
                                    Telefoon (optioneel)
                                </label>
                                <input
                                    className="w-full bg-neutral-800 rounded-xl px-3 py-2 outline-none border border-neutral-700 focus:border-emerald-500"
                                    placeholder="Telefoon"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-neutral-400 mb-1">
                                    E-mail (optioneel)
                                </label>
                                <input
                                    className="w-full bg-neutral-800 rounded-xl px-3 py-2 outline-none border border-neutral-700 focus:border-emerald-500"
                                    placeholder="E-mail"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                />
                            </div>

                            {/* Notities */}
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1">
                                    Notities
                                </label>
                                <textarea
                                    className="w-full bg-neutral-800 rounded-xl px-3 py-2 outline-none border border-neutral-700 focus:border-emerald-500"
                                    placeholder="Bijv. kinderstoel, allergie, rustige tafel..."
                                    rows={3}
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="mt-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white rounded-xl px-4 py-2 font-medium"
                            >
                                {submitting ? "Bezig..." : "Boeking aanmaken"}
                            </button>

                            {/* Alerts */}
                            {resp?.booking && (
                                <div className="mt-3 rounded-xl border border-emerald-700 bg-emerald-900/30 p-3 text-emerald-200">
                                    ✅ Boeking gelukt — ID:{" "}
                                    <span className="font-mono">{resp.booking.id}</span>
                                </div>
                            )}
                            {resp?.error && (
                                <div className="mt-3 rounded-xl border border-red-700 bg-red-900/30 p-3 text-red-200">
                                    ❌ Fout:{" "}
                                    {typeof resp.error === "string"
                                        ? resp.error
                                        : "Controleer velden of beschikbaarheid"}
                                </div>
                            )}
                        </div>
                    </form>

                    {/* DEBUG / Response */}
                    <div className="bg-neutral-900 rounded-2xl p-5 shadow-lg border border-neutral-800">
                        <h2 className="text-lg font-semibold mb-2">Response (debug)</h2>
                        <pre className="bg-neutral-950 rounded-xl p-3 overflow-auto text-sm">
              {JSON.stringify(resp, null, 2)}
            </pre>
                        <p className="mt-3 text-neutral-400 text-sm">
                            Tip: maak in Supabase een paar restaurants & tafels (2, 4, 6
                            stoelen) aan. De dropdown toont automatisch je restaurants.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
