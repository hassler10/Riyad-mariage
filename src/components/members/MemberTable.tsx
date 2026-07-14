"use client";

import { useState } from "react";
import { Member } from "@/db/schema";
import { Search, ChevronLeft, ChevronRight, Eye, Edit2, Trash2, Download, Filter } from "lucide-react";
import MemberModal from "./MemberModal";

const ITEMS_PER_PAGE = 10;

const statusLabels: Record<string, { label: string; color: string }> = {
  single: { label: "Célibataire", color: "bg-blue-100 text-blue-700" },
  couple: { label: "En couple", color: "bg-purple-100 text-purple-700" },
  married: { label: "Marié(e)", color: "bg-green-100 text-green-700" },
  divorced: { label: "Divorcé(e)", color: "bg-orange-100 text-orange-700" },
  widowed: { label: "Veuf/Veuve", color: "bg-gray-100 text-gray-700" },
};

const receptionLabels: Record<string, { label: string; color: string }> = {
  received: { label: "Reçu", color: "bg-green-100 text-green-700" },
  not_received: { label: "Non reçu", color: "bg-red-100 text-red-700" },
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-700" },
};

type Props = {
  members: Member[];
};

export default function MemberTable({ members }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  // Filter members
  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      `${member.firstName} ${member.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.phone?.includes(searchTerm);
    const matchesStatus = !statusFilter || member.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredMembers.length / ITEMS_PER_PAGE);
  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce membre ?")) {
      try {
        await fetch(`/api/members/${id}`, { method: "DELETE" });
        window.location.reload();
      } catch (error) {
        console.error("Error deleting member:", error);
      }
    }
  };

  const openViewModal = (member: Member) => {
    setSelectedMember(member);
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
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2.5 bg-slate-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 cursor-pointer"
            >
              <option value="">Tous les statuts</option>
              <option value="single">Célibataire</option>
              <option value="couple">En couple</option>
              <option value="married">Marié(e)</option>
              <option value="divorced">Divorcé(e)</option>
              <option value="widowed">Veuf/Veuve</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors">
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Membre
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Réception
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Observations
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedMembers.length > 0 ? (
                paginatedMembers.map((member) => {
                  const status = statusLabels[member.status || "single"];
                  const reception = receptionLabels[member.receptionStatus || "pending"];
                  return (
                    <tr key={member.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#1E3A5F]/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                            {member.idPhoto ? (
                              <img src={member.idPhoto} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-[#1E3A5F] font-semibold">
                                {member.firstName?.[0]}{member.lastName?.[0]}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">
                              {member.firstName} {member.lastName}
                            </p>
                            <p className="text-sm text-slate-600 truncate">{member.profession || "Profession non renseignée"}</p>
                            <p className="text-xs text-slate-500 truncate">{member.residence || "Lieu non renseigné"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-slate-700">{member.phone || "-"}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${reception.color}`}>
                          {reception.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-slate-600 text-sm max-w-[200px] truncate">
                          {member.observations || "-"}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openViewModal(member)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Voir détails"
                          >
                            <Eye className="text-slate-500" size={18} />
                          </button>
                          <MemberModal member={member} members={members} trigger={
                            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Modifier">
                              <Edit2 className="text-slate-500" size={18} />
                            </button>
                          } />
                          <button
                            onClick={() => handleDelete(member.id)}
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
                      <svg className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <p className="font-medium">Aucun membre trouvé</p>
                      <p className="text-sm mt-1">Ajoutez votre premier membre ou modifiez vos filtres</p>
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
              Affichage {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredMembers.length)} sur {filteredMembers.length}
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
      {viewModalOpen && selectedMember && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setViewModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">
                Détails du membre
              </h2>
              <button onClick={() => setViewModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                ✕
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-start gap-6 mb-6">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-32 h-32 rounded-xl bg-slate-100 overflow-hidden">
                    {selectedMember.idPhoto ? (
                      <img src={selectedMember.idPhoto} alt="Photo d'identité" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <span className="text-4xl font-semibold">{selectedMember.firstName?.[0]}{selectedMember.lastName?.[0]}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">Photo d'identité</p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-32 h-40 rounded-xl bg-slate-100 overflow-hidden">
                    {selectedMember.fullPhoto ? (
                      <img src={selectedMember.fullPhoto} alt="Photo corps entier" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <span className="text-sm">Pas de photo</span>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">Photo corps entier</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Nom complet</label>
                  <p className="font-medium text-slate-800">{selectedMember.firstName} {selectedMember.lastName}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Téléphone</label>
                  <p className="font-medium text-slate-800">{selectedMember.phone || "-"}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Résidence</label>
                  <p className="font-medium text-slate-800">{selectedMember.residence || "-"}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Profession</label>
                  <p className="font-medium text-slate-800">{selectedMember.profession || "-"}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Statut matrimonial</label>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium mt-1 ${statusLabels[selectedMember.status || "single"].color}`}>
                    {statusLabels[selectedMember.status || "single"].label}
                  </span>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Statut réception</label>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium mt-1 ${receptionLabels[selectedMember.receptionStatus || "pending"].color}`}>
                    {receptionLabels[selectedMember.receptionStatus || "pending"].label}
                  </span>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Observations</label>
                  <p className="font-medium text-slate-800">{selectedMember.observations || "-"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
