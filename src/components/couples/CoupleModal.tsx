"use client";

import { useState, ReactNode } from "react";
import { Couple, Member } from "@/db/schema";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  couple: Couple | null;
  members: Member[];
  trigger?: ReactNode;
};

export default function CoupleModal({ couple, members, trigger }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    member1Id: couple?.member1Id || "",
    member1Name: couple?.member1Name || "",
    member1Phone: couple?.member1Phone || "",
    member2Id: couple?.member2Id || "",
    member2Name: couple?.member2Name || "",
    member2Phone: couple?.member2Phone || "",
    visitDate: couple?.visitDate || "",
    meetingDate: couple?.meetingDate || "",
    imamMeetingDate: couple?.imamMeetingDate || "",
    appreciation: couple?.appreciation || "in_progress",
    observations: couple?.observations || "",
  });

  const handleMember1Select = (memberId: string) => {
    const member = members.find((m) => m.id === memberId);
    if (member) {
      setFormData((prev) => ({
        ...prev,
        member1Id: memberId,
        member1Name: `${member.firstName} ${member.lastName}`,
        member1Phone: member.phone || "",
      }));
    }
  };

  const handleMember2Select = (memberId: string) => {
    const member = members.find((m) => m.id === memberId);
    if (member) {
      setFormData((prev) => ({
        ...prev,
        member2Id: memberId,
        member2Name: `${member.firstName} ${member.lastName}`,
        member2Phone: member.phone || "",
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = couple ? `/api/couples/${couple.id}` : "/api/couples";
      const method = couple ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsOpen(false);
        router.refresh();
      } else {
        alert("Erreur lors de l'enregistrement");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Erreur lors de l'enregistrement");
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  return (
    <>
      {trigger ? (
        <div onClick={openModal}>{trigger}</div>
      ) : (
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-[#D4AF37] text-[#1E3A5F] px-5 py-2.5 rounded-lg font-medium hover:bg-[#e5c158] transition-colors"
        >
          <Plus size={18} />
          Nouveau couple
        </button>
      )}

      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div 
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white p-6 border-b border-slate-100 flex items-center justify-between z-10">
              <h2 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">
                {couple ? "Modifier le couple" : "Nouveau couple"}
              </h2>
              <button 
                onClick={closeModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-6">
                {/* Member 1 */}
                <div className="bg-slate-50 rounded-xl p-4">
                  <h3 className="font-medium text-slate-800 mb-4">Membre 1</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Sélectionner un membre
                      </label>
                      <select
                        value={formData.member1Id}
                        onChange={(e) => handleMember1Select(e.target.value)}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] cursor-pointer"
                      >
                        <option value="">Choisir un membre</option>
                        {members.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.firstName} {member.lastName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Ou saisir le nom
                      </label>
                      <input
                        type="text"
                        value={formData.member1Name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, member1Name: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                        placeholder="Nom complet"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Téléphone
                      </label>
                      <input
                        type="tel"
                        value={formData.member1Phone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, member1Phone: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                        placeholder="06 XX XX XX XX"
                      />
                    </div>
                  </div>
                </div>

                {/* Member 2 */}
                <div className="bg-slate-50 rounded-xl p-4">
                  <h3 className="font-medium text-slate-800 mb-4">Membre 2</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Sélectionner un membre
                      </label>
                      <select
                        value={formData.member2Id}
                        onChange={(e) => handleMember2Select(e.target.value)}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] cursor-pointer"
                      >
                        <option value="">Choisir un membre</option>
                        {members.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.firstName} {member.lastName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Ou saisir le nom
                      </label>
                      <input
                        type="text"
                        value={formData.member2Name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, member2Name: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                        placeholder="Nom complet"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Téléphone
                      </label>
                      <input
                        type="tel"
                        value={formData.member2Phone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, member2Phone: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                        placeholder="06 XX XX XX XX"
                      />
                    </div>
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Date de visite
                    </label>
                    <input
                      type="date"
                      value={formData.visitDate}
                      onChange={(e) => setFormData((prev) => ({ ...prev, visitDate: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Date de rencontre
                    </label>
                    <input
                      type="date"
                      value={formData.meetingDate}
                      onChange={(e) => setFormData((prev) => ({ ...prev, meetingDate: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Date rencontre Imam
                    </label>
                    <input
                      type="date"
                      value={formData.imamMeetingDate}
                      onChange={(e) => setFormData((prev) => ({ ...prev, imamMeetingDate: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                {/* Appreciation */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Appréciation
                  </label>
                  <select
                    value={formData.appreciation}
                    onChange={(e) => setFormData((prev) => ({ ...prev, appreciation: e.target.value as any }))}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] cursor-pointer"
                  >
                    <option value="in_progress">En cours</option>
                    <option value="separated">Séparé</option>
                    <option value="successful">Abouti</option>
                  </select>
                </div>

                {/* Observations */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Observations
                  </label>
                  <textarea
                    value={formData.observations}
                    onChange={(e) => setFormData((prev) => ({ ...prev, observations: e.target.value }))}
                    rows={4}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] resize-none"
                    placeholder="Notes et observations..."
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="mt-8 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-2.5 bg-[#D4AF37] text-[#1E3A5F] rounded-lg font-medium hover:bg-[#e5c158] transition-colors disabled:opacity-50"
                >
                  {isLoading ? "Enregistrement..." : couple ? "Modifier" : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
