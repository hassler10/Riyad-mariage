import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Database,
  FileSpreadsheet,
  Heart,
  LockKeyhole,
  ShieldCheck,
  Users,
  UserRoundCheck,
  XCircle,
} from "lucide-react";
import { and, count, desc, gte, gt, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, couples, meetings, members, rateLimits, settings, type Member } from "@/db/schema";
import AuditJournal, { type AuditLogItem } from "@/components/supervision/AuditJournal";
import RefreshButton from "@/components/supervision/RefreshButton";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, { label: string; className: string }> = {
  single: { label: "Célibataire", className: "bg-blue-50 text-blue-700" },
  couple: { label: "En couple", className: "bg-purple-50 text-purple-700" },
  married: { label: "Marié(e)", className: "bg-emerald-50 text-emerald-700" },
  divorced: { label: "Divorcé(e)", className: "bg-orange-50 text-orange-700" },
  widowed: { label: "Veuf/Veuve", className: "bg-slate-100 text-slate-700" },
};

const receptionLabels: Record<string, { label: string; className: string }> = {
  received: { label: "Reçu", className: "bg-emerald-50 text-emerald-700" },
  not_received: { label: "Non reçu", className: "bg-red-50 text-red-700" },
  pending: { label: "À traiter", className: "bg-amber-50 text-amber-700" },
};

function formatDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

async function getSupervisionData() {
  const defaults = {
    databaseConnected: false,
    totalMembers: 0,
    pendingMembers: 0,
    totalCouples: 0,
    successfulCouples: 0,
    totalMeetings: 0,
    activeBlocks: 0,
    trackedRateKeys: 0,
    recentMembers: [] as Member[],
    brandingConfigured: false,
    auditLogs: [] as AuditLogItem[],
    suspiciousEvents: 0,
  };

  try {
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [
      databaseCheck,
      totalMembers,
      pendingMembers,
      totalCouples,
      successfulCouples,
      totalMeetings,
      activeBlocks,
      trackedRateKeys,
      recentMembers,
      branding,
      recentAuditLogs,
      suspiciousAuditLogs,
    ] = await Promise.all([
      db.execute(sql`select 1`),
      db.select({ count: count() }).from(members),
      db.select({ count: count() }).from(members).where(sql`${members.receptionStatus} = 'pending'`),
      db.select({ count: count() }).from(couples),
      db.select({ count: count() }).from(couples).where(sql`${couples.appreciation} = 'successful'`),
      db.select({ count: count() }).from(meetings),
      db.select({ count: count() }).from(rateLimits).where(gt(rateLimits.blockedUntil, new Date())),
      db.select({ count: count() }).from(rateLimits),
      db.select().from(members).orderBy(desc(members.createdAt)).limit(6),
      db.select({ logo: settings.logo, agencyName: settings.agencyName }).from(settings).limit(1),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(200),
      db.select({ count: count() }).from(auditLogs).where(and(gte(auditLogs.createdAt, last24Hours), inArray(auditLogs.severity, ["warning", "critical"]))),
    ]);

    const auditLogItems: AuditLogItem[] = recentAuditLogs.map((log) => ({
      id: log.id,
      action: log.action,
      severity: log.severity,
      actorType: log.actorType,
      targetType: log.targetType,
      targetId: log.targetId,
      route: log.route,
      message: log.message,
      createdAt: log.createdAt.toISOString(),
    }));

    return {
      databaseConnected: databaseCheck.rows.length >= 0,
      totalMembers: totalMembers[0]?.count || 0,
      pendingMembers: pendingMembers[0]?.count || 0,
      totalCouples: totalCouples[0]?.count || 0,
      successfulCouples: successfulCouples[0]?.count || 0,
      totalMeetings: totalMeetings[0]?.count || 0,
      activeBlocks: activeBlocks[0]?.count || 0,
      trackedRateKeys: trackedRateKeys[0]?.count || 0,
      recentMembers,
      brandingConfigured: Boolean(branding[0]?.agencyName && branding[0]?.logo),
      auditLogs: auditLogItems,
      suspiciousEvents: suspiciousAuditLogs[0]?.count || 0,
    };
  } catch (error) {
    console.error("Supervision data error:", error);
    return defaults;
  }
}

function SecurityStatus({ ok, title, detail }: { ok: boolean; title: string; detail: string }) {
  return (
    <div className={`flex items-start gap-3 rounded-2xl border p-4 ${ok ? "border-emerald-100 bg-emerald-50/70" : "border-amber-200 bg-amber-50"}`}>
      <div className={`mt-0.5 ${ok ? "text-emerald-600" : "text-amber-600"}`}>
        {ok ? <CheckCircle2 size={19} /> : <AlertTriangle size={19} />}
      </div>
      <div className="min-w-0">
        <p className={`text-sm font-semibold ${ok ? "text-emerald-900" : "text-amber-900"}`}>{title}</p>
        <p className={`mt-1 text-xs leading-5 ${ok ? "text-emerald-800/70" : "text-amber-800/75"}`}>{detail}</p>
      </div>
    </div>
  );
}

export default async function SupervisionPage() {
  const data = await getSupervisionData();
  const passwordConfigured = Boolean(process.env.ADMIN_PASSWORD_HASH?.startsWith("scrypt$"));
  const sessionConfigured = Boolean(process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 32);
  const productionMode = process.env.NODE_ENV === "production";
  const securityChecks = [data.databaseConnected, passwordConfigured, sessionConfigured, productionMode];
  const securityScore = Math.round((securityChecks.filter(Boolean).length / securityChecks.length) * 100);

  const overviewCards = [
    { label: "Membres inscrits", value: data.totalMembers, icon: Users, tone: "navy", href: "/members" },
    { label: "Inscriptions à traiter", value: data.pendingMembers, icon: UserRoundCheck, tone: "amber", href: "/members" },
    { label: "Couples suivis", value: data.totalCouples, icon: Heart, tone: "gold", href: "/couples" },
    { label: "Rencontres enregistrées", value: data.totalMeetings, icon: Activity, tone: "brown", href: "/meetings" },
  ] as const;

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#1E3A5F]/8 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1E3A5F]">
            <Activity size={14} /> Centre de contrôle
          </div>
          <h2 className="font-['Playfair_Display'] text-3xl font-semibold text-[#1E3A5F] md:text-4xl">Supervision administrateur</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Surveillez l’activité, la sécurité et la disponibilité de votre espace Riyad Mariage.</p>
        </div>
        <RefreshButton />
      </div>

      {data.suspiciousEvents > 0 && (
        <div className="flex items-start gap-4 rounded-2xl border-2 border-red-200 bg-red-50 p-5 shadow-sm" role="alert">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
            <AlertTriangle size={23} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-red-900">Activité suspecte détectée</p>
            <p className="mt-1 text-sm leading-6 text-red-800/80">{data.suspiciousEvents} événement{data.suspiciousEvents > 1 ? "s" : ""} de sécurité (avertissement ou critique) a été enregistré au cours des dernières 24 heures.</p>
          </div>
          <a href="#journal" className="shrink-0 rounded-xl bg-red-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-800">Voir le journal</a>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewCards.map((card) => {
          const Icon = card.icon;
          const toneClasses = {
            navy: "bg-[#1E3A5F]/10 text-[#1E3A5F]",
            amber: "bg-amber-100 text-amber-700",
            gold: "bg-[#D4AF37]/15 text-[#9a7910]",
            brown: "bg-[#8B5A2B]/10 text-[#8B5A2B]",
          }[card.tone];
          return (
            <Link key={card.label} href={card.href} className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#D4AF37]/50 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-800">{card.value}</p>
                </div>
                <div className={`rounded-xl p-3 ${toneClasses}`}><Icon size={21} /></div>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#D4AF37]">
                Ouvrir le module <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">État de la plateforme</h3>
              <p className="mt-1 text-sm text-slate-500">Contrôles techniques et signaux de sécurité.</p>
            </div>
            <div className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${data.databaseConnected ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
              {data.databaseConnected ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
              {data.databaseConnected ? "Opérationnelle" : "À vérifier"}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <SecurityStatus ok={data.databaseConnected} title="Base PostgreSQL" detail={data.databaseConnected ? "Connexion disponible et requête de contrôle réussie." : "La base de données ne répond pas actuellement."} />
            <SecurityStatus ok={passwordConfigured} title="Mot de passe admin" detail={passwordConfigured ? "Hash scrypt configuré, aucun mot de passe n’est affiché." : "Configurez ADMIN_PASSWORD_HASH avant la production."} />
            <SecurityStatus ok={sessionConfigured} title="Session signée" detail={sessionConfigured ? "Clé de session longue et signée côté serveur." : "ADMIN_SESSION_SECRET doit contenir au moins 32 caractères."} />
            <SecurityStatus ok={productionMode} title="Mode production" detail={productionMode ? "Les cookies sécurisés et les protections de production sont actifs." : "Le serveur tourne en mode développement."} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">Score de sécurité</h3>
              <p className="mt-1 text-sm text-slate-500">Indicateur de configuration, pas un audit externe.</p>
            </div>
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-[6px] border-[#D4AF37]/25">
              <span className="text-lg font-bold text-[#1E3A5F]">{securityScore}%</span>
            </div>
          </div>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full transition-all ${securityScore === 100 ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${securityScore}%` }} />
          </div>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-600"><LockKeyhole size={16} /> Tentatives bloquées</span><strong className="text-slate-800">{data.activeBlocks}</strong></div>
            <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-600"><ShieldCheck size={16} /> Clients suivis par le limiteur</span><strong className="text-slate-800">{data.trackedRateKeys}</strong></div>
            <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-600"><Database size={16} /> Branding configuré</span><strong className={data.brandingConfigured ? "text-emerald-600" : "text-amber-600"}>{data.brandingConfigured ? "Oui" : "À compléter"}</strong></div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <h3 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">Dernières inscriptions</h3>
              <p className="mt-1 text-sm text-slate-500">Les profils les plus récemment ajoutés à la plateforme.</p>
            </div>
            <Link href="/members" className="hidden items-center gap-1 text-sm font-semibold text-[#D4AF37] hover:underline sm:flex">Tout voir <ArrowRight size={15} /></Link>
          </div>
          {data.recentMembers.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {data.recentMembers.map((member) => {
                const status = statusLabels[member.status || "single"] || statusLabels.single;
                const reception = receptionLabels[member.receptionStatus || "pending"] || receptionLabels.pending;
                return (
                  <div key={member.id} className="flex items-center gap-3 px-6 py-4 transition-colors hover:bg-slate-50/70">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#1E3A5F]/10 text-sm font-bold text-[#1E3A5F]">
                      {member.idPhoto ? <img src={member.idPhoto} alt="" className="h-full w-full object-cover" /> : `${member.firstName[0] || ""}${member.lastName[0] || ""}`}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">{member.firstName} {member.lastName}</p>
                      <p className="truncate text-xs text-slate-500">{member.profession || "Profession non renseignée"} · {member.residence || "Lieu non renseigné"}</p>
                    </div>
                    <div className="hidden items-center gap-2 md:flex">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${status.className}`}>{status.label}</span>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${reception.className}`}>{reception.label}</span>
                    </div>
                    <time className="hidden text-xs text-slate-400 lg:block">{formatDate(member.createdAt)}</time>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-6 py-12 text-center text-sm text-slate-500">Aucune inscription récente.</div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h3 className="font-['Playfair_Display'] text-xl font-semibold text-[#1E3A5F]">Accès de supervision</h3>
          <p className="mt-1 text-sm leading-6 text-slate-500">Les modules sensibles restent protégés par votre session administrateur.</p>
          <div className="mt-5 space-y-3">
            <Link href="/settings" className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition-colors hover:border-[#D4AF37] hover:bg-[#D4AF37]/5">
              <FileSpreadsheet className="text-emerald-600" size={19} />
              <span className="flex-1 text-sm font-semibold text-slate-700">Exports et identité</span>
              <ArrowRight className="text-slate-400" size={16} />
            </Link>
            <Link href="/members" className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition-colors hover:border-[#D4AF37] hover:bg-[#D4AF37]/5">
              <UserRoundCheck className="text-[#1E3A5F]" size={19} />
              <span className="flex-1 text-sm font-semibold text-slate-700">Traiter les inscriptions</span>
              <ArrowRight className="text-slate-400" size={16} />
            </Link>
            <Link href="/couples" className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition-colors hover:border-[#D4AF37] hover:bg-[#D4AF37]/5">
              <Heart className="text-[#D4AF37]" size={19} />
              <span className="flex-1 text-sm font-semibold text-slate-700">Suivre les couples</span>
              <ArrowRight className="text-slate-400" size={16} />
            </Link>
          </div>
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-3 text-xs leading-5 text-slate-500">
            <Clock3 size={15} className="shrink-0 text-slate-400" /> Actualisez cette page après une opération importante pour obtenir une vue à jour.
          </div>
        </section>
      </div>

      <AuditJournal logs={data.auditLogs} />
    </div>
  );
}
