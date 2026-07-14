"use client";

import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, LogOut, ShieldCheck } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/": "Tableau de bord",
  "/members": "Gestion des membres",
  "/couples": "Gestion des couples",
  "/meetings": "Historique des rencontres",
  "/admin/supervision": "Supervision administrateur",
  "/settings": "Paramètres de l’agence",
};

const pageDescriptions: Record<string, string> = {
  "/": "Pilotez l’activité de votre agence en un coup d’œil",
  "/members": "Centralisez les profils et les inscriptions reçues",
  "/couples": "Suivez les mises en relation et leur évolution",
  "/meetings": "Conservez un historique précis des rendez-vous",
  "/admin/supervision": "Surveillez l’activité et la sécurité de la plateforme",
  "/settings": "Personnalisez votre identité et vos exports",
};

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const title = pageTitles[pathname] || "Riyad Mariage";
  const description = pageDescriptions[pathname] || "Espace de gestion sécurisé";

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-5 py-4 backdrop-blur md:px-8">
      <div className="min-w-0 pl-12 lg:pl-0">
        <div className="flex items-center gap-2">
          <h1 className="truncate font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F] md:text-2xl">
            {title}
          </h1>
          <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 sm:inline-flex">
            <ShieldCheck size={12} /> Sécurisé
          </span>
        </div>
        <p className="truncate text-xs text-slate-500 md:text-sm">{description}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2 md:gap-3">
        <a
          href="/public/accueil"
          target="_blank"
          rel="noreferrer"
          className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-[#D4AF37] hover:text-[#1E3A5F] sm:inline-flex"
        >
          <ExternalLink size={16} />
          <span className="hidden md:inline">Voir le site</span>
        </a>

        <div className="flex items-center gap-2 border-l border-slate-200 pl-2 md:pl-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-800">Administrateur</p>
            <p className="text-xs text-emerald-600">Session active</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1E3A5F] text-sm font-semibold text-white md:h-10 md:w-10">
            AD
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Se déconnecter"
            className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
