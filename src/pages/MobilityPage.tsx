import { Clock3 } from "lucide-react";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { mobilityExercises } from "../data/mobilityExercises";
import { mobilityRoutines } from "../data/mobilityRoutines";
import type { MobilityRoutine, MobilitySession } from "../types/mobility";
import { MobilityExerciseCard } from "../components/MobilityExerciseCard";
import { useCountdown } from "../components/RestTimer";
import { formatDuration } from "../utils/format";

export function MobilityPage({ session, onChange, routines = mobilityRoutines }: {
  session: MobilitySession;
  onChange: Dispatch<SetStateAction<MobilitySession>>;
  routines?: MobilityRoutine[];
}) {
  const timer = useCountdown();
  const [now, setNow] = useState(Date.now);
  const run = session.runs[session.routineId];
  const started = run !== undefined && run.finishedAt === null;
  useEffect(() => {
    if (!started) return;
    const updateTime = () => setNow(Date.now());
    updateTime();
    const intervalId = window.setInterval(updateTime, 1000);
    document.addEventListener("visibilitychange", updateTime);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", updateTime);
    };
  }, [started, run?.startedAt, session.routineId]);
  const routine = routines.find(({ id }) => id === session.routineId);
  if (!routine) throw new Error(`Unknown mobility routine: ${session.routineId}`);
  const totalSeries = routine.exercises.reduce((total, { sets }) => total + sets, 0);
  const doneSeries = routine.exercises.reduce((total, { exerciseId }) =>
    total + (session.completedSets[exerciseId]?.filter(Boolean).length ?? 0), 0);

  const startSession = () => {
    timer.cancel();
    const startedAt = Date.now();
    onChange((current) => ({
      ...current,
      runs: { ...current.runs, [routine.id]: { startedAt, finishedAt: null } },
      completedSets: Object.fromEntries(Object.entries(current.completedSets)
        .filter(([id]) => !routine.exercises.some(({ exerciseId }) => exerciseId === id))),
    }));
  };

  return (
    <div className="page-stack mobility-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">MOVIMIENTO SIN PRISAS</p>
          <h1>Rutinas de movilidad</h1>
          <p className="page-subtitle">Elige una rutina. Consulta la técnica y adapta el recorrido.</p>
        </div>
      </div>
      <section className="workout-picker" aria-label="Elegir rutina de movilidad">
        <div className="workout-picker-options">
          {routines.map((option) => (
            <button type="button" key={option.id} aria-pressed={option.id === routine.id}
              className={`workout-picker-option${option.id === routine.id ? " is-selected" : ""}`}
              onClick={() => {
                timer.cancel();
                onChange((current) => ({ ...current, routineId: option.id }));
              }}>
              <strong>{option.name}</strong>
              <span>{option.exercises.length} ejercicios</span>
            </button>
          ))}
        </div>
      </section>
      <section className="mobility-intro card-surface" aria-label={routine.name}>
        <h2>{routine.name}</h2>
        <p>{routine.description}</p>
        <p><strong>Duración estimada: {Math.round(routine.exercises.reduce((total, item) => total + item.estimatedSeconds, 0) / 60)} min.</strong>{" "}
          Incluye cambios de posición. Las repeticiones no tienen cuenta atrás ni límite de tiempo.</p>
        <p>Busca tensión muscular tolerable, nunca dolor articular o punzante. Reduce el recorrido o detente si aparece dolor.
          Estas indicaciones no sustituyen una valoración profesional.</p>
        {run && (
          <div className="elapsed-time" role="timer" aria-label="Tiempo de rutina">
            <Clock3 size={16} aria-hidden="true" />
            <span>Tiempo de rutina: {formatDuration(Math.max(0, Math.floor(((run.finishedAt ?? now) - run.startedAt) / 1000)))}</span>
          </div>
        )}
        {run?.finishedAt != null && <p role="status">Rutina finalizada</p>}
        <div className="mobility-session-actions">
          {!started ? (
            <button type="button" className="button button-dark"
              onClick={startSession}>{run ? "Empezar de nuevo" : "Empezar rutina"}</button>
          ) : (
            <>
              <button type="button" className="button button-dark" onClick={() => {
                timer.cancel();
                const finishedAt = Date.now();
                onChange((current) => {
                  const currentRun = current.runs[routine.id];
                  if (!currentRun || currentRun.finishedAt !== null) return current;
                  return { ...current, runs: { ...current.runs, [routine.id]: { ...currentRun, finishedAt } } };
                });
              }}>Finalizar rutina</button>
              <button type="button" className="button" onClick={startSession}>Reiniciar rutina</button>
            </>
          )}
        </div>
        {run && <p role="status" aria-label="Progreso de movilidad">
          {doneSeries === totalSeries ? "Rutina completada" : `${doneSeries} de ${totalSeries} series completadas`}
        </p>}
        <details className="mobility-help">
          <summary>Series, temporizadores y progreso</summary>
          <p>Un ejercicio por lado tiene dos series: haz un lado en la primera y el contrario en la segunda.
            En movimientos alternos, cuenta las repeticiones hacia cada lado. Marca cada serie manualmente al terminar.</p>
          <p>Iniciar otro temporizador sustituye al anterior. Salir de Movilidad o cambiar de rutina lo cancela, pero conserva las marcas.</p>
          <p>El tiempo de cada rutina sigue contando hasta pulsar Finalizar rutina.
            Finalizar conserva el tiempo y las marcas; empezar de nuevo o reiniciar la rutina los pone a cero solo en esa rutina.</p>
          <p>El progreso se guarda en este dispositivo. Al finalizar la sesión completa se guarda en el historial.</p>
        </details>
      </section>
      {routine.blocks.map((block) => {
        const items = routine.exercises.filter((item) => item.block === block.id);
        return (
          <section key={block.id} className="mobility-block" aria-labelledby={`mobility-${block.id}`}>
            <div className="section-heading">
              <div>
                <h2 id={`mobility-${block.id}`}>{block.title}</h2>
                <p>{block.note} · ≈ {Math.round(items.reduce((total, item) => total + item.estimatedSeconds, 0) / 60)} min</p>
              </div>
            </div>
            {items.map((item) => {
              const exercise = mobilityExercises.find(({ id }) => id === item.exerciseId);
              if (!exercise) throw new Error(`Mobility exercise missing: ${item.exerciseId}`);
              return <MobilityExerciseCard key={exercise.id}
                exercise={exercise} item={item} started={started} finished={run?.finishedAt != null} timer={timer}
                completedSets={session.completedSets[exercise.id] ?? []}
                onToggleSet={(index) => onChange((current) => {
                  const sets = current.completedSets[exercise.id] ?? Array.from({ length: item.sets }, () => false);
                  return { ...current, completedSets: { ...current.completedSets,
                    [exercise.id]: sets.map((done, setIndex) => setIndex === index ? !done : done),
                  } };
                })} />;
            })}
          </section>
        );
      })}
    </div>
  );
}
