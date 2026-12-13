import { useState } from "react";
import { mobilityExercises } from "../data/mobilityExercises";
import { sessions } from "../data/sessions";

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}

export function ExercisesPage() {
  const [query, setQuery] = useState("");
  const visible = [...mobilityExercises].sort((a, b) => a.name.localeCompare(b.name, "es"))
    .filter((exercise) => normalize([exercise.name, exercise.capacity, exercise.mobility.bodyArea, ...exercise.mobility.tags, ...exercise.equipment].join(" ")).includes(normalize(query.trim())));
  return <div className="page-stack">
    <div className="page-heading"><div><p className="eyebrow">BIBLIOTECA DE MOVIMIENTO</p>
      <h1>Todos los ejercicios</h1><p className="page-subtitle">Consulta la técnica y las sesiones que incluyen cada ejercicio.</p></div></div>
    <div className="exercise-catalog-search"><label htmlFor="exercise-search">Buscar por nombre, zona o material</label>
      <input id="exercise-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ej. cadera, respiración…" />
      <p role="status">{visible.length} de {mobilityExercises.length} ejercicios</p></div>
    {visible.length === 0 ? <section className="empty-state card-surface"><h2>No hay ejercicios que coincidan</h2>
      <p>Prueba otra búsqueda.</p><button className="button button-dark" type="button" onClick={() => setQuery("")}>Mostrar todos</button></section> :
      <section className="exercise-catalog" aria-label="Catálogo de ejercicios">
        {visible.map((exercise) => {
          const included = sessions.filter((session) => session.routines.some((routine) => routine.exercises.some(({ exerciseId }) => exerciseId === exercise.id)));
          return <article className="exercise-catalog-card card-surface" key={exercise.id}>
            <p className="eyebrow">{exercise.mobility.kind} · {exercise.mobility.bodyArea}</p><h2>{exercise.name}</h2>
            <p className="exercise-catalog-description">{exercise.description}</p>
            <p><strong>Sesiones:</strong> {included.map((session) => `${session.name}${session.provisional ? " (provisional)" : ""}`).join(", ") || "Ninguna"}</p>
            <p className="exercise-catalog-equipment"><strong>Material:</strong> {exercise.equipment.join(", ") || "Sin material"}</p>
            <details className="exercise-catalog-technique"><summary>Técnica y seguridad</summary>
              <p><strong>Objetivo:</strong> {exercise.mobility.objective}</p>
              <p><strong>Posición inicial:</strong> {exercise.mobility.initialPosition}</p>
              <ol>{exercise.instructions.map((text) => <li key={text}>{text}</li>)}</ol>
              <p><strong>Respiración:</strong> {exercise.mobility.breathing}</p>
              {exercise.mobility.catalogDetails && <>
                <p><strong>Nombre en inglés:</strong> {exercise.mobility.catalogDetails.englishName}</p>
                <h3>Propuesta inicial</h3>
                <p>Orientativa y ajustable según tolerancia y nivel; no es una sesión asignada.</p>
                <p><strong>Series:</strong> {exercise.mobility.catalogDetails.sets}</p>
                <p><strong>Repeticiones o duración:</strong> {exercise.mobility.catalogDetails.target}</p>
                <p><strong>Descanso:</strong> {exercise.mobility.catalogDetails.rest}</p>
                <p><strong>Músculos implicados:</strong> {exercise.mobility.catalogDetails.muscles}</p>
                {exercise.mobility.catalogDetails.secondaryMuscles && <p><strong>Músculos secundarios:</strong> {exercise.mobility.catalogDetails.secondaryMuscles}</p>}
                {exercise.mobility.catalogDetails.note && <p><strong>Nota:</strong> {exercise.mobility.catalogDetails.note}</p>}
                <p><strong>Secuencia visual:</strong> {exercise.mobility.catalogDetails.visualSequence}</p>
              </>}
              <h3>Indicaciones técnicas</h3><ul>{exercise.mobility.techniqueTips.map((text) => <li key={text}>{text}</li>)}</ul>
              <h3>Errores habituales</h3><ul>{exercise.mobility.commonMistakes.map((text) => <li key={text}>{text}</li>)}</ul>
              <h3>Precauciones y adaptaciones</h3><ul>{exercise.safetyTips.map((text) => <li key={text}>{text}</li>)}</ul>
            </details>
          </article>;
        })}
      </section>}
  </div>;
}
