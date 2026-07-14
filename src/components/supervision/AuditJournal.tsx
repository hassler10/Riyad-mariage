"use client";

import { useMemo, useState } from "react";
import { Download, Filter, ShieldAlert, Trash2 } from "lucide-react";
import * as XLSX from "xlsx";

export type AuditLogItem = {
  id: string;
  action: string;
  severity: "info" | "warning" | "critical";
  actorType: string;
  targetType: string | null;
  targetId: string | null;
  route: string | null;
  message: string;
  createdAt: string;
};

type Props = {
  logs: AuditLogItem[];
};

const severityLabels = {
  info: { label: "Information", className: "bg-slate-100 text-slate-700" },
  warning: { label: "Avertissement", className: "bg-amber-100 text-amber-800" },
  critical: { label: "Critique", className: "bg-red-100 text-red-700" },
} as const;

const actorLabels: Record<string, string> = {
  admin: "Administrateur",
  public: "Public",
  system: "Système",
};

function safeSpreadsheetValue(value: string) {
  return /^[-=+@\t\r]/.test(value) ? `'${value}` : value;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function AuditJournal({ logs }: Props) {
  const [actionFilter, setActionFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");

  const actionOptions = useMemo(() => Array.from(new Set(logs.map((log) => log.action))).sort(), [logs]);
  const filteredLogs = useMemo(
    () => logs.filter((log) => (actionFilter === "all" || log.action === actionFilter) && (severityFilter === "all" || log.severity === severityFilter)),
    [actionFilter, severityFilter, logs],
  );

  const exportJournal = () => {
    const data = filteredLogs.map((log) => ({
      "Date": safeSpreadsheetValue(formatDate(log.createdAt)),
      "Type d’action": safeSpreadsheetValue(log.action),
      "Gravité": safeSpreadsheetValue(severityLabels[log.severity].label),
      "Acteur": safeSpreadsheetValue(actorLabels[log.actorType] || log.actorType),
      "Cible": safeSpreadsheetValue(log.targetType || ""),
      "Identifiant cible": safeSpreadsheetValue(log.targetId || ""),
      "Route": safeSpreadsheetValue(log.route || ""),
      "Message": safeSpreadsheetValue(log.message),
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    worksheet["!cols"] = [
      { wch: 24 }, { wch: 26 }, { wch: 16 }, { wch: 18 },
      { wch: 16 }, { wch: 38 }, { wch: 30 }, { wch: 60 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Journal audit");
    XLSX.writeFile(workbook, `Journal_Riyad_Mariage_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <section id="journal" className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="text-[#1E3A5F]" size={21} />
            <h3 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">Journal des activités</h3>
          </div>
          <p className="mt-1 text-sm text-slate-500">Les 200 derniers événements utiles à la supervision et à la sécurité.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
            <Filter size={15} />
            <span className="sr-only">Filtrer par action</span>
            <select value={actionFilter} onChange={(event) => setActionFilter(event.target.value)} className="max-w-[180px] bg-transparent text-sm outline-none">
              <option value="all">Toutes les actions</option>
              {actionOptions.map((action) => <option key={action} value={action}>{action}</option>)}
            </select>
          </label>
          <select value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 outline-none">
            <option value="all">Toutes les gravités</option>
            <option value="info">Information</option>
            <option value="warning">Avertissement</option>
            <option value="critical">Critique</option>
          </select>
          <button type="button" onClick={exportJournal} disabled={filteredLogs.length === 0} className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A5F] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#2d5a8a] disabled:cursor-not-allowed disabled:opacity-50">
            <Download size={16} /> Exporter Excel
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-6 py-3 text-xs text-slate-500">
        <span>{filteredLogs.length} événement{filteredLogs.length > 1 ? "s" : ""} affiché{filteredLogs.length > 1 ? "s" : ""}</span>
        <span>Filtres appliqués en temps réel</span>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-slate-500">Aucun événement ne correspond à ces filtres.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px]">
            <thead>
              <tr className="bg-white text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-6 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Gravité</th>
                <th className="px-4 py-3 font-semibold">Acteur</th>
                <th className="px-4 py-3 font-semibold">Message</th>
                <th className="px-6 py-3 text-right font-semibold">Cible</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => {
                const severity = severityLabels[log.severity];
                return (
                  <tr key={log.id} className={`transition-colors hover:bg-slate-50 ${log.severity === "critical" ? "bg-red-50/40" : ""}`}>
                    <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500">{formatDate(log.createdAt)}</td>
                    <td className="px-4 py-4"><span className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-700">{log.action}</span></td>
                    <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${severity.className}`}>{severity.label}</span></td>
                    <td className="px-4 py-4 text-sm text-slate-600">{actorLabels[log.actorType] || log.actorType}</td>
                    <td className="max-w-[360px] px-4 py-4 text-sm text-slate-700">{log.message}</td>
                    <td className="px-6 py-4 text-right text-xs text-slate-500">{log.targetType || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-slate-100 px-6 py-4 text-xs text-slate-500">
        <Trash2 size={14} className="text-slate-400" />
        Le journal ne contient pas de mot de passe, token, photo ou adresse IP.
      </div>
    </section>
  );
}
