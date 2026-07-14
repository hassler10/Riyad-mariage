import Link from "next/link";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen px-4 py-8 md:py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <BrandLogo mode="dark" />
          <Link href="/public" className="inline-flex items-center gap-2 text-sm font-medium text-white/75 transition-colors hover:text-white">
            <ArrowLeft size={16} /> Retour à l’inscription
          </Link>
        </div>

        <article className="rounded-3xl bg-white p-6 shadow-2xl md:p-10">
          <div className="mb-8 flex items-start gap-4 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 p-5">
            <ShieldCheck className="mt-0.5 shrink-0 text-[#8B5A2B]" size={26} />
            <div>
              <h1 className="font-['Playfair_Display'] text-2xl font-bold text-[#1E3A5F] md:text-3xl">Confidentialité des données</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">Riyad Mariage traite vos informations avec discrétion et uniquement dans le cadre de votre demande d’accompagnement matrimonial.</p>
            </div>
          </div>

          <div className="space-y-7 text-sm leading-7 text-slate-600">
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-800">Données recueillies</h2>
              <p>Le formulaire peut recueillir votre nom, prénom, numéro de téléphone, profession, lieu de résidence, situation matrimoniale, observations et photos si vous choisissez de les joindre.</p>
            </section>
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-800">Utilisation</h2>
              <p>Ces informations servent à étudier votre demande, vous contacter, organiser un rendez-vous et assurer le suivi de votre parcours au sein de l’agence.</p>
            </section>
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-800">Accès aux informations</h2>
              <p>Les données sont destinées à l’équipe autorisée de Riyad Mariage. Elles ne sont pas affichées publiquement sur le site et l’espace de gestion est protégé par une authentification administrateur.</p>
            </section>
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-800">Photos et retrait</h2>
              <p>Les photos sont facultatives. Vous pouvez demander une correction ou la suppression de vos informations en contactant directement l’agence.</p>
            </section>
            <section className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
              <LockKeyhole className="mt-1 shrink-0 text-[#1E3A5F]" size={18} />
              <p>Ne transmettez pas d’informations bancaires, de mots de passe ou de documents sensibles dans le formulaire d’inscription.</p>
            </section>
          </div>

          <div className="mt-10 border-t border-slate-100 pt-6">
            <Link href="/public" className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 font-semibold text-[#1E3A5F] transition-colors hover:bg-[#e5c158]">
              Revenir au formulaire
              <ArrowLeft className="rotate-180" size={17} />
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
