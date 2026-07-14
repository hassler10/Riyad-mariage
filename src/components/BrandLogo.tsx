"use client";

import { useEffect, useState } from "react";

const DEFAULT_NAME = "Agence Riyad Mariage";

type Props = {
  mode?: "light" | "dark";
  compact?: boolean;
  className?: string;
};

type Branding = {
  agencyName: string;
  logo: string | null;
};

export default function BrandLogo({ mode = "dark", compact = false, className = "" }: Props) {
  const [branding, setBranding] = useState<Branding>({ agencyName: DEFAULT_NAME, logo: null });

  useEffect(() => {
    let isMounted = true;
    fetch("/api/public/branding", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Branding | null) => {
        if (isMounted && data) setBranding(data);
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  const isDark = mode === "dark";
  const [firstName, ...rest] = branding.agencyName.split(" ");
  const lastName = rest.join(" ") || "Mariage";

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`${compact ? "h-10 w-10" : "h-12 w-12"} overflow-hidden rounded-2xl ${branding.logo ? "bg-white" : "bg-[#D4AF37]"} flex items-center justify-center shadow-sm`}>
        {branding.logo ? (
          <img src={branding.logo} alt={branding.agencyName} className="h-full w-full object-contain p-1" />
        ) : (
          <span className="font-['Playfair_Display'] text-xl font-bold text-[#1E3A5F]">R</span>
        )}
      </div>
      {!compact && (
        <div className="min-w-0">
          <p className={`truncate font-['Playfair_Display'] text-lg font-semibold ${isDark ? "text-white" : "text-[#1E3A5F]"}`}>
            {firstName} {lastName}
          </p>
          <p className={`text-xs ${isDark ? "text-white/60" : "text-slate-500"}`}>Agence matrimoniale</p>
        </div>
      )}
    </div>
  );
}
