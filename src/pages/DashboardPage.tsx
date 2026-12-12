import { ArrowRight, Check, Clock3, Sparkles } from "lucide-react";
import { sessions } from "../data/sessions";
import type { ActiveSession, FinishedSession } from "../services/storage";
import { getMondayOfWeek } from "../utils/format";
import type { AppPage } from "../components/AppShell";

export function DashboardPage({ active, history, onOpen, onNavigate }: {
  active: ActiveSession | null;
  history: FinishedSession[];
  onOpen: (id: string) => void;
  onNavigate: (page: AppPage) => void;
}) {
  const now = new Date();
  const monday = getMondayOfWeek(now).getTime();
  const nextMonday = getMondayOfWeek(now);
  nextMonday.setDate(nextMonday.getDate() + 7);
  const thisWeek = history.filter(({ finishedAt }) => finishedAt >= monday && finishedAt < nextMonday.getTime());
  const session = sessions.find(({ id }) => id === active?.definitionId)
    ?? sessions.find(({ id }) => !thisWeek.some((item) => item.definitionId === id))
    ?? sessions[0];
  return <div className="page-stack">
    <div className="page-heading"><div>
      <p className="eyebrow">{new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long" }).format(now)}</p>
      <h1>Tu semana, en movimiento.</h1>
      <p className="page-subtitle">Dedica un momento a moverte a tu ritmo.</p>
    </div></div>
    <section className="dashboard-hero" aria-labelledby="next-session-title">
      <div className="hero-copy">
        <span className="hero-kicker">{active ? "SESIÓN EN CURSO" : "TU PRÓXIMA SESIÓN"}</span>
        <h2 id="next-session-title">{session.name}</h2><p>{session.description}</p>
        {session.provisional && <p>Sesión provisional</p>}
        <div className="hero-meta"><span><Clock3 size={15} aria-hidden="true" /> {session.routines.length} rutinas</span></div>
        <button className="button button-lime" type="button" onClick={() => onOpen(session.id)}>
          {active ? "Continuar sesión" : "Ver sesión"} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="court-line court-line-one" /><div className="court-circle" /></div>
    </section>
    <section className="dashboard-grid" aria-label="Resumen de movilidad">
      <article className="stat-card"><span className="stat-icon stat-icon-lime"><Check size={18} aria-hidden="true" /></span>
        <div><p className="stat-label">Esta semana</p><p className="stat-value">{thisWeek.length}</p><p className="stat-caption">sesiones guardadas</p></div></article>
      <article className="stat-card"><span className="stat-icon stat-icon-sage"><Sparkles size={18} aria-hidden="true" /></span>
        <div><p className="stat-label">Tu progreso</p><p className="stat-date">{history.length} {history.length === 1 ? "sesión registrada" : "sesiones registradas"}</p>
          <button className="text-button" type="button" onClick={() => onNavigate("history")}>Ver historial <ArrowRight size={14} aria-hidden="true" /></button></div></article>
    </section>
    <section className="week-preview"><div className="section-heading"><div><p className="eyebrow">PLAN SEMANAL</p>
      <h2>Elige tu ritmo</h2></div><button className="text-button" type="button" onClick={() => onNavigate("plan")}>
        Ver semana <ArrowRight size={14} aria-hidden="true" /></button></div>
      <p>Puedes elegir cualquiera de las tres sesiones el día que prefieras.</p>
    </section>
  </div>;
}
