"use client";

import { useState, useEffect } from "react";
import { Setting, Member, Couple, Meeting } from "@/db/schema";
import { Upload, Download, Image, FileSpreadsheet, Users, Heart, Calendar, X, Check, Loader2 } from "lucide-react";
import * as XLSX from "xlsx";

type Props = {
  settings: Setting | null;
  stats: {
    totalMembers: number;
    totalCouples: number;
    totalMeetings: number;
  };
  members: Member[];
  couples: Couple[];
  meetings: Meeting[];
};

const statusLabels: Record<string, string> = {
  single: "Célibataire",
  couple: "En couple",
  married: "Marié(e)",
  divorced: "Divorcé(e)",
  widowed: "Veuf/Veuve",
};

const receptionLabels: Record<string, string> = {
  received: "Reçu",
  not_received: "Non reçu",
  pending: "En attente",
};

const appreciationLabels: Record<string, string> = {
  in_progress: "En cours",
  separated: "Séparé",
  successful: "Abouti",
};

function safeSpreadsheetValue(value: unknown) {
  if (typeof value !== "string") return value;
  return /^[-=+@\t\r]/.test(value) ? `'${value}` : value;
}

export default function SettingsForm({ settings, stats, members, couples, meetings }: Props) {
  const [logoPreview, setLogoPreview] = useState(settings?.logo || "");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle");
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("La taille du fichier ne doit pas dépasser 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setLogoPreview(base64);
      setIsUploading(true);

      try {
        const response = await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ logo: base64 }),
        });

        if (response.ok) {
          setUploadStatus("success");
          setTimeout(() => setUploadStatus("idle"), 2000);
        } else {
          setUploadStatus("error");
        }
      } catch {
        setUploadStatus("error");
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const exportToExcel = (data: any[], filename: string, columns: { key: string; header: string }[]) => {
    const worksheet = XLSX.utils.json_to_sheet(
      data.map((row) => {
        const newRow: Record<string, any> = {};
        columns.forEach(({ key, header }) => {
          let value = row[key];
          // Apply labels for enum values
          if (key === "status" && statusLabels[value]) {
            value = statusLabels[value];
          } else if (key === "receptionStatus" && receptionLabels[value]) {
            value = receptionLabels[value];
          } else if (key === "appreciation" && appreciationLabels[value]) {
            value = appreciationLabels[value];
          } else if (key === "createdAt" || key === "updatedAt") {
            value = value ? new Date(value).toLocaleDateString("fr-FR") : "";
          } else if (key === "visitDate" || key === "meetingDate" || key === "imamMeetingDate") {
            value = value ? new Date(value).toLocaleDateString("fr-FR") : "";
          }
          newRow[header] = safeSpreadsheetValue(value ?? "");
        });
        return newRow;
      })
    );

    // Set column widths
    worksheet["!cols"] = columns.map(() => ({ wch: 20 }));
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, filename);
    XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  const handleExportMembers = () => {
    setIsExporting("members");
    setTimeout(() => {
      exportToExcel(members, "Membres_Riyad_Mariage", [
        { key: "firstName", header: "Prénom" },
        { key: "lastName", header: "Nom" },
        { key: "residence", header: "Résidence" },
        { key: "phone", header: "Téléphone" },
        { key: "profession", header: "Profession" },
        { key: "status", header: "Statut matrimonial" },
        { key: "receptionStatus", header: "Statut réception" },
        { key: "observations", header: "Observations" },
        { key: "createdAt", header: "Date d'inscription" },
      ]);
      setIsExporting(null);
    }, 300);
  };

  const handleExportCouples = () => {
    setIsExporting("couples");
    setTimeout(() => {
      exportToExcel(couples, "Couples_Riyad_Mariage", [
        { key: "member1Name", header: "Membre 1" },
        { key: "member1Phone", header: "Téléphone 1" },
        { key: "member2Name", header: "Membre 2" },
        { key: "member2Phone", header: "Téléphone 2" },
        { key: "visitDate", header: "Date de visite" },
        { key: "meetingDate", header: "Date de rencontre" },
        { key: "imamMeetingDate", header: "Rencontre Imam" },
        { key: "appreciation", header: "Appréciation" },
        { key: "observations", header: "Observations" },
      ]);
      setIsExporting(null);
    }, 300);
  };

  const handleExportMeetings = () => {
    setIsExporting("meetings");
    setTimeout(() => {
      exportToExcel(meetings, "Rencontres_Riyad_Mariage", [
        { key: "person1Name", header: "Personne 1" },
        { key: "person1Phone", header: "Téléphone 1" },
        { key: "person2Name", header: "Personne 2" },
        { key: "person2Phone", header: "Téléphone 2" },
        { key: "meetingDate", header: "Date de rencontre" },
        { key: "observations", header: "Observations" },
      ]);
      setIsExporting(null);
    }, 300);
  };

  const handleExportAll = () => {
    setIsExporting("all");
    setTimeout(() => {
      // Export all data to a single workbook with multiple sheets
      const workbook = XLSX.utils.book_new();

      // Members sheet
      const membersData = members.map((row) => ({
        "Prénom": safeSpreadsheetValue(row.firstName || ""),
        "Nom": safeSpreadsheetValue(row.lastName || ""),
        "Résidence": safeSpreadsheetValue(row.residence || ""),
        "Téléphone": safeSpreadsheetValue(row.phone || ""),
        "Profession": safeSpreadsheetValue(row.profession || ""),
        "Statut matrimonial": safeSpreadsheetValue(statusLabels[row.status || "single"] || ""),
        "Statut réception": safeSpreadsheetValue(receptionLabels[row.receptionStatus || "pending"] || ""),
        "Observations": safeSpreadsheetValue(row.observations || ""),
        "Date d'inscription": safeSpreadsheetValue(row.createdAt ? new Date(row.createdAt).toLocaleDateString("fr-FR") : ""),
      }));
      const membersSheet = XLSX.utils.json_to_sheet(membersData);
      membersSheet["!cols"] = Array(9).fill({ wch: 20 });
      XLSX.utils.book_append_sheet(workbook, membersSheet, "Membres");

      // Couples sheet
      const couplesData = couples.map((row) => ({
        "Membre 1": safeSpreadsheetValue(row.member1Name || ""),
        "Téléphone 1": safeSpreadsheetValue(row.member1Phone || ""),
        "Membre 2": safeSpreadsheetValue(row.member2Name || ""),
        "Téléphone 2": safeSpreadsheetValue(row.member2Phone || ""),
        "Date de visite": safeSpreadsheetValue(row.visitDate ? new Date(row.visitDate).toLocaleDateString("fr-FR") : ""),
        "Date de rencontre": safeSpreadsheetValue(row.meetingDate ? new Date(row.meetingDate).toLocaleDateString("fr-FR") : ""),
        "Rencontre Imam": safeSpreadsheetValue(row.imamMeetingDate ? new Date(row.imamMeetingDate).toLocaleDateString("fr-FR") : ""),
        "Appréciation": safeSpreadsheetValue(appreciationLabels[row.appreciation || "in_progress"] || ""),
        "Observations": safeSpreadsheetValue(row.observations || ""),
      }));
      const couplesSheet = XLSX.utils.json_to_sheet(couplesData);
      couplesSheet["!cols"] = Array(9).fill({ wch: 20 });
      XLSX.utils.book_append_sheet(workbook, couplesSheet, "Couples");

      // Meetings sheet
      const meetingsData = meetings.map((row) => ({
        "Personne 1": safeSpreadsheetValue(row.person1Name || ""),
        "Téléphone 1": safeSpreadsheetValue(row.person1Phone || ""),
        "Personne 2": safeSpreadsheetValue(row.person2Name || ""),
        "Téléphone 2": safeSpreadsheetValue(row.person2Phone || ""),
        "Date de rencontre": safeSpreadsheetValue(row.meetingDate ? new Date(row.meetingDate).toLocaleDateString("fr-FR") : ""),
        "Observations": safeSpreadsheetValue(row.observations || ""),
      }));
      const meetingsSheet = XLSX.utils.json_to_sheet(meetingsData);
      meetingsSheet["!cols"] = Array(6).fill({ wch: 20 });
      XLSX.utils.book_append_sheet(workbook, meetingsSheet, "Rencontres");

      XLSX.writeFile(workbook, `Export_Complet_Riyad_Mariage_${new Date().toISOString().split("T")[0]}.xlsx`);
      setIsExporting(null);
    }, 300);
  };

  return (
    <div className="space-y-8">
      {/* Logo Section */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F] mb-6 flex items-center gap-2">
          <Image className="text-[#D4AF37]" size={24} />
          Logo de l'agence
        </h2>

        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="flex-shrink-0">
            {logoPreview ? (
              <div className="relative w-32 h-32 rounded-xl overflow-hidden bg-slate-100 border-2 border-slate-200">
                <img src={logoPreview} alt="Logo" className="w-full h-full object-contain" />
                <button
                  onClick={async () => {
                    setLogoPreview("");
                    await fetch("/api/settings", {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ logo: null }),
                    });
                  }}
                  className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div className="w-32 h-32 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center bg-slate-50">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-[#1E3A5F]/10 flex items-center justify-center mx-auto mb-2">
                    <span className="text-[#1E3A5F] font-bold text-2xl">R</span>
                  </div>
                  <p className="text-xs text-slate-400">Logo actuel</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex-1">
            <label className="flex flex-col items-center justify-center w-full max-w-md px-4 py-6 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-colors">
              <Upload className="w-8 h-8 text-slate-400 mb-2" />
              <span className="text-sm text-slate-600">Cliquez pour télécharger un nouveau logo</span>
              <span className="text-xs text-slate-400 mt-1">PNG, JPG, SVG (max 2MB)</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
            {isUploading && (
              <div className="flex items-center gap-2 mt-3 text-sm text-slate-500">
                <Loader2 className="animate-spin" size={16} />
                Téléchargement en cours...
              </div>
            )}
            {uploadStatus === "success" && (
              <div className="flex items-center gap-2 mt-3 text-sm text-emerald-600">
                <Check size={16} />
                Logo enregistré avec succès
              </div>
            )}
            {uploadStatus === "error" && (
              <div className="flex items-center gap-2 mt-3 text-sm text-red-600">
                <X size={16} />
                Erreur lors de l'enregistrement
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F] mb-6 flex items-center gap-2">
          <FileSpreadsheet className="text-[#D4AF37]" size={24} />
          Export des données en Excel
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <button
            onClick={handleExportMembers}
            disabled={isExporting !== null || stats.totalMembers === 0}
            className="flex items-center gap-3 p-4 rounded-xl border-2 border-slate-200 hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-12 h-12 rounded-lg bg-[#1E3A5F]/10 flex items-center justify-center">
              {isExporting === "members" ? (
                <Loader2 className="animate-spin text-[#1E3A5F]" size={24} />
              ) : (
                <Users className="text-[#1E3A5F]" size={24} />
              )}
            </div>
            <div className="text-left">
              <p className="font-medium text-slate-800">Membres</p>
              <p className="text-sm text-slate-500">{stats.totalMembers} enregistrement{stats.totalMembers > 1 ? "s" : ""}</p>
            </div>
          </button>

          <button
            onClick={handleExportCouples}
            disabled={isExporting !== null || stats.totalCouples === 0}
            className="flex items-center gap-3 p-4 rounded-xl border-2 border-slate-200 hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-12 h-12 rounded-lg bg-[#D4AF37]/10 flex items-center justify-center">
              {isExporting === "couples" ? (
                <Loader2 className="animate-spin text-[#D4AF37]" size={24} />
              ) : (
                <Heart className="text-[#D4AF37]" size={24} />
              )}
            </div>
            <div className="text-left">
              <p className="font-medium text-slate-800">Couples</p>
              <p className="text-sm text-slate-500">{stats.totalCouples} enregistrement{stats.totalCouples > 1 ? "s" : ""}</p>
            </div>
          </button>

          <button
            onClick={handleExportMeetings}
            disabled={isExporting !== null || stats.totalMeetings === 0}
            className="flex items-center gap-3 p-4 rounded-xl border-2 border-slate-200 hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-12 h-12 rounded-lg bg-[#8B5A2B]/10 flex items-center justify-center">
              {isExporting === "meetings" ? (
                <Loader2 className="animate-spin text-[#8B5A2B]" size={24} />
              ) : (
                <Calendar className="text-[#8B5A2B]" size={24} />
              )}
            </div>
            <div className="text-left">
              <p className="font-medium text-slate-800">Rencontres</p>
              <p className="text-sm text-slate-500">{stats.totalMeetings} enregistrement{stats.totalMeetings > 1 ? "s" : ""}</p>
            </div>
          </button>

          <button
            onClick={handleExportAll}
            disabled={isExporting !== null || (stats.totalMembers === 0 && stats.totalCouples === 0 && stats.totalMeetings === 0)}
            className="flex items-center gap-3 p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50 hover:bg-emerald-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-12 h-12 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
              {isExporting === "all" ? (
                <Loader2 className="animate-spin" size={24} />
              ) : (
                <Download size={24} />
              )}
            </div>
            <div className="text-left">
              <p className="font-medium text-emerald-700">Export complet</p>
              <p className="text-sm text-emerald-600">Tous les données</p>
            </div>
          </button>
        </div>

        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-sm text-slate-600">
            <strong>Note:</strong> Les fichiers Excel seront téléchargés avec les données格式化ées en français, 
            incluant les dates au format JJ/MM/AAAA et les statuts avec leurs libellés complets.
          </p>
        </div>
      </div>

      {/* Info Section */}
      <div className="bg-gradient-to-r from-[#1E3A5F] to-[#2d5a8a] rounded-xl p-6 text-white">
        <h2 className="font-['Playfair_Display'] text-xl font-semibold mb-4">
          À propos de la plateforme
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-white/80">
          <div>
            <p className="font-medium text-white mb-1">Version</p>
            <p>1.0.0</p>
          </div>
          <div>
            <p className="font-medium text-white mb-1">Développée pour</p>
            <p>Agence Riyad Mariage</p>
          </div>
          <div>
            <p className="font-medium text-white mb-1">Dernière mise à jour</p>
            <p>{new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
