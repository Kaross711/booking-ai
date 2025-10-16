// src/pages/index.tsx
import Link from "next/link";

export default function Home() {
    return (
        <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-50 text-neutral-900 flex items-center justify-center p-6 relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-200/30 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-300/20 rounded-full blur-3xl" style={{ animation: 'pulse 4s ease-in-out infinite' }} />
            </div>

            {/* Floating food emojis */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Pizza */}
                <div className="absolute top-20 left-[10%] text-6xl opacity-30" style={{ animation: 'float 8s ease-in-out infinite' }}>
                    🍕
                </div>
                {/* Wine */}
                <div className="absolute top-40 right-[15%] text-5xl opacity-25" style={{ animation: 'float 10s ease-in-out infinite', animationDelay: '2s' }}>
                    🍷
                </div>
                {/* Fork and Knife */}
                <div className="absolute bottom-32 left-[20%] text-5xl opacity-30" style={{ animation: 'float 9s ease-in-out infinite', animationDelay: '4s' }}>
                    🍽️
                </div>
                {/* Pasta */}
                <div className="absolute top-[60%] right-[25%] text-6xl opacity-25" style={{ animation: 'float 11s ease-in-out infinite', animationDelay: '1s' }}>
                    🍝
                </div>
                {/* Chef hat */}
                <div className="absolute bottom-20 right-[10%] text-5xl opacity-30" style={{ animation: 'float 10s ease-in-out infinite', animationDelay: '3s' }}>
                    👨‍🍳
                </div>
                {/* Salad */}
                <div className="absolute top-[30%] left-[5%] text-5xl opacity-25" style={{ animation: 'float 9s ease-in-out infinite', animationDelay: '5s' }}>
                    🥗
                </div>
                {/* Champagne */}
                <div className="absolute bottom-40 left-[30%] text-4xl opacity-25" style={{ animation: 'float 8s ease-in-out infinite', animationDelay: '6s' }}>
                    🥂
                </div>
                {/* Steak */}
                <div className="absolute top-[45%] right-[8%] text-5xl opacity-30" style={{ animation: 'float 10s ease-in-out infinite', animationDelay: '2.5s' }}>
                    🥩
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

            <div className="relative z-10 w-full max-w-lg">
                {/* Card */}
                <div className="bg-white/80 backdrop-blur-sm border border-neutral-200 shadow-xl rounded-3xl p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-block mb-4">
                            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl shadow-lg flex items-center justify-center">
                                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                        </div>
                        <h1 className="text-4xl font-bold tracking-tight mb-3 bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
                            Reserveringssysteem
                        </h1>
                        <p className="text-neutral-600 text-lg">
                            Maak als gast een reservering of log in als restaurant om boekingen te beheren.
                        </p>
                    </div>

                    {/* Action buttons */}
                    <div className="grid gap-4 mb-6">
                        <Link
                            href="/reserveer"
                            className="group block text-center bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-2xl px-6 py-4 font-semibold transition-all duration-300 shadow-md hover:shadow-xl transform hover:-translate-y-1"
                        >
                            <span className="flex items-center justify-center gap-2">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Reservering maken
                            </span>
                        </Link>

                        <Link
                            href="/login"
                            className="group block text-center bg-white hover:bg-neutral-50 border-2 border-neutral-200 hover:border-neutral-300 rounded-2xl px-6 py-4 font-semibold transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-1"
                        >
                            <span className="flex items-center justify-center gap-2 text-neutral-700">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                Inloggen als restaurant
                            </span>
                        </Link>
                    </div>

                    {/* Info card */}
                    <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200/50 p-5">
                        <div className="flex gap-3">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                            <div>
                                <h3 className="font-semibold text-emerald-900 mb-1">Slimme tafelindeling</h3>
                                <p className="text-sm text-emerald-800/90 leading-relaxed">
                                    Geen exacte tafel nodig — we kiezen automatisch de best passende optie (bijv. 3 op een 4-persoons tafel).
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Floating badges */}
                <div className="mt-6 flex justify-center gap-3">
                    <div className="bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-medium text-neutral-700 shadow-md border border-neutral-200">
                        <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse" />
                        Real-time beschikbaarheid
                    </div>
                    <div className="bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-medium text-neutral-700 shadow-md border border-neutral-200">
                        ⚡ Instant bevestiging
                    </div>
                </div>
            </div>
        </main>
    );
}