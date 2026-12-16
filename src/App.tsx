import { useState, type SetStateAction } from "react";
import { Check, Clock3 } from "lucide-react";
import { mobilityExercises } from "./data/mobilityExercises";
import { mobilityRoutines } from "./data/mobilityRoutines";
import { sessions } from "./data/sessions";
import { MobilityPage } from "./pages/MobilityPage";
import { DashboardPage } from "./pages/DashboardPage";
import { PlanPage } from "./pages/PlanPage";
import { ExercisesPage } from "./pages/ExercisesPage";
import { AppShell, type AppPage } from "./components/AppShell";
import { HistoryTransfer } from "./components/HistoryTransfer";
import { SessionElapsed } from "./components/SessionElapsed";
import { mergeHistory, parseHistory } from "./services/historyTransfer";
import { loadState, saveState, type AppState } from "./services/storage";
import { createMobilitySession, type MobilitySession } from "./types/mobility";
import { formatDuration } from "./utils/format";

export default function App() {
  const [initial] = useState(() => {
    try { return { state: loadState(), error: null }; }
    catch (error) { return { state: null, error: error instanceof Error ? error.message : "Error desconocido" }; }
  });
  const [state, setState] = useState<AppState | null>(initial.state);
  const [error, setError] = useState<string | null>(initial.error);
  const [page, setPage] = useState<AppPage>("home");
  const [selectedId, setSelectedId] = useState(initial.state?.active?.definitionId ?? sessions[0].id);
  const [notice, setNotice] = useState("");

  if (!state) return <main className="storage-error" role="alert">
    <h1>No se pudieron cargar tus datos</h1><p>{error}</p>
    <p>No se han sobrescrito los datos. Comprueba el almacenamiento del navegador.</p>
  </main>;

  function persist(next: AppState): boolean {
    try {
      saveState(next);
      setState(next);
      setError(null);
      return true;
    } catch (cause) {
      setError(`No se pudo guardar el progreso: ${cause instanceof Error ? cause.message : "error desconocido"}`);
      return false;
    }
  }

  const active = state.active;
  const definition = sessions.find((session) => session.id === (active?.definitionId ?? selectedId));
  if (!definition) return <main className="storage-error" role="alert">
    <h1>Sesión desconocida</h1><p>No se han modificado los datos guardados.</p>
  </main>;

  const equipment = [...new Set(definition.routines.flatMap((routine) =>
    routine.exercises.flatMap(({ exerciseId }) => {
      const exercise = mobilityExercises.find(({ id }) => id === exerciseId);
      if (!exercise) throw new Error(`Unknown exercise: ${exerciseId}`);
      return exercise.equipment;
    })))];

  function updateProgress(update: SetStateAction<MobilitySession>) {
    if (!active) return;
    const progress = typeof update === "function" ? update(active.progress) : update;
    persist({ ...state!, active: { ...active, progress } });
  }

  function start() {
    if (active) return;
    const progress = createMobilitySession();
    progress.routineId = definition!.routines[0].id;
    const next = {
      id: crypto.randomUUID(), definitionId: definition!.id,
      startedAt: Date.now(), progress,
    };
    if (persist({ ...state!, active: next })) {
      setNotice("");
      setPage("workout");
    }
  }

  function finish() {
    if (!active) return;
    const finishedAt = Date.now();
    const runs = Object.fromEntries(Object.entries(active.progress.runs).map(([id, run]) =>
      [id, run && { ...run, finishedAt: run.finishedAt ?? finishedAt }]));
    const finished = { ...active, finishedAt, progress: { ...active.progress, runs } };
    if (persist({ ...state!, active: null, history: [finished, ...state!.history] })) {
      setPage("home");
      setNotice("Sesión guardada en el historial");
    }
  }

  function openSession(id: string) {
    setSelectedId(id);
    setPage("workout");
  }

  return <AppShell page={page} onNavigate={setPage}>
        {error && <p role="alert" className="error-banner">{error}</p>}
        {page === "home" && <>
          {notice && <p role="status">{notice}</p>}
          <DashboardPage active={active} history={state.history} onOpen={openSession} onNavigate={setPage} />
        </>}
        {page === "plan" && <PlanPage active={active} history={state.history} onOpen={openSession} />}
        {page === "exercises" && <ExercisesPage />}
        {page === "workout" && !active && <div className="page-stack">
          <section className="workout-picker" aria-label="Elegir sesión">
            <p className="eyebrow">ELIGE TU SESIÓN</p>
            <div className="workout-picker-options">{sessions.map((session) =>
              <button type="button" key={session.id} className={`workout-picker-option${selectedId === session.id ? " is-selected" : ""}`}
                aria-pressed={selectedId === session.id} onClick={() => setSelectedId(session.id)}>
                <strong>{session.name}</strong><span>{session.routines.length} rutinas</span>
              </button>)}</div>
          </section>
          <div className="page-heading"><div><p className="eyebrow">TU SESIÓN DE MOVILIDAD</p>
            <h1>{definition.name}</h1><p className="page-subtitle">{definition.description}</p></div></div>
          <section className="workout-intro card-surface">
            <h2>Así será la sesión</h2>
            <p>Inicia las rutinas que quieras y finaliza la sesión cuando hayas terminado.</p>
            <p><strong>Material necesario</strong></p>
            {equipment.length > 0
              ? <ul aria-label="Material necesario">{equipment.map((item) => <li key={item}>{item}</li>)}</ul>
              : <p>Sin material</p>}
            <button type="button" className="button button-dark" onClick={start}>Empezar sesión</button>
          </section>
          <section className="exercise-preview" aria-label="Rutinas de la sesión">
            {definition.routines.map((routine) => <article className="exercise-group routine-preview" key={routine.id}>
              <div className="routine-preview-heading"><div><h2>{routine.name}</h2><p>{routine.description}</p></div>
                <span>{routine.exercises.length} ejercicios</span></div>
              <ol className="routine-preview-list" aria-label={`Ejercicios de ${routine.name}`}>{routine.exercises.map(({ exerciseId }, index) =>
                <li key={exerciseId}>
                  <span className="routine-preview-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <span>{mobilityExercises.find((exercise) => exercise.id === exerciseId)?.name ?? exerciseId}</span>
                </li>)}</ol>
            </article>)}
          </section>
        </div>}
        {page === "workout" && active && <>
          {selectedId !== active.definitionId && <p className="inline-notice" role="status">
            Tienes {definition.name} en curso. Finalízala antes de empezar otra sesión.
          </p>}
          <SessionElapsed startedAt={active.startedAt} />
          <div className="mobility-session-actions">
            <button className="button" onClick={() => setPage("home")}>Volver</button>
            <button className="button button-dark" onClick={finish}>Finalizar sesión completa</button>
          </div>
          <MobilityPage session={active.progress} onChange={updateProgress} routines={definition.routines} />
        </>}
        {page === "history" && <div className="page-stack">
          <div className="page-heading"><div><p className="eyebrow">TU RECORRIDO</p><h1>Historial</h1>
            <p className="page-subtitle">Sesiones guardadas en este dispositivo.</p></div>
            <div className="history-total"><strong>{state.history.length}</strong><span>SESIONES</span></div></div>
          <HistoryTransfer sessions={state.history} onImport={(text) => {
            const result = mergeHistory(state.history, parseHistory(text), state.active?.id);
            saveState({ ...state, history: result.history });
            setState({ ...state, history: result.history });
            return result;
          }} />
          {state.history.length === 0 ? <section className="empty-state card-surface">
            <h2>Todavía no hay sesiones</h2><p>Al finalizar una sesión aparecerá aquí.</p></section> :
            <section className="history-list" aria-label="Sesiones finalizadas">
              {state.history.map((item) => {
                const session = sessions.find((entry) => entry.id === item.definitionId);
                const count = Object.values(item.progress.completedSets).reduce((total, sets) =>
                  total + (sets?.filter(Boolean).length ?? 0), 0);
                return <article className="history-card card-surface" key={item.id}>
                  <div className="history-card-top">
                    <span className="history-check"><Check size={15} aria-hidden="true" /></span>
                    <div className="history-card-heading">
                      <p className="eyebrow">{new Intl.DateTimeFormat("es", { dateStyle: "long", timeStyle: "short" }).format(item.startedAt)}</p>
                      <h2>{session?.name ?? item.definitionId}</h2>
                    </div>
                  </div>
                  <div className="history-metrics"><span><Clock3 size={15} aria-hidden="true" /> {formatDuration(Math.max(0, Math.floor((item.finishedAt - item.startedAt) / 1000)))}</span>
                    <span><Check size={15} aria-hidden="true" /> {count} {count === 1 ? "serie" : "series"}</span></div>
                  <ul>{Object.entries(item.progress.runs).map(([id, run]) => {
                    if (!run) return null;
                    const routine = session?.routines.find((entry) => entry.id === id) ??
                      mobilityRoutines.find((entry) => entry.id === id);
                    return <li key={id}>{routine?.name ?? id} · {formatDuration(Math.max(0, Math.floor(((run.finishedAt ?? item.finishedAt) - run.startedAt) / 1000)))}
                      <ul>{routine?.exercises.filter((exercise) => item.progress.completedSets[exercise.exerciseId]?.some(Boolean)).map((exercise) =>
                        <li key={exercise.exerciseId}>{mobilityExercises.find((entry) => entry.id === exercise.exerciseId)?.name ?? exercise.exerciseId}
                          {" · "}{item.progress.completedSets[exercise.exerciseId]?.filter(Boolean).length}/{exercise.sets}</li>)}</ul>
                    </li>;
                  })}</ul>
                </article>;
              })}
            </section>}
        </div>}
  </AppShell>;
}
