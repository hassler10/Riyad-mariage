import Link from "next/link";
import { Heart, Users, Shield, Star, Phone, MapPin, Clock, CheckCircle, FileText, ArrowRight } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

export default function PublicHomePage() {
  return (
    <div className="min-h-screen">
      <header className="px-4 pt-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md md:px-6">
          <BrandLogo mode="dark" compact />
          <nav className="hidden items-center gap-6 text-sm text-white/75 md:flex">
            <a href="#services" className="transition-colors hover:text-white">Nos services</a>
            <a href="#parcours" className="transition-colors hover:text-white">Notre méthode</a>
            <a href="#contact" className="transition-colors hover:text-white">Contact</a>
          </nav>
          <Link href="/public" className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-3 py-2 text-xs font-semibold text-[#1E3A5F] transition-colors hover:bg-[#e5c158] md:px-4 md:text-sm">
            S’inscrire <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-16 px-4 md:py-20">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-2 rounded-full text-white/80 text-sm mb-6">
                <Star className="text-[#D4AF37]" size={16} fill="#D4AF37" />
                Agence matrimoniale de confiance
              </div>
              <h1 className="font-['Playfair_Display'] text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                Trouvez l'amour de votre vie avec <span className="text-[#D4AF37]">Riyad Mariage</span>
              </h1>
              <p className="text-lg text-white/80 mb-8 max-w-xl">
                Nous accompagnons les personnes sérieuses dans leur recherche du mariage, 
                avec respect, discrétion et professionnalisme.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  href="/public"
                  className="inline-flex items-center justify-center gap-2 bg-[#D4AF37] text-[#1E3A5F] px-8 py-4 rounded-xl font-semibold hover:bg-[#e5c158] transition-all text-lg"
                >
                  <Heart size={20} />
                  S'inscrire maintenant
                </Link>
                <a
                  href="tel:+2250000000000"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/20 transition-all text-lg"
                >
                  <Phone size={20} />
                  Nous appeler
                </a>
              </div>
            </div>
            
            <div className="flex-1 relative">
              <div className="relative w-full max-w-md mx-auto">
                <div className="absolute inset-0 bg-[#D4AF37]/20 rounded-3xl blur-2xl"></div>
                <div className="relative bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20">
                  <div className="flex items-center gap-4 mb-6">
                    <BrandLogo mode="dark" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-white/80">
                      <CheckCircle className="text-[#D4AF37]" size={20} />
                      <span>Accompagnement personnalisé</span>
                    </div>
                    <div className="flex items-center gap-3 text-white/80">
                      <CheckCircle className="text-[#D4AF37]" size={20} />
                      <span>Discrétion et confidentialité</span>
                    </div>
                    <div className="flex items-center gap-3 text-white/80">
                      <CheckCircle className="text-[#D4AF37]" size={20} />
                      <span>Suivi avec l'imam</span>
                    </div>
                    <div className="flex items-center gap-3 text-white/80">
                      <CheckCircle className="text-[#D4AF37]" size={20} />
                      <span>Centaines de couples formés</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-['Playfair_Display'] text-3xl font-bold text-[#1E3A5F] mb-4">
              Nos services
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Une approche complète pour vous accompagner vers le mariage, dans le respect des traditions.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-50 rounded-2xl p-6 text-center hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-[#1E3A5F]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Users className="text-[#1E3A5F]" size={32} />
              </div>
              <h3 className="font-semibold text-lg text-slate-800 mb-2">Inscription</h3>
              <p className="text-slate-600 text-sm">
                Créez votre profil et rejoignez notre communauté de membres sérieux.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-6 text-center hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-[#D4AF37]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Heart className="text-[#D4AF37]" size={32} />
              </div>
              <h3 className="font-semibold text-lg text-slate-800 mb-2">Mise en relation</h3>
              <p className="text-slate-600 text-sm">
                Nous vous présentons des profils compatibles avec vos critères.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-6 text-center hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-[#8B5A2B]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Shield className="text-[#8B5A2B]" size={32} />
              </div>
              <h3 className="font-semibold text-lg text-slate-800 mb-2">Suivi religieux</h3>
              <p className="text-slate-600 text-sm">
                Accompagnement avec un imam pour valider votre union selon la chari3a.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="parcours" className="py-16 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-['Playfair_Display'] text-3xl font-bold text-[#1E3A5F] mb-4">
              Comment ça marche ?
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Un processus simple et transparent pour vous accompagner vers le mariage.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: 1, title: "Inscription", desc: "Remplissez le formulaire en ligne", icon: FileText },
              { step: 2, title: "Rendez-vous", desc: "Venez nous rencontrer en agence", icon: Clock },
              { step: 3, title: "Proposition", desc: "Nous vous présentons des profils", icon: Heart },
              { step: 4, title: "Mariage", desc: "Célébrez votre union", icon: Star },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="bg-white rounded-2xl p-6 text-center">
                  <div className="w-12 h-12 bg-[#D4AF37] rounded-full flex items-center justify-center mx-auto mb-4 text-[#1E3A5F] font-bold text-xl">
                    {item.step}
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-2">{item.title}</h3>
                  <p className="text-slate-600 text-sm">{item.desc}</p>
                </div>
                {item.step < 4 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2">
                    <div className="w-6 h-0.5 bg-[#D4AF37]"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-[#1E3A5F] to-[#2d5a8a]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-['Playfair_Display'] text-3xl font-bold text-white mb-4">
            Prêt à commencer votre recherche ?
          </h2>
          <p className="text-white/80 mb-8 max-w-2xl mx-auto">
            Inscrivez-vous gratuitement et prenez le premier pas vers une vie meilleure.
          </p>
          <Link
            href="/public"
            className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#1E3A5F] px-8 py-4 rounded-xl font-semibold hover:bg-[#e5c158] transition-all text-lg"
          >
            <Heart size={20} />
            S'inscrire maintenant
          </Link>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#1E3A5F]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <MapPin className="text-[#1E3A5F]" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-1">Adresse</h3>
                <p className="text-slate-600">Abidjan, Côte d’Ivoire</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#1E3A5F]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Phone className="text-[#1E3A5F]" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-1">Téléphone</h3>
                <p className="text-slate-600">+225 XX XX XX XX XX</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#1E3A5F]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Clock className="text-[#1E3A5F]" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-1">Horaires</h3>
                <p className="text-slate-600">Lun - Sam: 9h - 18h</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-4 bg-[#1E3A5F]">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex justify-center mb-4">
            <BrandLogo mode="dark" />
          </div>
          <p className="text-white/60 text-sm">
            © 2024 Agence Riyad Mariage. Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  );
}
