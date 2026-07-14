"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, LockKeyhole, Loader2, ShieldCheck } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Connexion impossible");
        return;
      }

      window.location.href = "/";
    } catch {
      setError("Impossible de joindre le serveur. Réessayez.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#1E3A5F] via-[#2d5a8a] to-[#1E3A5F] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <BrandLogo mode="dark" />
          </div>
          <h1 className="font-['Playfair_Display'] text-3xl font-bold text-white">Espace administrateur</h1>
          <p className="text-white/70 mt-2">Agence Riyad Mariage — Côte d’Ivoire</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-[#1E3A5F]/10 flex items-center justify-center">
              <ShieldCheck className="text-[#1E3A5F]" size={24} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">Connexion sécurisée</h2>
              <p className="text-sm text-slate-500">Réservée à l’équipe de l’agence</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700 mb-2">
                Mot de passe administrateur
              </label>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                  placeholder="Saisissez votre mot de passe"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-[#D4AF37] text-[#1E3A5F] rounded-xl font-semibold hover:bg-[#e5c158] transition-colors disabled:opacity-60"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <ArrowRight size={20} />}
              {isLoading ? "Connexion..." : "Accéder au tableau de bord"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            <Link href="/public/accueil" className="text-sm text-[#1E3A5F] hover:text-[#D4AF37] transition-colors">
              Retour à la plateforme publique
            </Link>
          </div>
        </div>

        <p className="text-center text-white/50 text-xs mt-6">
          Les données des membres sont confidentielles et protégées.
        </p>
      </div>
    </main>
  );
}
