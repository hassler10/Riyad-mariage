"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";

export default function RefreshButton() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = () => {
    setIsRefreshing(true);
    window.location.reload();
  };

  return (
    <button
      type="button"
      onClick={refresh}
      disabled={isRefreshing}
      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-[#D4AF37] hover:text-[#1E3A5F] disabled:cursor-wait disabled:opacity-60"
    >
      <RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
      Actualiser
    </button>
  );
}
