import { BookOpen, CalendarDays, ChartNoAxesCombined, House, PersonStanding, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type AppPage = "home" | "plan" | "workout" | "exercises" | "history";

const navigation: { id: AppPage; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Inicio", icon: House },
  { id: "plan", label: "Semana", icon: CalendarDays },
  { id: "workout", label: "Entrenar", icon: PersonStanding },
  { id: "exercises", label: "Ejercicios", icon: BookOpen },
  { id: "history", label: "Historial", icon: ChartNoAxesCombined },
];

export function AppShell({ page, onNavigate, children }: {
  page: AppPage;
  onNavigate: (page: AppPage) => void;
  children: ReactNode;
}) {
  const links = navigation.map(({ id, label, icon: Icon }) =>
    <button key={id} type="button" className={`navigation-link${page === id ? " is-active" : ""}`}
      aria-current={page === id ? "page" : undefined} onClick={() => onNavigate(id)}>
      <Icon size={19} aria-hidden="true" /><span>{label}</span>
    </button>);

  return <div className="app-shell">
    <aside className="side-rail">
      <div className="brand"><span className="brand-mark" aria-hidden="true">M</span><strong>MOBILITY TRAINER</strong></div>
      <nav className="side-navigation" aria-label="Navegación principal">{links}</nav>
    </aside>
    <div className="main-column">
      <header className="top-bar"><strong>MOBILITY TRAINER</strong></header>
      <main className="page-content">{children}</main>
      <nav className="bottom-navigation" aria-label="Navegación principal"><div>{links}</div></nav>
    </div>
  </div>;
}
