"use client";

import { useState } from "react";
import { Couple, Member } from "@/db/schema";
import { Search, ChevronLeft, ChevronRight, Eye, Edit2, Trash2, Download, Heart } from "lucide-react";
import CoupleModal from "./CoupleModal";

const ITEMS_PER_PAGE = 10;

const appreciationLabels: Record<string, { label: string; color: string }> = {
  in_progress: { label: "En cours", color: "bg-blue-100 text-blue-700" },
  separated: { label: "Séparé", color: "bg-red-100 text-red-700" },
  successful: { label: "Abouti", color: "bg-green-100 text-green-700" },
};

type Props = {
  couples: Couple[];
  members: Member[];
};

export default function CoupleTable({ couples, members }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [appreciationFilter, setAppreciationFilter] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedCouple, setSelectedCouple] = useState<Couple | null>(null);

  const getMemberName = (memberId: string | null) => {
    if (!memberId) return null;
    const member = members.find((m) => m.id === memberId);
    return member ? `${member.firstName} ${member.lastName}` : null;
  };

  // Filter couples
  const filteredCouples = couples.filter((couple) => {
    const member1Name = getMemberName(couple.member1Id) || couple.member1Name || "";
    const member2Name = getMemberName(couple.member2Id) || couple.member2Name || "";
    const matchesSearch =
      `${member1Name} ${member2Name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      couple.member1Phone?.includes(searchTerm) ||
      couple.member2Phone?.includes(searchTerm);
    const matchesAppreciation = !appreciationFilter || couple.appreciation === appreciationFilter;
    return matchesSearch && matchesAppreciation;
  });

  // Pagination
  const totalPages = Math.ceil(filteredCouples.length / ITEMS_PER_PAGE);
  const paginatedCouples = filteredCouples.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce couple ?")) {
      try {
        await fetch(`/api/couples/${id}`, { method: "DELETE" });
        window.location.reload();
      } catch (error) {
        console.error("Error deleting couple:", error);
      }
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const openViewModal = (couple: Couple) => {
    setSelectedCouple(couple);
    setViewModalOpen(true);
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Filters */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Rechercher par nom ou téléphone..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={appreciationFilter}
              onChange={(e) => {
                setAppreciationFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2.5 bg-slate-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 cursor-pointer"
            >
              <option value="">Toutes les appréciations</option>
              <option value="in_progress">En cours</option>
              <option value="separated">Séparé</option>
              <option value="successful">Abouti</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Couple
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Date de visite
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Date de rencontre
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Rencontre Imam
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Appréciation
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedCouples.length > 0 ? (
                paginatedCouples.map((couple) => {
                  const appreciation = appreciationLabels[couple.appreciation || "in_progress"];
                  const member1Display = getMemberName(couple.member1Id) || couple.member1Name;
                  const member2Display = getMemberName(couple.member2Id) || couple.member2Name;

                  return (
                    <tr key={couple.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#D4AF37]/10 flex items-center justify-center">
                            <Heart className="text-[#D4AF37]" size={18} />
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">{member1Display || "-"}</p>
                            <p className="text-sm text-slate-500">& {member2Display || "-"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-slate-700">{formatDate(couple.visitDate as string | null)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-slate-700">{formatDate(couple.meetingDate as string | null)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-slate-700">{formatDate(couple.imamMeetingDate as string | null)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${appreciation.color}`}>
                          {appreciation.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openViewModal(couple)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Voir détails"
                          >
                            <Eye className="text-slate-500" size={18} />
                          </button>
                          <CoupleModal couple={couple} members={members} trigger={
                            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Modifier">
                              <Edit2 className="text-slate-500" size={18} />
                            </button>
                          } />
                          <button
                            onClick={() => handleDelete(couple.id)}
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 className="text-red-500" size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center text-slate-400">
                      <Heart className="w-16 h-16 mb-4 opacity-30" />
                      <p className="font-medium">Aucun couple trouvé</p>
                      <p className="text-sm mt-1">Ajoutez votre premier couple ou modifiez vos filtres</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Affichage {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredCouples.length)} sur {filteredCouples.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="text-slate-600" size={20} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === page
                      ? "bg-[#D4AF37] text-white"
                      : "hover:bg-slate-100 text-slate-600"
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="text-slate-600" size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Modal */}
      {viewModalOpen && selectedCouple && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setViewModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">
                Détails du couple
              </h2>
              <button onClick={() => setViewModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                ✕
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6 p-4 bg-[#D4AF37]/10 rounded-xl">
                <div className="w-16 h-16 rounded-full bg-[#D4AF37]/20 flex items-center justify-center">
                  <Heart className="text-[#D4AF37]" size={28} />
                </div>
                <div>
                  <p className="font-semibold text-slate-800 text-lg">
                    {getMemberName(selectedCouple.member1Id) || selectedCouple.member1Name || "-"}
                  </p>
                  <p className="text-slate-600">&</p>
                  <p className="font-semibold text-slate-800 text-lg">
                    {getMemberName(selectedCouple.member2Id) || selectedCouple.member2Name || "-"}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Téléphone 1</label>
                  <p className="font-medium text-slate-800">{selectedCouple.member1Phone || "-"}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Téléphone 2</label>
                  <p className="font-medium text-slate-800">{selectedCouple.member2Phone || "-"}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Date de visite</label>
                  <p className="font-medium text-slate-800">{formatDate(selectedCouple.visitDate as string | null)}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Date de rencontre</label>
                  <p className="font-medium text-slate-800">{formatDate(selectedCouple.meetingDate as string | null)}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Rencontre avec l'imam</label>
                  <p className="font-medium text-slate-800">{formatDate(selectedCouple.imamMeetingDate as string | null)}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Appréciation</label>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium mt-1 ${appreciationLabels[selectedCouple.appreciation || "in_progress"].color}`}>
                    {appreciationLabels[selectedCouple.appreciation || "in_progress"].label}
                  </span>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Observations</label>
                  <p className="font-medium text-slate-800">{selectedCouple.observations || "-"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
