import Link from "next/link";
import { Users, Heart, Calendar, TrendingUp, ArrowRight, Clock, AlertCircle, Sparkles, ShieldCheck } from "lucide-react";
import { db } from "@/db";
import { members, couples, meetings } from "@/db/schema";
import { count, eq, desc } from "drizzle-orm";

async function getStats() {
  try {
    const [totalMembers, totalCouples, totalMeetings, pendingMembers, recentMembers] = await Promise.all([
      db.select({ count: count() }).from(members),
      db.select({ count: count() }).from(couples),
      db.select({ count: count() }).from(meetings),
      db.select({ count: count() }).from(members).where(eq(members.receptionStatus, "pending")),
      db.select().from(members).orderBy(desc(members.createdAt)).limit(5),
    ]);

    const successfulCouples = await db
      .select({ count: count() })
      .from(couples)
      .where(eq(couples.appreciation, "successful"));

    return {
      totalMembers: totalMembers[0]?.count || 0,
      totalCouples: totalCouples[0]?.count || 0,
      totalMeetings: totalMeetings[0]?.count || 0,
      pendingMembers: pendingMembers[0]?.count || 0,
      successfulCouples: successfulCouples[0]?.count || 0,
      recentMembers,
    };
  } catch {
    return {
      totalMembers: 0,
      totalCouples: 0,
      totalMeetings: 0,
      pendingMembers: 0,
      successfulCouples: 0,
      recentMembers: [],
    };
  }
}

const statusLabels: Record<string, { label: string; color: string }> = {
  single: { label: "Célibataire", color: "bg-blue-100 text-blue-700" },
  couple: { label: "En couple", color: "bg-purple-100 text-purple-700" },
  married: { label: "Marié(e)", color: "bg-green-100 text-green-700" },
  divorced: { label: "Divorcé(e)", color: "bg-orange-100 text-orange-700" },
  widowed: { label: "Veuf/Veuve", color: "bg-gray-100 text-gray-700" },
};

export default async function Dashboard() {
  const stats = await getStats();

  const cards = [
    {
      title: "Total Membres",
      value: stats.totalMembers,
      icon: Users,
      color: "bg-gradient-to-br from-[#1E3A5F] to-[#2d5a8a]",
      href: "/members",
    },
    {
      title: "Couples Formés",
      value: stats.totalCouples,
      icon: Heart,
      color: "bg-gradient-to-br from-[#D4AF37] to-[#e5c158]",
      href: "/couples",
    },
    {
      title: "Rencontres",
      value: stats.totalMeetings,
      icon: Calendar,
      color: "bg-gradient-to-br from-[#8B5A2B] to-[#a67035]",
      href: "/meetings",
    },
    {
      title: "Mariages Réussis",
      value: stats.successfulCouples,
      icon: TrendingUp,
      color: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      href: "/couples",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E3A5F] via-[#264c78] to-[#16304f] p-6 text-white shadow-xl md:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -right-4 -top-8 h-40 w-40 rounded-full border border-[#D4AF37]/20" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80">
              <Sparkles size={14} className="text-[#D4AF37]" />
              Votre espace de pilotage
            </div>
            <h2 className="font-['Playfair_Display'] text-3xl font-semibold md:text-4xl">
              Bienvenue sur Riyad Mariage
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/70 md:text-base">
              Une vue claire et confidentielle pour accompagner chaque parcours vers le mariage.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/members"
                className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#1E3A5F] transition-colors hover:bg-[#e5c158]"
              >
                <Users size={18} />
                Ajouter un membre
              </Link>
              <Link
                href="/couples"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <Heart size={18} />
                Nouveau couple
              </Link>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <ShieldCheck className="text-[#D4AF37]" size={24} />
            <div>
              <p className="text-sm font-semibold">Espace confidentiel</p>
              <p className="text-xs text-white/60">Données protégées par votre accès admin</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="group bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-slate-500 text-sm font-medium mb-1">{card.title}</p>
                  <p className="text-4xl font-bold text-slate-800">{card.value}</p>
                </div>
                <div className={`${card.color} p-3 rounded-xl text-white`}>
                  <Icon size={24} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm text-[#D4AF37] font-medium group-hover:gap-2 transition-all">
                Voir détails
                <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>

      {stats.pendingMembers > 0 && (
        <Link href="/members" className="group flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 transition-colors hover:bg-amber-100">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <AlertCircle size={22} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-amber-900">{stats.pendingMembers} inscription{stats.pendingMembers > 1 ? "s" : ""} à traiter</p>
            <p className="truncate text-sm text-amber-800/70">Vérifiez les nouvelles demandes et confirmez leur réception.</p>
          </div>
          <ArrowRight className="text-amber-700 transition-transform group-hover:translate-x-1" size={20} />
        </Link>
      )}

      {/* Recent Members & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Members */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">
              Derniers membres inscrits
            </h3>
            <Link href="/members" className="text-sm text-[#D4AF37] font-medium hover:underline">
              Voir tout
            </Link>
          </div>
          
          {stats.recentMembers.length > 0 ? (
            <div className="space-y-4">
              {stats.recentMembers.map((member) => {
                const status = statusLabels[member.status || "single"];
                return (
                  <div key={member.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-[#1E3A5F]/10 flex items-center justify-center overflow-hidden">
                      {member.idPhoto ? (
                        <img src={member.idPhoto} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[#1E3A5F] font-semibold text-lg">
                          {member.firstName?.[0]}{member.lastName?.[0]}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 truncate">
                        {member.firstName} {member.lastName}
                      </p>
                      <p className="text-sm text-slate-500 truncate">{member.profession || member.residence || "Profil en attente de complétion"}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                      {status.label}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              <Users size={40} className="mx-auto mb-3 opacity-30" />
              <p>Aucun membre inscrit pour le moment</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F] mb-6">
            Actions rapides
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <Link
              href="/members"
              className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all"
            >
              <div className="w-14 h-14 rounded-full bg-[#1E3A5F]/10 flex items-center justify-center">
                <Users className="text-[#1E3A5F]" size={24} />
              </div>
              <span className="font-medium text-slate-700 text-center">Nouveau Membre</span>
            </Link>

            <Link
              href="/couples"
              className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all"
            >
              <div className="w-14 h-14 rounded-full bg-[#D4AF37]/10 flex items-center justify-center">
                <Heart className="text-[#D4AF37]" size={24} />
              </div>
              <span className="font-medium text-slate-700 text-center">Nouveau Couple</span>
            </Link>

            <Link
              href="/meetings"
              className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all"
            >
              <div className="w-14 h-14 rounded-full bg-[#8B5A2B]/10 flex items-center justify-center">
                <Calendar className="text-[#8B5A2B]" size={24} />
              </div>
              <span className="font-medium text-slate-700 text-center">Nouvelle Rencontre</span>
            </Link>

            <Link
              href="/settings"
              className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all"
            >
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <TrendingUp className="text-emerald-600" size={24} />
              </div>
              <span className="font-medium text-slate-700 text-center">Exporter Données</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
