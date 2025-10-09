import { GetServerSideProps } from "next";
import Link from "next/link";
import { getServerClient } from "@/lib/supabase-server";
import { useState } from "react";

/** NL formatter (server/client consistent) */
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
    start_display: string;
    end_display: string;
    table_labels?: string;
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
        setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)));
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
                        table_labels: data.booking.table_labels ?? b.table_labels,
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
            setError(
                typeof data.error === "string"
                    ? data.error
                    : "Er is iets misgegaan. Probeer een andere tijd of pas het aantal personen aan."
            );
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
        <main className="min-h-screen bg-neutral-50 text-neutral-900">
            {/* Topbar */}
            <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
                <h1 className="text-3xl font-semibold tracking-tight">Dashboard — {restaurantName}</h1>
                <div className="flex gap-3">
                    <Link href="/reserveer" className="text-sm text-emerald-700 hover:text-emerald-800 underline">
                        Naar klantformulier
                    </Link>
                    <button
                        onClick={() => setCreating((v) => !v)}
                        className="text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-3 py-2"
                    >
                        {creating ? "Sluit" : "Nieuwe reservering"}
                    </button>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-5 pb-6">
                {/* Create card */}
                {creating && (
                    <form
                        onSubmit={saveCreate}
                        className="bg-white border border-neutral-200 shadow-sm rounded-2xl p-6 mb-6 grid md:grid-cols-2 gap-4"
                    >
                        <div className="grid gap-1">
                            <label className="text-sm text-neutral-700">Naam klant</label>
                            <input
                                name="customer_name"
                                required
                                className="bg-white border border-neutral-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition"
                            />
                        </div>
                        <div className="grid gap-1">
                            <label className="text-sm text-neutral-700">Personen</label>
                            <select
                                name="party_size"
                                required
                                className="bg-white border border-neutral-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition"
                                defaultValue={2}
                            >
                                {Array.from({ length: 12 }).map((_, i) => (
                                    <option key={i + 1} value={i + 1}>
                                        {i + 1}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="grid gap-1">
                            <label className="text-sm text-neutral-700">Datum & tijd</label>
                            <input
                                name="start_at"
                                type="datetime-local"
                                required
                                className="bg-white border border-neutral-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition"
                            />
                        </div>
                        <div className="grid gap-1">
                            <label className="text-sm text-neutral-700">Telefoon (optioneel)</label>
                            <input
                                name="phone"
                                className="bg-white border border-neutral-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition"
                            />
                        </div>
                        <div className="grid gap-1">
                            <label className="text-sm text-neutral-700">E-mail (optioneel)</label>
                            <input
                                name="email"
                                className="bg-white border border-neutral-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition"
                            />
                        </div>
                        <div className="grid gap-1 md:col-span-2">
                            <label className="text-sm text-neutral-700">Notities</label>
                            <input
                                name="notes"
                                className="bg-white border border-neutral-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition"
                            />
                        </div>
                        <button className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 py-3 font-medium md:col-span-2">
                            Aanmaken
                        </button>
                    </form>
                )}

                {/* Info bar */}
                <div className="bg-white border border-neutral-200 shadow-sm rounded-2xl p-4 mb-6">
                    <p className="text-xs text-neutral-600">Tijdvenster: {rangeLabel}</p>
                </div>

                {/* Bookings table */}
                <div className="bg-white border border-neutral-200 shadow-sm rounded-2xl p-5">
                    <h2 className="text-lg font-semibold mb-4">Reserveringen (komende)</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-neutral-600">
                            <tr className="border-b border-neutral-200">
                                <th className="text-left py-2">Start</th>
                                <th className="text-left py-2">Einde</th>
                                <th className="text-left py-2">Naam</th>
                                <th className="text-left py-2">Personen</th>
                                <th className="text-left py-2">Tafels</th>
                                <th className="text-left py-2">Status</th>
                                <th className="text-left py-2">Acties</th>
                            </tr>
                            </thead>
                            <tbody>
                            {bookings.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="py-6 text-neutral-500">
                                        Nog geen reserveringen
                                    </td>
                                </tr>
                            )}
                            {bookings.map((b) => (
                                <tr key={b.id} className="border-b border-neutral-100">
                                    <td className="py-2">{b.start_display}</td>
                                    <td className="py-2">{b.end_display}</td>
                                    <td className="py-2">{b.customer_name}</td>
                                    <td className="py-2">{b.party_size}</td>
                                    <td className="py-2">{b.table_labels ?? "-"}</td>
                                    <td className="py-2">
                      <span
                          className={
                              b.status === "cancelled"
                                  ? "inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-red-50 text-red-700 border border-red-200"
                                  : "inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }
                      >
                        {b.status}
                      </span>
                                    </td>
                                    <td className="py-2">
                                        <div className="flex gap-2">
                                            <button
                                                className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white"
                                                onClick={() => setEditing(b)}
                                            >
                                                Wijzig
                                            </button>
                                            <button
                                                className="px-3 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 text-white disabled:opacity-60"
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

                {error && (
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 text-red-800 p-3">
                        ❌ {error}
                    </div>
                )}
            </div>

            {/* Edit modal */}
            {editing && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
                    <form
                        onSubmit={saveEdit}
                        className="bg-white border border-neutral-200 shadow-sm rounded-2xl p-6 w-full max-w-md grid gap-3"
                    >
                        <h3 className="text-lg font-semibold">Reservering wijzigen</h3>
                        <label className="text-sm text-neutral-700">Datum & tijd</label>
                        <input
                            name="start_at"
                            type="datetime-local"
                            defaultValue={new Date(editing.start_at).toISOString().slice(0, 16)}
                            className="bg-white border border-neutral-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition"
                            required
                        />
                        <label className="text-sm text-neutral-700">Personen</label>
                        <select
                            name="party_size"
                            defaultValue={editing.party_size}
                            className="bg-white border border-neutral-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition"
                            required
                        >
                            {Array.from({ length: 12 }).map((_, i) => (
                                <option key={i + 1} value={i + 1}>
                                    {i + 1}
                                </option>
                            ))}
                        </select>
                        <div className="flex gap-2 justify-end mt-2">
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="px-3 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300"
                            >
                                Annuleren
                            </button>
                            <button className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white">
                                Opslaan
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </main>
    );
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
    const supabase = getServerClient(ctx);

    const {
        data: { session },
    } = await supabase.auth.getSession();
    if (!session) return { redirect: { destination: "/login", permanent: false } };

    const { data: appUser } = await supabase
        .from("app_users")
        .select("restaurant_id, tenant_id")
        .eq("auth_user_id", session.user.id)
        .single();

    if (!appUser?.restaurant_id) {
        return { props: { restaurantId: "", restaurantName: "—", bookings: [], rangeLabel: "" } };
    }

    const { data: restaurant } = await supabase
        .from("restaurants")
        .select("id, name")
        .eq("id", appUser.restaurant_id)
        .single();

    const now = new Date();
    const end = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
    const nowISO = now.toISOString();
    const endISO = end.toISOString();

    const { data: bookingsRaw } = await supabase
        .from("v_bookings_with_tables")
        .select("id, customer_name, party_size, start_at, end_at, status, table_labels")
        .eq("restaurant_id", restaurant?.id ?? "")
        .gte("start_at", nowISO)
        .lte("start_at", endISO)
        .order("start_at", { ascending: true });

    const bookings: Booking[] = (bookingsRaw ?? []).map((b: any) => ({
        ...b,
        start_display: formatNL(b.start_at),
        end_display: formatNL(b.end_at),
    }));

    return {
        props: {
            restaurantId: restaurant?.id ?? "",
            restaurantName: restaurant?.name ?? "—",
            bookings,
            rangeLabel: `${formatNL(nowISO)} → ${formatNL(endISO)}`,
        },
    };
};
