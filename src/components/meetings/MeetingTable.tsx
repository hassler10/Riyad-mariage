"use client";

import { useState } from "react";
import { Meeting } from "@/db/schema";
import { Search, ChevronLeft, ChevronRight, Eye, Edit2, Trash2, Calendar } from "lucide-react";
import MeetingModal from "./MeetingModal";

const ITEMS_PER_PAGE = 10;

type Props = {
  meetings: Meeting[];
};

export default function MeetingTable({ meetings }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);

  // Filter meetings
  const filteredMeetings = meetings.filter((meeting) => {
    const matchesSearch =
      `${meeting.person1Name} ${meeting.person2Name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      meeting.person1Phone?.includes(searchTerm) ||
      meeting.person2Phone?.includes(searchTerm);
    return matchesSearch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredMeetings.length / ITEMS_PER_PAGE);
  const paginatedMeetings = filteredMeetings.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette rencontre ?")) {
      try {
        await fetch(`/api/meetings/${id}`, { method: "DELETE" });
        window.location.reload();
      } catch (error) {
        console.error("Error deleting meeting:", error);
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

  const openViewModal = (meeting: Meeting) => {
    setSelectedMeeting(meeting);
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
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Personne 1
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Personne 2
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Date de rencontre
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
              {paginatedMeetings.length > 0 ? (
                paginatedMeetings.map((meeting) => (
                  <tr key={meeting.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-slate-800">{meeting.person1Name}</p>
                        <p className="text-sm text-slate-500">{meeting.person1Phone || "-"}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-slate-800">{meeting.person2Name}</p>
                        <p className="text-sm text-slate-500">{meeting.person2Phone || "-"}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="text-slate-400" size={16} />
                        <span className="text-slate-700">{formatDate(meeting.meetingDate as string | null)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-slate-600 text-sm max-w-[200px] truncate">
                        {meeting.observations || "-"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openViewModal(meeting)}
                          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Voir détails"
                        >
                          <Eye className="text-slate-500" size={18} />
                        </button>
                        <MeetingModal meeting={meeting} trigger={
                          <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Modifier">
                            <Edit2 className="text-slate-500" size={18} />
                          </button>
                        } />
                        <button
                          onClick={() => handleDelete(meeting.id)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="text-red-500" size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center text-slate-400">
                      <Calendar className="w-16 h-16 mb-4 opacity-30" />
                      <p className="font-medium">Aucune rencontre trouvée</p>
                      <p className="text-sm mt-1">Ajoutez votre première rencontre</p>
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
              Affichage {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredMeetings.length)} sur {filteredMeetings.length}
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
      {viewModalOpen && selectedMeeting && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setViewModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">
                Détails de la rencontre
              </h2>
              <button onClick={() => setViewModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                ✕
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Personne 1</label>
                  <p className="font-medium text-slate-800">{selectedMeeting.person1Name}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Personne 2</label>
                  <p className="font-medium text-slate-800">{selectedMeeting.person2Name}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Téléphone 1</label>
                  <p className="font-medium text-slate-800">{selectedMeeting.person1Phone || "-"}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Téléphone 2</label>
                  <p className="font-medium text-slate-800">{selectedMeeting.person2Phone || "-"}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Date de rencontre</label>
                  <p className="font-medium text-slate-800">{formatDate(selectedMeeting.meetingDate as string | null)}</p>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 uppercase tracking-wider">Observations</label>
                  <p className="font-medium text-slate-800">{selectedMeeting.observations || "-"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
