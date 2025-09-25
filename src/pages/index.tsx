// src/pages/index.tsx
import Link from "next/link";

export default function Home() {
  return (
      <main className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-center space-y-6">
          <h1 className="text-2xl font-bold">Welkom bij het reserveringssysteem</h1>
          <p className="text-neutral-400">Kies hieronder of je een klant bent of een restaurant.</p>

          <div className="grid gap-3">
            <Link href="/reserveer" className="block bg-emerald-500 hover:bg-emerald-600 rounded-xl px-4 py-3 font-medium">
              Reservering maken
            </Link>
            <Link href="/login" className="block bg-neutral-800 hover:bg-neutral-700 rounded-xl px-4 py-3 font-medium border border-neutral-700">
              Inloggen als restaurant
            </Link>
          </div>
        </div>
      </main>
  );
}
