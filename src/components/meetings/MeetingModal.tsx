"use client";

import { useState, ReactNode } from "react";
import { Meeting } from "@/db/schema";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  meeting: Meeting | null;
  trigger?: ReactNode;
};

export default function MeetingModal({ meeting, trigger }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    person1Name: meeting?.person1Name || "",
    person1Phone: meeting?.person1Phone || "",
    person2Name: meeting?.person2Name || "",
    person2Phone: meeting?.person2Phone || "",
    meetingDate: meeting?.meetingDate || "",
    observations: meeting?.observations || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = meeting ? `/api/meetings/${meeting.id}` : "/api/meetings";
      const method = meeting ? "PUT" : "POST";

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
          Nouvelle rencontre
        </button>
      )}

      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div 
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white p-6 border-b border-slate-100 flex items-center justify-between z-10">
              <h2 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">
                {meeting ? "Modifier la rencontre" : "Nouvelle rencontre"}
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
                {/* Person 1 */}
                <div className="bg-slate-50 rounded-xl p-4">
                  <h3 className="font-medium text-slate-800 mb-4">Personne 1</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Nom et prénom <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.person1Name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, person1Name: e.target.value }))}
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
                        value={formData.person1Phone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, person1Phone: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                        placeholder="06 XX XX XX XX"
                      />
                    </div>
                  </div>
                </div>

                {/* Person 2 */}
                <div className="bg-slate-50 rounded-xl p-4">
                  <h3 className="font-medium text-slate-800 mb-4">Personne 2</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Nom et prénom <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.person2Name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, person2Name: e.target.value }))}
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
                        value={formData.person2Phone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, person2Phone: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                        placeholder="06 XX XX XX XX"
                      />
                    </div>
                  </div>
                </div>

                {/* Date */}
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
                  {isLoading ? "Enregistrement..." : meeting ? "Modifier" : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
