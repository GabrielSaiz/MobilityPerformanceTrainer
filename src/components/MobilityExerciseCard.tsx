import { Check, Circle, Clock3 } from "lucide-react";
import { CountdownPanel, type CountdownController } from "./RestTimer";
import type { MobilityExercise, MobilityRoutineExercise } from "../types/mobility";

export function formatMobilityDose(item: MobilityRoutineExercise): string {
  const { target } = item;
  if (target.note) return target.note;
  if (target.kind === "duration") {
    if (target.durationSeconds === undefined) throw new Error("A duration target must define its seconds.");
    return `${target.durationSeconds} segundos${target.perSide ? " por lado" : " en total"}`;
  }
  if (target.kind === "instruction") return "Sigue las instrucciones";

  let repetitions: string;
  if (target.repetitions !== undefined) repetitions = `${target.repetitions}`;
  else if (target.minimumRepetitions !== undefined && target.maximumRepetitions !== undefined) {
    repetitions = `${target.minimumRepetitions}-${target.maximumRepetitions}`;
  } else if (target.minimumRepetitions !== undefined) repetitions = `al menos ${target.minimumRepetitions}`;
  else if (target.maximumRepetitions !== undefined) repetitions = `hasta ${target.maximumRepetitions}`;
  else throw new Error("A repetition target must define a count or range.");

  return `${repetitions} repeticiones${target.perSide ? " por lado" : ""}`;
}

export function MobilityExerciseCard({ exercise, item, completedSets, started, finished, timer, onToggleSet }: {
  exercise: MobilityExercise;
  item: MobilityRoutineExercise;
  completedSets: boolean[];
  started: boolean;
  finished: boolean;
  timer: CountdownController;
  onToggleSet: (index: number) => void;
}) {
  const { mobility } = exercise;
  const { target } = item;
  const seconds = target.kind === "duration" ? target.durationSeconds : item.holdSeconds;
  const isComplete = completedSets.filter(Boolean).length === item.sets;
  const dose = formatMobilityDose(item);

  return (
    <article className={`runner-exercise mobility-exercise${isComplete ? " exercise-done" : ""}`}>
      <div className="runner-exercise-top">
        <div>
          <p className="eyebrow">{mobility.kind}</p>
          <h3>{exercise.name}</h3>
          <p className="mobility-dose">{dose}{item.holdSeconds && ` + ${item.holdSeconds} segundos de estiramiento por lado`}</p>
        </div>
        {(started || finished) && <span className="exercise-set-count">{completedSets.filter(Boolean).length}/{item.sets}</span>}
      </div>
      <p>{exercise.description}</p>
      <ol className="mobility-schematic" aria-label={`Esquema de ${exercise.name}`}>
        {mobility.schematic.map((line) => <li key={line}>{line}</li>)}
      </ol>
      {(started || finished) && (
        <div className="mobility-series" role="group" aria-label={`Series de ${exercise.name}`}>
          {Array.from({ length: item.sets }, (_, index) => {
            const done = completedSets[index] === true;
            const sideLabel = target.perSide ? ` · Lado ${index + 1}` : "";
            const timerMatches = timer.countdown?.exerciseId === exercise.id && timer.countdown.setIndex === index;
            return (
              <div key={index} className="mobility-series-item">
                {started && seconds !== undefined && !done && (
                  <button type="button" className="rest-start-button countdown-start"
                    onClick={() => timer.begin("exercise", exercise.id, `${exercise.name}${sideLabel}`, seconds, index)}>
                    <Clock3 size={14} aria-hidden="true" />
                    {item.holdSeconds ? "Empezar estiramiento" : "Empezar"} · {seconds} s{sideLabel}
                  </button>
                )}
                {timerMatches && <CountdownPanel timer={timer} onCancel={timer.cancel} />}
                <button type="button" className={`set-toggle${done ? " set-complete" : ""}`}
                  disabled={finished}
                  aria-pressed={done}
                  aria-label={`Serie ${index + 1}${sideLabel} · ${done ? "Hecha" : "Marcar"}`}
                  onClick={() => {
                    if (timerMatches) timer.cancel();
                    onToggleSet(index);
                  }}>
                  {done ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                  <span>Serie {index + 1}{sideLabel}</span>
                  <span className="set-toggle-status">{done ? "Hecha" : "Marcar"}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
      <details className="exercise-catalog-technique">
        <summary>Técnica y seguridad</summary>
        <dl className="mobility-details">
          <dt>Zona principal</dt><dd>{mobility.bodyArea}</dd>
          <dt>Objetivo</dt><dd>{mobility.objective}</dd>
          <dt>Posición inicial</dt><dd>{mobility.initialPosition}</dd>
          <dt>Material</dt><dd>{exercise.equipment.length ? exercise.equipment.join(", ") : "Sin material"}</dd>
        </dl>
        <h4>Cómo hacerlo</h4>
        <ol>{exercise.instructions.map((text) => <li key={text}>{text}</li>)}</ol>
        <h4>Respiración</h4><p>{mobility.breathing}</p>
        <h4>Indicaciones técnicas</h4>
        <ul>{mobility.techniqueTips.map((text) => <li key={text}>{text}</li>)}</ul>
        <h4>Errores habituales</h4>
        <ul>{mobility.commonMistakes.map((text) => <li key={text}>{text}</li>)}</ul>
        <h4>Precauciones y adaptaciones</h4>
        <ul>{exercise.safetyTips.map((text) => <li key={text}>{text}</li>)}</ul>
      </details>
    </article>
  );
}
