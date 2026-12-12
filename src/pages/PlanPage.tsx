import { ArrowRight } from "lucide-react";
import { sessions } from "../data/sessions";
import type { ActiveSession, FinishedSession } from "../services/storage";
import { getMondayOfWeek } from "../utils/format";

export function PlanPage({ active, history, onOpen }: {
  active: ActiveSession | null;
  history: FinishedSession[];
  onOpen: (id: string) => void;
}) {
  const monday = getMondayOfWeek(new Date());
  const nextMonday = new Date(monday);
  nextMonday.setDate(nextMonday.getDate() + 7);
  return <div className="page-stack">
    <div className="page-heading"><div><p className="eyebrow">TU PLAN DE MOVILIDAD</p>
      <h1>Una semana a tu ritmo.</h1><p className="page-subtitle">Elige qué sesión hacer cada día; no hay días asignados.</p></div>
      <span className="plan-week-label">Semana del {new Intl.DateTimeFormat("es", { day: "numeric", month: "short" }).format(monday)}</span>
    </div>
    <section className="calendar-list" aria-label="Sesiones de la semana">
      {sessions.map((session, index) => {
        const count = history.filter((item) => item.definitionId === session.id && item.finishedAt >= monday.getTime() && item.finishedAt < nextMonday.getTime()).length;
        return <article className="calendar-item calendar-available" key={session.id}>
          <div className="calendar-date"><span>SESIÓN</span><strong>{String(index + 1).padStart(2, "0")}</strong></div>
          <div className="calendar-item-main"><div className="calendar-title-row"><h2>{session.name}</h2>
            {active?.definitionId === session.id && <span className="calendar-status status-active">En curso</span>}</div>
            <p>{session.description} {session.provisional && <strong>Sesión provisional.</strong>}</p>
            <p>{session.routines.length} rutinas · {count} {count === 1 ? "sesión guardada" : "sesiones guardadas"} esta semana</p>
          </div>
          <button className="calendar-action" type="button" aria-label={`Abrir sesión: ${session.name}`} onClick={() => onOpen(session.id)}>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </article>;
      })}
    </section>
  </div>;
}
