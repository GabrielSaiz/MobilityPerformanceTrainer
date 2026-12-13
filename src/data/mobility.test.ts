import { describe, expect, it } from "vitest";
import { mobilityExercises } from "./mobilityExercises";
import { mobilityRoutines, sessionSpecificRoutines } from "./mobilityRoutines";
import { sessions } from "./sessions";

const allRoutines = [...mobilityRoutines, ...sessionSpecificRoutines];

describe("mobility catalog", () => {
  it("defines four distinct sessions with valid routines and clearly marks examples", () => {
    expect(sessions.map(({ id }) => id)).toEqual(["session-1", "session-2", "session-3", "session-4"]);
    expect(sessions.map(({ provisional }) => provisional)).toEqual([false, true, true, true]);
    expect(sessions[0].routines.map(({ id }) => id)).toEqual(mobilityRoutines.map(({ id }) => id));
    expect(sessions.map(({ routines }) => routines.map(({ id }) => id))).toEqual([
      ["activation", "thoracic", "hip", "lumbar", "posterior"],
      ["activation", "thoracic", "hip-strength"],
      ["activation", "thoracic", "hip-depth"],
      ["activation", "thoracic", "hip-band-control"],
    ]);
    for (const session of sessions) {
      expect(session.routines.length).toBeGreaterThan(0);
      expect(new Set(session.routines.map(({ id }) => id)).size).toBe(session.routines.length);
      expect(session.routines.every((routine) => mobilityRoutines.some((original) =>
        original.id === routine.id &&
        original.exercises.length === routine.exercises.length &&
        original.exercises.every((exercise) => routine.exercises.includes(exercise))) ||
        sessionSpecificRoutines.some((original) =>
          original.id === routine.id &&
          original.exercises.length === routine.exercises.length &&
          original.exercises.every((exercise) => routine.exercises.includes(exercise))))).toBe(true);
    }
  });

  it("includes activation and thoracic routines in every session", () => {
    for (const session of sessions) {
      expect(session.routines.map(({ id }) => id)).toEqual(expect.arrayContaining(["activation", "thoracic"]));
    }
  });

  it("preserves session 1 hip order and assigns distinct hip routines to the provisional sessions", () => {
    const session1 = sessions.find(({ id }) => id === "session-1")!;
    const session2 = sessions.find(({ id }) => id === "session-2")!;
    const session3 = sessions.find(({ id }) => id === "session-3")!;
    const session4 = sessions.find(({ id }) => id === "session-4")!;
    const ids = session1.routines.find(({ id }) => id === "hip")!.exercises.map(({ exerciseId }) => exerciseId);
    expect(ids).toEqual([
      "mobility_supine_windshield_wipers", "mobility_90_90_hip_switch",
      "mobility_90_90_forward_lean", "mobility_adductor_rock_back",
      "mobility_seated_hip_internal_rotation", "mobility_90_90_external_rotation",
      "mobility_half_kneeling_hip_flexor_stretch",
    ]);
    expect(session2.routines.find(({ id }) => id === "hip-strength")?.name)
      .toBe("Fuerza y estabilidad de cadera");
    expect(session3.routines.find(({ id }) => id === "hip-depth")?.name)
      .toBe("Movilidad de cadera en posiciones profundas");
    expect(session4.routines.find(({ id }) => id === "hip-band-control")?.name)
      .toBe("Fuerza y control de cadera con banda");
    expect(session3.routines.some(({ id }) => ["hip", "lumbar", "posterior"].includes(id))).toBe(false);
    expect(session2.routines.find(({ id }) => id === "hip-strength")?.exercises.map(({ exerciseId }) => exerciseId))
      .toEqual([
        "side-lying-straight-leg-raise", "half-kneeling-lateral-adductor-mobility",
        "half-kneeling-hip-flexor-mobility", "glute-bridge", "dead-bug",
        "mobility_half_kneeling_hip_flexor_stretch", "hamstring-bridge-heels-chair",
      ]);
    expect(session3.routines.find(({ id }) => id === "hip-depth")?.exercises.map(({ exerciseId }) => exerciseId))
      .toEqual([
        "deep-squat-weight-shift", "deep-squat-toe-grab-leg-extension", "elephant-walk",
        "mobility_rocking_back", "mobility_modified_child_pose",
        "mobility_half_kneeling_hip_flexor_stretch",
      ]);
    expect(session4.routines.find(({ id }) => id === "hip-band-control")?.exercises.map(({ exerciseId }) => exerciseId))
      .toEqual([
        "seated-hip-external-rotation-band", "seated-banded-hip-flexion",
        "seated-banded-hip-abduction", "seated-banded-hip-internal-rotation",
        "seated-banded-hip-external-rotation", "standing-banded-hip-circles",
        "glute-bridge-march", "banded-psoas-march",
      ]);
  });

  it("defines 46 complete exercises with concise three-line movement schematics", () => {
    expect(mobilityExercises).toHaveLength(46);
    expect(new Set(mobilityExercises.map(({ id }) => id)).size).toBe(46);
    for (const exercise of mobilityExercises) {
      expect(exercise.mobility.schematic).toHaveLength(3);
      expect(exercise.mobility.schematic.every((line) => line.length <= 32 && line.trim().length > 0)).toBe(true);
      for (const field of [exercise.name, exercise.capacity, exercise.mobility.bodyArea]) {
        expect(field.trim().length).toBeGreaterThan(0);
      }
      for (const field of [exercise.description, exercise.mobility.objective,
        exercise.mobility.initialPosition, exercise.mobility.breathing]) {
        expect(field.trim().length).toBeGreaterThan(10);
      }
      for (const list of [exercise.instructions, exercise.safetyTips, exercise.mobility.commonMistakes,
        exercise.mobility.techniqueTips, exercise.mobility.tags]) {
        expect(list.length).toBeGreaterThan(0);
        expect(list.every((text) => text.trim().length > 0)).toBe(true);
      }
    }
  });

  it("includes each new catalog exercise and assigns only the requested movements", () => {
    const ids = [
      "seated-hip-external-rotation-band", "side-lying-straight-leg-raise",
      "seated-banded-hip-flexion", "seated-banded-hip-abduction",
      "seated-banded-hip-internal-rotation", "seated-banded-hip-external-rotation",
      "standing-banded-hip-circles", "deep-squat-weight-shift",
      "deep-squat-toe-grab-leg-extension", "elephant-walk", "quadruped-hip-circles",
      "supine-figure-four-spinal-rotation", "unilateral-happy-baby", "thoracic-rotation-dowel",
      "standing-wall-thoracic-rotation", "glute-bridge-march", "banded-psoas-march",
      "glute-bridge", "dead-bug", "hamstring-bridge-heels-chair",
      "half-kneeling-lateral-adductor-mobility", "half-kneeling-hip-flexor-mobility",
    ];
    const assignedIds = new Set([
      "side-lying-straight-leg-raise", "half-kneeling-lateral-adductor-mobility",
      "half-kneeling-hip-flexor-mobility", "glute-bridge", "dead-bug",
      "hamstring-bridge-heels-chair", "deep-squat-weight-shift",
      "deep-squat-toe-grab-leg-extension", "elephant-walk",
      "seated-hip-external-rotation-band", "seated-banded-hip-flexion",
      "seated-banded-hip-abduction", "seated-banded-hip-internal-rotation",
      "seated-banded-hip-external-rotation", "standing-banded-hip-circles",
      "glute-bridge-march", "banded-psoas-march",
    ]);
    for (const id of ids) {
      const exercise = mobilityExercises.find((entry) => entry.id === id);
      expect(exercise, id).toBeDefined();
      expect(exercise?.mobility.catalogDetails).toMatchObject({
        englishName: expect.any(String), muscles: expect.any(String), sets: expect.any(String),
        target: expect.any(String), rest: expect.any(String), visualSequence: expect.any(String),
      });
      expect(sessions.some((session) => session.routines.some((routine) =>
        routine.exercises.some(({ exerciseId }) => exerciseId === id)))).toBe(assignedIds.has(id));
    }
    expect(mobilityExercises.find(({ id }) => id === "unilateral-happy-baby")?.mobility.catalogDetails?.target)
      .toBe("20-30 segundos");
    expect(mobilityExercises.find(({ id }) => id === "hamstring-bridge-heels-chair")?.mobility.catalogDetails?.note)
      .toContain("puente con talones elevados");
  });

  it("uses the catalog doses for the new hip routines", () => {
    const session2Hip = sessions[1].routines.find(({ id }) => id === "hip-strength")!;
    const session3Hip = sessions[2].routines.find(({ id }) => id === "hip-depth")!;
    expect(session2Hip.exercises.find(({ exerciseId }) => exerciseId === "side-lying-straight-leg-raise"))
      .toMatchObject({ sets: 2, target: { kind: "repetitions", repetitions: 12, perSide: true } });
    expect(session2Hip.exercises.find(({ exerciseId }) => exerciseId === "half-kneeling-lateral-adductor-mobility"))
      .toMatchObject({ sets: 2, target: { kind: "repetitions", repetitions: 8, perSide: true } });
    expect(session2Hip.exercises.find(({ exerciseId }) => exerciseId === "glute-bridge"))
      .toMatchObject({ sets: 2, target: { kind: "repetitions", minimumRepetitions: 12, maximumRepetitions: 15 } });
    expect(session2Hip.exercises.find(({ exerciseId }) => exerciseId === "dead-bug"))
      .toMatchObject({ sets: 2, target: { kind: "repetitions", minimumRepetitions: 8, maximumRepetitions: 10, perSide: true } });
    expect(session2Hip.exercises.find(({ exerciseId }) => exerciseId === "hamstring-bridge-heels-chair"))
      .toMatchObject({ sets: 2, target: { kind: "repetitions", minimumRepetitions: 10, maximumRepetitions: 12 } });
    expect(session3Hip.exercises.find(({ exerciseId }) => exerciseId === "deep-squat-weight-shift"))
      .toMatchObject({ sets: 2, target: { kind: "repetitions", repetitions: 8, perSide: true } });
    expect(session3Hip.exercises.find(({ exerciseId }) => exerciseId === "deep-squat-toe-grab-leg-extension"))
      .toMatchObject({ sets: 2, target: { kind: "repetitions", minimumRepetitions: 8, maximumRepetitions: 10 } });
    expect(session3Hip.exercises.find(({ exerciseId }) => exerciseId === "elephant-walk"))
      .toMatchObject({ sets: 2, target: { kind: "repetitions", repetitions: 10, perSide: true } });
  });

  it("uses catalog doses for the session 4 band and stability routine", () => {
    const session4Hip = sessions[3].routines.find(({ id }) => id === "hip-band-control")!;
    expect(session4Hip.exercises).toHaveLength(8);
    expect(session4Hip.exercises[0]).toMatchObject({
      sets: 2, target: { kind: "repetitions", minimumRepetitions: 12, maximumRepetitions: 15 },
    });
    expect(session4Hip.exercises[1]).toMatchObject({
      sets: 2, target: { kind: "repetitions", minimumRepetitions: 10, maximumRepetitions: 12, perSide: true },
    });
    expect(session4Hip.exercises[2]).toMatchObject({
      sets: 2, target: { kind: "repetitions", repetitions: 15 },
    });
    expect(session4Hip.exercises[3]).toMatchObject({
      sets: 2, target: { kind: "repetitions", minimumRepetitions: 10, maximumRepetitions: 12, perSide: true },
    });
    expect(session4Hip.exercises[4]).toMatchObject({
      sets: 2, target: { kind: "repetitions", minimumRepetitions: 10, maximumRepetitions: 12, perSide: true },
    });
    expect(session4Hip.exercises[5]).toMatchObject({
      sets: 2, target: { kind: "repetitions", repetitions: 5, perSide: true, note: "5 círculos en cada sentido" },
    });
    expect(session4Hip.exercises[6]).toMatchObject({
      sets: 2, target: { kind: "repetitions", minimumRepetitions: 8, maximumRepetitions: 10, perSide: true },
    });
    expect(session4Hip.exercises[7]).toMatchObject({
      sets: 2, target: { kind: "repetitions", minimumRepetitions: 10, maximumRepetitions: 12, perSide: true },
    });
  });

  it("offers five independent routines without a combined general routine", () => {
    expect(mobilityRoutines.map(({ id }) => id)).toEqual(["activation", "thoracic", "hip", "lumbar", "posterior"]);
    expect(mobilityRoutines.map(({ exercises }) => exercises.length)).toEqual([5, 3, 7, 4, 5]);
    expect(mobilityRoutines.find(({ id }) => id === "hip")!.exercises.at(-1)?.exerciseId)
      .toBe("mobility_half_kneeling_hip_flexor_stretch");
    expect(mobilityRoutines.every(({ blocks }) => blocks.length === 1)).toBe(true);
    expect(mobilityRoutines.find(({ id }) => id === "lumbar")!.exercises.reduce((total, item) => total + item.estimatedSeconds, 0)).toBe(360);
    const ids = allRoutines.flatMap(({ exercises }) => exercises.map(({ exerciseId }) => exerciseId));
    expect(new Set(ids).size).toBe(41);
    for (const routine of allRoutines) {
      for (const item of routine.exercises) {
        expect(mobilityExercises.some(({ id }) => id === item.exerciseId)).toBe(true);
        expect(routine.blocks.some(({ id }) => id === item.block)).toBe(true);
        expect(item.sets).toBeGreaterThan(0);
        if (item.target.perSide) expect(item.sets).toBe(2);
        expect(item.restSeconds).toEqual({ minimum: 0, maximum: 0 });
        expect(item.estimatedSeconds).toBeGreaterThan(0);
        if (item.target.kind === "duration") expect(item.target.durationSeconds).toBeGreaterThan(0);
        else {
          const minimum = item.target.minimumRepetitions ?? item.target.repetitions;
          const maximum = item.target.maximumRepetitions ?? item.target.repetitions;
          expect(minimum).toBeGreaterThan(0);
          expect(maximum).toBeGreaterThanOrEqual(minimum ?? 0);
        }
      }
    }
  });

  it("preserves explicit doses, combined pigeon phases and lumbar identities", () => {
    const all = mobilityRoutines.flatMap(({ exercises }) => exercises);
    expect(all.find(({ exerciseId }) => exerciseId === "mobility_supine_windshield_wipers")?.target)
      .toMatchObject({ repetitions: 8, perSide: true });
    expect(all.find(({ exerciseId }) => exerciseId === "mobility_pigeon_lean"))
      .toMatchObject({ sets: 2, target: { repetitions: 10, perSide: true }, holdSeconds: 30 });
    const lumbar = mobilityRoutines.find(({ id }) => id === "lumbar")!;
    expect(lumbar.exercises.map(({ exerciseId }) => exerciseId)).toEqual([
      "mobility_lumbar_quadruped_hip_rotations", "mobility_lumbar_supine_spinal_twist",
      "mobility_lumbar_figure_four_glute_bridge", "mobility_lumbar_prone_leg_crossover",
    ]);
    expect(lumbar.exercises[0].target.durationSeconds).toBe(60);
    expect(lumbar.exercises.slice(1).every(({ target }) => target.repetitions === 8 && target.perSide)).toBe(true);
  });
});
