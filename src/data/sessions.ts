import { mobilityRoutines } from "./mobilityRoutines";
import type { MobilityRoutine } from "../types/mobility";

export interface SessionDefinition {
  id: string;
  name: string;
  description: string;
  provisional: boolean;
  routines: MobilityRoutine[];
}

export const sessions: SessionDefinition[] = [
  { id: "session-1", name: "Sesión 1", description: "Una sesión completa de movilidad general.", provisional: false, routines: mobilityRoutines },
  { id: "session-2", name: "Sesión 2", description: "Ejemplo provisional con activación y movilidad torácica.", provisional: true,
    routines: mobilityRoutines.filter(({ id }) => id === "activation" || id === "thoracic") },
  { id: "session-3", name: "Sesión 3", description: "Ejemplo provisional con movilidad de cadera, lumbar y cadena posterior.", provisional: true,
    routines: mobilityRoutines.filter(({ id }) => id === "hip" || id === "lumbar" || id === "posterior") },
];
