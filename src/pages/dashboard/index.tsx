// src/pages/dashboard/index.tsx
import { GetServerSideProps } from "next";
import Link from "next/link";
import { getServerClient } from "@/lib/supabase-server";
import { useState } from "react";

/** Server/Client-consistente formatter (NL + Amsterdam) */
function formatNL(iso: string) {
    return new Intl.DateTimeFormat("nl-NL", {
        timeZone: "Europe/Amsterdam",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    }).format(new Date(iso));
}

type Booking = {
    id: string;
    customer_name: string;
    party_size: number;
    start_at: string;
    end_at: string;
    status: string;
    /** Voor hydrate-safe rendering */
    start_display: string;
    end_display: string;
};

type Props = {
    restaurantId: string;
    restaurantName: string;
    bookings: Booking[];
    rangeLabel: string;
};

export default function Dashboard({
                                      restaurantId,
                                      restaurantName,
                                      bookings: initialBookings,
                                      rangeLabel,
                                  }: Props) {
    const [bookings, setBookings] = useState<Booking[]>(initialBookings);
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Booking | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function cancelBooking(id: string) {
        setError(null);
        const res = await fetch("/api/bookings/cancel", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ booking_id: id }),
        });
        const data = await res.json();
        if (data.error) {
            setError(typeof data.error === "string" ? data.error : "Kon niet annuleren");
            return;
        }
        setBookings((prev) =>
            prev.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b))
        );
    }

    async function saveEdit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!editing) return;
        setError(null);
        const form = new FormData(e.currentTarget);
        const start_at = new Date(String(form.get("start_at"))).toISOString();
        const party_size = Number(form.get("party_size"));
        const res = await fetch("/api/bookings/update", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ booking_id: editing.id, start_at, party_size }),
        });
        const data = await res.json();
        if (data.error) {
            setError(typeof data.error === "string" ? data.error : "Kon niet updaten");
            return;
        }
        setBookings((prev) =>
            prev.map((b) =>
                b.id === editing.id
                    ? {
                        ...b,
                        start_at: data.booking.start_at,
                        end_at: data.booking.end_at,
                        party_size: data.booking.party_size,
                        start_display: formatNL(data.booking.start_at),
                        end_display: formatNL(data.booking.end_at),
                    }
                    : b
            )
        );
        setEditing(null);
    }

    async function saveCreate(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        const form = new FormData(e.currentTarget);
        const payload = {
            restaurant_id: restaurantId,
            customer_name: String(form.get("customer_name")),
            party_size: Number(form.get("party_size")),
            start_at: new Date(String(form.get("start_at"))).toISOString(),
            duration_min: 90,
            phone: String(form.get("phone") || ""),
            email: String(form.get("email") || ""),
            notes: String(form.get("notes") || ""),
        };
        const res = await fetch("/api/bookings/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.error) {
            setError(typeof data.error === "string" ? data.error : "Kon niet aanmaken");
            return;
        }
        const nb: Booking = {
            ...data.booking,
            start_display: formatNL(data.booking.start_at),
            end_display: formatNL(data.booking.end_at),
        };
        setBookings((prev) => [nb, ...prev]);
        setCreating(false);
        (e.target as HTMLFormElement).reset();
    }

    return (
        <main className="min-h-screen bg-neutral-950 text-neutral-100 p-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-semibold">Dashboard — {restaurantName}</h1>
                    <div className="flex gap-4">
                        <Link href="/reserveer" className="text-sm text-emerald-400 underline">
                            Naar klantformulier
                        </Link>
                        <button
                            onClick={() => setCreating((v) => !v)}
                            className="text-sm bg-emerald-600 hover:bg-emerald-700 rounded-lg px-3 py-1.5"
                        >
                            {creating ? "Sluit" : "Nieuwe reservering"}
                        </button>
                    </div>
                </div>

                {/* Create form */}
                {creating && (
                    <form
                        onSubmit={saveCreate}
                        className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 mb-6 grid md:grid-cols-2 gap-3"
                    >
                        <input
                            name="customer_name"
                            placeholder="Naam klant"
                            required
                            className="bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2"
                        />
                        <input
                            name="party_size"
                            type="number"
                            min={1}
                            placeholder="Personen"
                            required
                            className="bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2"
                        />
                        <input
                            name="start_at"
                            type="datetime-local"
                            required
                            className="bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2"
                        />
                        <input
                            name="phone"
                            placeholder="Telefoon"
                            className="bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2"
                        />
                        <input
                            name="email"
                            placeholder="E-mail"
                            className="bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2"
                        />
                        <input
                            name="notes"
                            placeholder="Notities"
                            className="bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2 md:col-span-2"
                        />
                        <button className="bg-emerald-600 hover:bg-emerald-700 rounded-xl px-4 py-2 md:col-span-2">
                            Aanmaken
                        </button>
                    </form>
                )}

                {error && (
                    <div className="mb-4 rounded-xl border border-red-700 bg-red-900/30 p-3 text-red-200">
                        ❌ {error}
                    </div>
                )}

                {/* Info bar */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 mb-6">
                    <p className="text-xs text-neutral-400">Tijdvenster: {rangeLabel}</p>
                </div>

                {/* Bookings table */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                    <h2 className="text-lg font-semibold mb-4">Reserveringen (komende)</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-neutral-400">
                            <tr>
                                <th className="text-left py-2">Start</th>
                                <th className="text-left py-2">Einde</th>
                                <th className="text-left py-2">Naam</th>
                                <th className="text-left py-2">Personen</th>
                                <th className="text-left py-2">Status</th>
                                <th className="text-left py-2">Acties</th>
                            </tr>
                            </thead>
                            <tbody>
                            {bookings.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="py-6 text-neutral-400">
                                        Nog geen reserveringen
                                    </td>
                                </tr>
                            )}
                            {bookings.map((b) => (
                                <tr key={b.id} className="border-t border-neutral-800">
                                    <td className="py-2">{b.start_display}</td>
                                    <td className="py-2">{b.end_display}</td>
                                    <td className="py-2">{b.customer_name}</td>
                                    <td className="py-2">{b.party_size}</td>
                                    <td className="py-2">{b.status}</td>
                                    <td className="py-2">
                                        <div className="flex gap-2">
                                            <button
                                                className="px-3 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 border border-neutral-700"
                                                onClick={() => setEditing(b)}
                                            >
                                                Wijzig
                                            </button>
                                            <button
                                                className="px-3 py-1 rounded-lg bg-red-600/80 hover:bg-red-600 disabled:opacity-60"
                                                disabled={b.status === "cancelled"}
                                                onClick={() => cancelBooking(b.id)}
                                            >
                                                Annuleer
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Edit modal */}
                {editing && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
                        <form
                            onSubmit={saveEdit}
                            className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 w-full max-w-md grid gap-3"
                        >
                            <h3 className="text-lg font-semibold">Reservering wijzigen</h3>
                            <label className="text-sm text-neutral-400">Datum & tijd</label>
                            <input
                                name="start_at"
                                type="datetime-local"
                                defaultValue={new Date(editing.start_at).toISOString().slice(0, 16)}
                                className="bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2"
                                required
                            />
                            <label className="text-sm text-neutral-400">Personen</label>
                            <input
                                name="party_size"
                                type="number"
                                min={1}
                                defaultValue={editing.party_size}
                                className="bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2"
                                required
                            />
                            <div className="flex gap-2 justify-end mt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditing(null)}
                                    className="px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700"
                                >
                                    Annuleren
                                </button>
                                <button className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700">
                                    Opslaan
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </main>
    );
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
    const supabase = getServerClient(ctx);

    // 1) Sessie check
    const {
        data: { session },
    } = await supabase.auth.getSession();
    if (!session) return { redirect: { destination: "/login", permanent: false } };

    // 2) Restaurant-ID dat aan dit account hangt
    const { data: appUser } = await supabase
        .from("app_users")
        .select("restaurant_id, tenant_id")
        .eq("auth_user_id", session.user.id)
        .single();

    if (!appUser?.restaurant_id) {
        return {
            props: {
                restaurantId: "",
                restaurantName: "—",
                bookings: [],
                rangeLabel: "",
            },
        };
    }

    // 3) Restaurant info (RLS zorgt dat het binnen tenant valt)
    const { data: restaurant } = await supabase
        .from("restaurants")
        .select("id, name")
        .eq("id", appUser.restaurant_id)
        .single();

    // 4) Tijdvenster (90 dagen vooruit)
    const now = new Date();
    const end = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
    const nowISO = now.toISOString();
    const endISO = end.toISOString();

    // 5) Bookings ophalen
    const { data: bookingsRaw } = await supabase
        .from("bookings")
        .select("id, customer_name, party_size, start_at, end_at, status")
        .eq("restaurant_id", restaurant?.id ?? "")
        .gte("start_at", nowISO)
        .lte("start_at", endISO)
        .order("start_at", { ascending: true });

    const bookings: Booking[] =
        (bookingsRaw ?? []).map((b: any) => ({
            ...b,
            start_display: formatNL(b.start_at),
            end_display: formatNL(b.end_at),
        })) ?? [];

    return {
        props: {
            restaurantId: restaurant?.id ?? "",
            restaurantName: restaurant?.name ?? "—",
            bookings,
            rangeLabel: `${formatNL(nowISO)} → ${formatNL(endISO)}`,
        },
    };
};
