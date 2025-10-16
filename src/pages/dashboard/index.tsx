import { GetServerSideProps } from "next";
import Link from "next/link";
import { getServerClient } from "@/lib/supabase-server";
import { useState } from "react";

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
        <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-50 text-neutral-900">
            {/* Floating food emojis */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                {/* Calendar */}
                <div className="absolute top-20 left-[10%] text-6xl opacity-25" style={{ animation: 'float 10s ease-in-out infinite' }}>
                    📅
                </div>
                {/* Chef */}
                <div className="absolute top-36 right-[14%] text-5xl opacity-30" style={{ animation: 'float 12s ease-in-out infinite', animationDelay: '3s' }}>
                    👨‍🍳
                </div>
                {/* Table setting */}
                <div className="absolute bottom-36 left-[12%] text-6xl opacity-25" style={{ animation: 'float 11s ease-in-out infinite', animationDelay: '5s' }}>
                    🍽️
                </div>
                {/* Wine */}
                <div className="absolute top-[55%] right-[16%] text-5xl opacity-30" style={{ animation: 'float 10s ease-in-out infinite', animationDelay: '2s' }}>
                    🍷
                </div>
                {/* Check mark */}
                <div className="absolute bottom-32 right-[12%] text-6xl opacity-25" style={{ animation: 'float 11s ease-in-out infinite', animationDelay: '4s' }}>
                    ✅
                </div>
                {/* Food tray */}
                <div className="absolute top-[45%] left-[8%] text-5xl opacity-30" style={{ animation: 'float 9s ease-in-out infinite', animationDelay: '1s' }}>
                    🍱
                </div>
                {/* Bell */}
                <div className="absolute bottom-48 left-[28%] text-5xl opacity-25" style={{ animation: 'float 12s ease-in-out infinite', animationDelay: '6s' }}>
                    🔔
                </div>
                {/* Stars */}
                <div className="absolute top-[68%] right-[20%] text-6xl opacity-30" style={{ animation: 'float 9s ease-in-out infinite', animationDelay: '3.5s' }}>
                    ⭐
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
            <div className="max-w-7xl mx-auto px-5 py-6">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-neutral-200 shadow-xl flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight mb-1 bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
                            Dashboard
                        </h1>
                        <p className="text-neutral-600">{restaurantName}</p>
                    </div>
                    <div className="flex gap-3">
                        <Link
                            href="/reserveer"
                            className="flex items-center gap-2 text-sm text-emerald-700 hover:text-emerald-800 font-medium bg-emerald-50 hover:bg-emerald-100 px-4 py-2.5 rounded-xl transition-all"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            Klantformulier
                        </Link>
                        <button
                            onClick={() => setCreating((v) => !v)}
                            className="flex items-center gap-2 text-sm bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl px-5 py-2.5 font-semibold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                        >
                            <svg className={`w-5 h-5 transition-transform ${creating ? 'rotate-45' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            {creating ? "Sluit" : "Nieuwe reservering"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-5 pb-8">
                {/* Create card */}
                {creating && (
                    <form
                        onSubmit={saveCreate}
                        className="mb-6 bg-white/80 backdrop-blur-sm border border-neutral-200 shadow-xl rounded-2xl p-6"
                    >
                        <h2 className="text-xl font-bold mb-5 text-neutral-800">Nieuwe reservering</h2>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Naam klant</label>
                                <input
                                    name="customer_name"
                                    required
                                    className="w-full bg-white border-2 border-neutral-200 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Personen</label>
                                <select
                                    name="party_size"
                                    required
                                    className="w-full bg-white border-2 border-neutral-200 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all"
                                    defaultValue={2}
                                >
                                    {Array.from({ length: 12 }).map((_, i) => (
                                        <option key={i + 1} value={i + 1}>
                                            {i + 1}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Datum & tijd</label>
                                <input
                                    name="start_at"
                                    type="datetime-local"
                                    required
                                    className="w-full bg-white border-2 border-neutral-200 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Telefoon (optioneel)</label>
                                <input
                                    name="phone"
                                    className="w-full bg-white border-2 border-neutral-200 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1.5">E-mail (optioneel)</label>
                                <input
                                    name="email"
                                    className="w-full bg-white border-2 border-neutral-200 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Notities</label>
                                <input
                                    name="notes"
                                    className="w-full bg-white border-2 border-neutral-200 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all"
                                />
                            </div>
                        </div>
                        <button className="mt-5 w-full md:w-auto bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl px-6 py-3 font-semibold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5">
                            Aanmaken
                        </button>
                    </form>
                )}

                {/* Info bar */}
                <div className="bg-white/80 backdrop-blur-sm border border-neutral-200 shadow-md rounded-2xl p-4 mb-6">
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                        <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Tijdvenster: {rangeLabel}</span>
                    </div>
                </div>

                {/* Bookings table */}
                <div className="bg-white/80 backdrop-blur-sm border border-neutral-200 shadow-xl rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-xl font-bold text-neutral-800">Reserveringen (komende)</h2>
                        <div className="flex items-center gap-2 text-sm text-neutral-600 bg-neutral-100 px-3 py-1.5 rounded-lg">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                            {bookings.filter(b => b.status !== 'cancelled').length} actief
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                            <tr className="border-b-2 border-neutral-200">
                                <th className="text-left py-3 px-2 font-semibold text-neutral-700">Start</th>
                                <th className="text-left py-3 px-2 font-semibold text-neutral-700">Einde</th>
                                <th className="text-left py-3 px-2 font-semibold text-neutral-700">Naam</th>
                                <th className="text-left py-3 px-2 font-semibold text-neutral-700">Personen</th>
                                <th className="text-left py-3 px-2 font-semibold text-neutral-700">Tafels</th>
                                <th className="text-left py-3 px-2 font-semibold text-neutral-700">Status</th>
                                <th className="text-left py-3 px-2 font-semibold text-neutral-700">Acties</th>
                            </tr>
                            </thead>
                            <tbody>
                            {bookings.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center">
                                        <div className="flex flex-col items-center gap-3 text-neutral-500">
                                            <svg className="w-16 h-16 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <p className="text-lg">Nog geen reserveringen</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                            {bookings.map((b) => (
                                <tr
                                    key={b.id}
                                    className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-colors"
                                >
                                    <td className="py-3 px-2 text-neutral-700">{b.start_display}</td>
                                    <td className="py-3 px-2 text-neutral-700">{b.end_display}</td>
                                    <td className="py-3 px-2 font-medium text-neutral-900">{b.customer_name}</td>
                                    <td className="py-3 px-2">{b.party_size}</td>
                                    <td className="py-3 px-2 text-neutral-600">{b.table_labels ?? "-"}</td>
                                    <td className="py-3 px-2">
                                            <span
                                                className={
                                                    b.status === "cancelled"
                                                        ? "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-red-100 text-red-700 border border-red-200"
                                                        : "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-100 text-emerald-700 border border-emerald-200"
                                                }
                                            >
                                                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${b.status === "cancelled" ? "bg-red-500" : "bg-emerald-500"}`} />
                                                {b.status}
                                            </span>
                                    </td>
                                    <td className="py-3 px-2">
                                        <div className="flex gap-2">
                                            <button
                                                className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium transition-all shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                                                onClick={() => setEditing(b)}
                                            >
                                                Wijzig
                                            </button>
                                            <button
                                                className="px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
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
                    <div className="mt-4 rounded-2xl border-2 border-red-200 bg-red-50 text-red-800 p-4 shadow-md flex items-start gap-3">
                        <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p>{error}</p>
                    </div>
                )}
            </div>

            {/* Edit modal */}
            {editing && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <form
                        onSubmit={saveEdit}
                        className="bg-white border border-neutral-200 shadow-2xl rounded-3xl p-6 w-full max-w-md"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">Reservering wijzigen</h3>
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="w-8 h-8 rounded-lg hover:bg-neutral-100 flex items-center justify-center transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Datum & tijd</label>
                                <input
                                    name="start_at"
                                    type="datetime-local"
                                    defaultValue={new Date(editing.start_at).toISOString().slice(0, 16)}
                                    className="w-full bg-white border-2 border-neutral-200 rounded-xl px-3 py-3 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Personen</label>
                                <select
                                    name="party_size"
                                    defaultValue={editing.party_size}
                                    className="w-full bg-white border-2 border-neutral-200 rounded-xl px-3 py-3 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all"
                                    required
                                >
                                    {Array.from({ length: 12 }).map((_, i) => (
                                        <option key={i + 1} value={i + 1}>
                                            {i + 1}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 justify-end mt-6">
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="px-5 py-2.5 rounded-xl bg-neutral-200 hover:bg-neutral-300 font-medium transition-all transform hover:-translate-y-0.5"
                            >
                                Annuleren
                            </button>
                            <button className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-semibold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5">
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