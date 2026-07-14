"use client";

import { useState } from "react";
import { Camera, User, Phone, MapPin, BriefcaseBusiness, Heart, FileText, Check, Loader2, ChevronLeft, Upload, X } from "lucide-react";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

const STATUS_OPTIONS = [
  { value: "single", label: "Célibataire", description: "Je n'ai jamais été marié(e)" },
  { value: "divorced", label: "Divorcé(e)", description: "Mon mariage a été dissous" },
  { value: "widowed", label: "Veuf/Veuve", description: "Mon conjoint est décédé" },
];

export default function PublicRegistrationPage() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    profession: "",
    residence: "",
    status: "",
    observations: "",
    idPhoto: "",
    fullPhoto: "",
  });

  const [idPhotoPreview, setIdPhotoPreview] = useState("");
  const [fullPhotoPreview, setFullPhotoPreview] = useState("");

  const handlePhotoUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "idPhoto" | "fullPhoto"
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, [field]: "La taille du fichier ne doit pas dépasser 2MB" }));
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (field === "idPhoto") {
          setIdPhotoPreview(base64);
          setFormData((prev) => ({ ...prev, idPhoto: base64 }));
          setErrors((prev) => ({ ...prev, idPhoto: "" }));
        } else {
          setFullPhotoPreview(base64);
          setFormData((prev) => ({ ...prev, fullPhoto: base64 }));
          setErrors((prev) => ({ ...prev, fullPhoto: "" }));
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

  const validateStep = (stepNumber: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!formData.firstName.trim()) newErrors.firstName = "Le prénom est requis";
      if (!formData.lastName.trim()) newErrors.lastName = "Le nom est requis";
      if (!formData.phone.trim()) {
        newErrors.phone = "Le numéro de téléphone est requis";
      } else if (!/^[\d\s+()-]{8,}$/.test(formData.phone)) {
        newErrors.phone = "Format de téléphone invalide";
      }
      if (!formData.profession.trim()) {
        newErrors.profession = "La profession est requise";
      }
      if (!formData.residence.trim()) {
        newErrors.residence = "Le lieu de résidence est requis";
      }
    }

    if (stepNumber === 2) {
      if (!formData.status) newErrors.status = "Veuillez sélectionner votre statut matrimonial";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) return;
    if (!consent) {
      setErrors({ consent: "Votre consentement est nécessaire pour envoyer votre inscription" });
      return;
    }
    
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/public/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsSuccess(true);
      } else {
        const data = await response.json();
        setErrors({ submit: data.error || "Erreur lors de l'inscription" });
      }
    } catch (error) {
      setErrors({ submit: "Erreur de connexion. Veuillez réessayer." });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success Screen
  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 text-center animate-fade-in">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="text-emerald-600" size={40} />
          </div>
          <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#1E3A5F] mb-4">
            Inscription réussie !
          </h1>
          <p className="text-slate-600 mb-8">
            Votre demande d'inscription a été envoyée avec succès. 
            Notre équipe vous contactera bientôt pour la suite de votre parcours vers le mariage.
          </p>
          <div className="bg-[#D4AF37]/10 rounded-xl p-4 mb-6">
            <p className="text-sm text-slate-600">
              <strong>Prochaine étape :</strong> Vous serez contacté(e) par téléphone pour planifier un rendez-vous.
            </p>
          </div>
          <Link
            href="/public"
            className="inline-flex items-center gap-2 text-[#D4AF37] font-medium hover:underline"
          >
            <ChevronLeft size={18} />
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/public" className="inline-flex items-center gap-3 mb-6">
            <BrandLogo mode="dark" />
          </Link>
          <h2 className="font-['Playfair_Display'] text-3xl font-bold text-white mb-2">
            Inscription
          </h2>
          <p className="text-white/70">
            Rejoignez notre agence et trouvez votre âme sœur
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  step >= s
                    ? "bg-[#D4AF37] text-[#1E3A5F]"
                    : "bg-white/20 text-white/60"
                }`}
              >
                {step > s ? <Check size={20} /> : s}
              </div>
              {s < 3 && (
                <div className={`w-12 h-1 mx-2 rounded ${step > s ? "bg-[#D4AF37]" : "bg-white/20"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Step 1: Personal Information */}
          {step === 1 && (
            <div className="p-8 animate-fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-[#1E3A5F]/10 flex items-center justify-center">
                  <User className="text-[#1E3A5F]" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Informations personnelles</h3>
                  <p className="text-sm text-slate-500">Étape 1 sur 3</p>
                </div>
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Prénom <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, firstName: e.target.value }));
                        setErrors((prev) => ({ ...prev, firstName: "" }));
                      }}
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] transition-all ${
                        errors.firstName ? "border-red-400 bg-red-50" : "border-slate-200"
                      }`}
                      placeholder="Votre prénom"
                    />
                    {errors.firstName && (
                      <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Nom <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, lastName: e.target.value }));
                        setErrors((prev) => ({ ...prev, lastName: "" }));
                      }}
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] transition-all ${
                        errors.lastName ? "border-red-400 bg-red-50" : "border-slate-200"
                      }`}
                      placeholder="Votre nom"
                    />
                    {errors.lastName && (
                      <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <Phone className="inline mr-2" size={16} />
                      Téléphone (Côte d’Ivoire) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, phone: e.target.value }));
                      setErrors((prev) => ({ ...prev, phone: "" }));
                    }}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] transition-all ${
                      errors.phone ? "border-red-400 bg-red-50" : "border-slate-200"
                    }`}
                    placeholder="07 XX XX XX XX ou +225 XX XX XX XX XX"
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <BriefcaseBusiness className="inline mr-2" size={16} />
                    Profession <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.profession}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, profession: e.target.value }));
                      setErrors((prev) => ({ ...prev, profession: "" }));
                    }}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] transition-all ${
                      errors.profession ? "border-red-400 bg-red-50" : "border-slate-200"
                    }`}
                    placeholder="Ex. Enseignant(e), commerçant(e), étudiant(e)"
                    maxLength={150}
                  />
                  {errors.profession && (
                    <p className="text-red-500 text-sm mt-1">{errors.profession}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <MapPin className="inline mr-2" size={16} />
                    Lieu de résidence
                  </label>
                  <input
                    type="text"
                    value={formData.residence}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, residence: e.target.value }));
                      setErrors((prev) => ({ ...prev, residence: "" }));
                    }}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] transition-all ${
                      errors.residence ? "border-red-400 bg-red-50" : "border-slate-200"
                    }`}
                    placeholder="Ville, commune ou quartier (ex. Cocody, Abidjan)"
                    maxLength={200}
                  />
                  {errors.residence && (
                    <p className="text-red-500 text-sm mt-1">{errors.residence}</p>
                  )}
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  onClick={nextStep}
                  className="px-8 py-3 bg-[#D4AF37] text-[#1E3A5F] rounded-xl font-semibold hover:bg-[#e5c158] transition-all flex items-center gap-2"
                >
                  Continuer
                  <ChevronLeft className="rotate-180" size={20} />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Marital Status */}
          {step === 2 && (
            <div className="p-8 animate-fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-[#1E3A5F]/10 flex items-center justify-center">
                  <Heart className="text-[#1E3A5F]" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Situation matrimoniale</h3>
                  <p className="text-sm text-slate-500">Étape 2 sur 3</p>
                </div>
              </div>

              <div className="space-y-4">
                {STATUS_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      formData.status === option.value
                        ? "border-[#D4AF37] bg-[#D4AF37]/5"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={option.value}
                      checked={formData.status === option.value}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, status: e.target.value }));
                        setErrors((prev) => ({ ...prev, status: "" }));
                      }}
                      className="mt-1 w-5 h-5 text-[#D4AF37] focus:ring-[#D4AF37]"
                    />
                    <div>
                      <p className="font-medium text-slate-800">{option.label}</p>
                      <p className="text-sm text-slate-500">{option.description}</p>
                    </div>
                  </label>
                ))}
                {errors.status && (
                  <p className="text-red-500 text-sm mt-2">{errors.status}</p>
                )}
              </div>

              <div className="mt-8 flex justify-between">
                <button
                  onClick={prevStep}
                  className="px-6 py-3 border border-slate-300 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-all flex items-center gap-2"
                >
                  <ChevronLeft size={20} />
                  Retour
                </button>
                <button
                  onClick={nextStep}
                  className="px-8 py-3 bg-[#D4AF37] text-[#1E3A5F] rounded-xl font-semibold hover:bg-[#e5c158] transition-all flex items-center gap-2"
                >
                  Continuer
                  <ChevronLeft className="rotate-180" size={20} />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Photos */}
          {step === 3 && (
            <div className="p-8 animate-fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-[#1E3A5F]/10 flex items-center justify-center">
                  <Camera className="text-[#1E3A5F]" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Vos photos</h3>
                  <p className="text-sm text-slate-500">Étape 3 sur 3 - Optionnel</p>
                </div>
              </div>

              <p className="text-slate-600 mb-6">
                Ajoutez des photos pour améliorer votre profil. Les photos seront conservées de manière sécurisée.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* ID Photo */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    Photo d'identité
                  </label>
                  {idPhotoPreview ? (
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-100">
                      <img src={idPhotoPreview} alt="Photo d'identité" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto("idPhoto")}
                        className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed border-slate-300 cursor-pointer hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all">
                      <Camera className="w-12 h-12 text-slate-400 mb-3" />
                      <span className="text-sm text-slate-500 text-center px-4">
                        Cliquez pour ajouter une photo d'identité
                      </span>
                      <span className="text-xs text-slate-400 mt-2">JPG, PNG (max 2MB)</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => handlePhotoUpload(e, "idPhoto")}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Full Photo */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    Photo corps entier
                  </label>
                  {fullPhotoPreview ? (
                    <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-100">
                      <img src={fullPhotoPreview} alt="Photo corps entier" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto("fullPhoto")}
                        className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center aspect-[3/4] rounded-xl border-2 border-dashed border-slate-300 cursor-pointer hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all">
                      <Upload className="w-12 h-12 text-slate-400 mb-3" />
                      <span className="text-sm text-slate-500 text-center px-4">
                        Cliquez pour ajouter une photo corps entier
                      </span>
                      <span className="text-xs text-slate-400 mt-2">JPG, PNG (max 2MB)</span>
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

              <label className={`mt-6 flex items-start gap-3 rounded-xl border p-4 text-sm ${errors.consent ? "border-red-300 bg-red-50" : "border-slate-200 bg-slate-50"}`}>
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => {
                    setConsent(event.target.checked);
                    setErrors((previous) => ({ ...previous, consent: "" }));
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#D4AF37] focus:ring-[#D4AF37]"
                />
                <span className="text-slate-600">
                  J’accepte que Riyad Mariage utilise ces informations et mes photos pour étudier ma demande et me recontacter dans le cadre de l’accompagnement matrimonial. <Link href="/public/confidentialite" className="font-medium text-[#1E3A5F] underline underline-offset-2">Consulter la confidentialité</Link>.
                </span>
              </label>
              {errors.consent && <p className="mt-2 text-sm text-red-600">{errors.consent}</p>}

              {errors.submit && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                  {errors.submit}
                </div>
              )}

              <div className="mt-8 flex justify-between">
                <button
                  onClick={prevStep}
                  className="px-6 py-3 border border-slate-300 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-all flex items-center gap-2"
                >
                  <ChevronLeft size={20} />
                  Retour
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-[#D4AF37] text-[#1E3A5F] rounded-xl font-semibold hover:bg-[#e5c158] transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Enregistrement...
                    </>
                  ) : (
                    <>
                      <Check size={20} />
                      Terminer
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <Link href="/admin/login" className="text-white/60 hover:text-white text-sm transition-colors">
            Accéder à l'espace administrateur
          </Link>
        </div>
      </div>
    </div>
  );
}
