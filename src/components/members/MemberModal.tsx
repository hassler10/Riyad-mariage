"use client";

import { useState, ReactNode } from "react";
import { Member } from "@/db/schema";
import { Plus, Camera, X, BriefcaseBusiness } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  member: Member | null;
  members: Member[];
  trigger?: ReactNode;
};

export default function MemberModal({ member, members, trigger }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    firstName: member?.firstName || "",
    lastName: member?.lastName || "",
    residence: member?.residence || "",
    phone: member?.phone || "",
    profession: member?.profession || "",
    status: member?.status || "single",
    receptionStatus: member?.receptionStatus || "pending",
    observations: member?.observations || "",
    idPhoto: member?.idPhoto || "",
    fullPhoto: member?.fullPhoto || "",
  });

  const [idPhotoPreview, setIdPhotoPreview] = useState(member?.idPhoto || "");
  const [fullPhotoPreview, setFullPhotoPreview] = useState(member?.fullPhoto || "");

  const handlePhotoUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "idPhoto" | "fullPhoto"
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (field === "idPhoto") {
          setIdPhotoPreview(base64);
          setFormData((prev) => ({ ...prev, idPhoto: base64 }));
        } else {
          setFullPhotoPreview(base64);
          setFormData((prev) => ({ ...prev, fullPhoto: base64 }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = (field: "idPhoto" | "fullPhoto") => {
    if (field === "idPhoto") {
      setIdPhotoPreview("");
      setFormData((prev) => ({ ...prev, idPhoto: "" }));
    } else {
      setFullPhotoPreview("");
      setFormData((prev) => ({ ...prev, fullPhoto: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = member ? `/api/members/${member.id}` : "/api/members";
      const method = member ? "PUT" : "POST";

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
          Nouveau membre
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
                {member ? "Modifier le membre" : "Nouveau membre"}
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
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Photos */}
                <div className="lg:col-span-1 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Photo d'identité
                    </label>
                    <div className="relative">
                      {idPhotoPreview ? (
                        <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-slate-100">
                          <img 
                            src={idPhotoPreview} 
                            alt="Photo d'identité" 
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto("idPhoto")}
                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-full aspect-square rounded-xl border-2 border-dashed border-slate-300 cursor-pointer hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-colors">
                          <Camera className="w-10 h-10 text-slate-400 mb-2" />
                          <span className="text-sm text-slate-500">Cliquez pour ajouter</span>
                          <span className="text-xs text-slate-400 mt-1">JPG, PNG (max 2MB)</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => handlePhotoUpload(e, "idPhoto")}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Photo corps entier
                    </label>
                    <div className="relative">
                      {fullPhotoPreview ? (
                        <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-slate-100">
                          <img 
                            src={fullPhotoPreview} 
                            alt="Photo corps entier" 
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto("fullPhoto")}
                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-full aspect-[3/4] rounded-xl border-2 border-dashed border-slate-300 cursor-pointer hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-colors">
                          <Camera className="w-10 h-10 text-slate-400 mb-2" />
                          <span className="text-sm text-slate-500">Cliquez pour ajouter</span>
                          <span className="text-xs text-slate-400 mt-1">JPG, PNG (max 2MB)</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => handlePhotoUpload(e, "fullPhoto")}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>

                {/* Fields */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Prénom <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.firstName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, firstName: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                        placeholder="Prénom du membre"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Nom <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.lastName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, lastName: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                        placeholder="Nom du membre"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Lieu de résidence
                      </label>
                      <input
                        type="text"
                        value={formData.residence}
                        onChange={(e) => setFormData((prev) => ({ ...prev, residence: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                        placeholder="Ville, commune ou quartier"
                        maxLength={200}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Numéro de téléphone
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                        placeholder="07 XX XX XX XX"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      <BriefcaseBusiness className="inline mr-1.5" size={16} />
                      Profession
                    </label>
                    <input
                      type="text"
                      value={formData.profession}
                      onChange={(e) => setFormData((prev) => ({ ...prev, profession: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37]"
                      placeholder="Ex. Enseignant(e), commerçant(e), étudiant(e)"
                      maxLength={150}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Statut matrimonial
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value as any }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] cursor-pointer"
                      >
                        <option value="single">Célibataire</option>
                        <option value="couple">En couple</option>
                        <option value="married">Marié(e)</option>
                        <option value="divorced">Divorcé(e)</option>
                        <option value="widowed">Veuf/Veuve</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Statut réception
                      </label>
                      <select
                        value={formData.receptionStatus}
                        onChange={(e) => setFormData((prev) => ({ ...prev, receptionStatus: e.target.value as any }))}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] cursor-pointer"
                      >
                        <option value="pending">En attente</option>
                        <option value="received">Reçu</option>
                        <option value="not_received">Non reçu</option>
                      </select>
                    </div>
                  </div>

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
                  {isLoading ? "Enregistrement..." : member ? "Modifier" : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
