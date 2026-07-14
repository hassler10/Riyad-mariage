"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  Users, 
  Heart, 
  Calendar, 
  Settings,
  Activity,
  Menu,
  X,
  Globe,
  LockKeyhole
} from "lucide-react";
import { useState } from "react";
import BrandLogo from "@/components/BrandLogo";

const navItems = [
  { href: "/", label: "Tableau de bord", icon: Home },
  { href: "/members", label: "Membres", icon: Users },
  { href: "/couples", label: "Couples", icon: Heart },
  { href: "/meetings", label: "Rencontres", icon: Calendar },
  { href: "/admin/supervision", label: "Supervision", icon: Activity },
  { href: "/settings", label: "Paramètres", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-50 rounded-xl bg-[#1E3A5F] p-2 text-white shadow-lg transition-colors hover:bg-[#2d5a8a] lg:hidden"
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-0 h-full w-64 bg-[#1E3A5F] text-white z-40
        transform transition-transform duration-300 ease-out
        lg:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <BrandLogo mode="dark" />
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg
                  transition-all duration-200 ease-out
                  ${isActive 
                    ? 'bg-[#D4AF37]/20 border-l-4 border-[#D4AF37] text-[#D4AF37]' 
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }
                `}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 space-y-2">
          <a
            href="/public"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2 bg-[#D4AF37]/20 text-[#D4AF37] rounded-lg font-medium hover:bg-[#D4AF37]/30 transition-colors text-sm"
          >
            <Globe size={16} />
            Plateforme publique
          </a>
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-white/45">
            <LockKeyhole size={12} />
            Données confidentielles
          </div>
          <p className="text-xs text-white/50 text-center">
            © 2026 Agence Riyad Mariage
          </p>
        </div>
      </aside>
    </>
  );
}
