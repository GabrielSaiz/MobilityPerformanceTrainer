import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { mergeHistory, parseHistory, serializeHistory } from "./services/historyTransfer";

describe("mobility sessions", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("offers the same main sections as the padel app", () => {
    render(<App />);
    for (const name of ["Inicio", "Semana", "Entrenar", "Ejercicios", "Historial"]) {
      expect(screen.getAllByRole("button", { name }).length).toBeGreaterThan(0);
    }
  });

  it("shows each routine's exercises as a readable list when selecting a session", () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Entrenar" })[0]);
    const activation = screen.getByRole("heading", { name: "Activación general" }).closest("article")!;
    const list = within(activation).getByRole("list", { name: "Ejercicios de Activación general" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(5);
    expect(list).toHaveTextContent("Respiración diafragmática");
    expect(list).toHaveTextContent("Círculos de hombros");
    fireEvent.click(screen.getByRole("button", { name: /Sesión 3/ }));
    expect(screen.getByRole("heading", { name: "Activación general" })).toBeInTheDocument();
    const deepHipRoutine = screen.getByRole("list", { name: "Ejercicios de Movilidad de cadera en posiciones profundas" });
    expect(deepHipRoutine).toHaveTextContent("Sentadilla profunda con transferencia lateral");
    expect(deepHipRoutine).toHaveTextContent("Child's Pose modificada");
    fireEvent.click(screen.getByRole("button", { name: /Sesión 4/ }));
    const bandHipRoutine = screen.getByRole("list", { name: "Ejercicios de Fuerza y control de cadera con banda" });
    expect(bandHipRoutine).toHaveTextContent("Rotación externa de cadera sentado con banda");
    expect(bandHipRoutine).toHaveTextContent("Marcha en puente de glúteos");
    expect(bandHipRoutine).toHaveTextContent("Marcha de psoas con banda");
    fireEvent.click(screen.getByRole("button", { name: /Sesión 2/ }));
    const hipStrengthRoutine = screen.getByRole("list", { name: "Ejercicios de Fuerza y estabilidad de cadera" });
    expect(hipStrengthRoutine).toHaveTextContent("Elevación lateral de pierna tumbado");
    expect(hipStrengthRoutine).toHaveTextContent("Dead bug");
  });

  it("opens a session from the weekly plan and restores its history without provisional labels", () => {
    const app = render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Semana" })[0]);
    expect(screen.queryByText(/provisional/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Abrir sesión: Sesión 2" }));
    expect(screen.queryByText(/provisional/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Empezar sesión" }));
    expect(screen.queryByText(/provisional/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    fireEvent.click(screen.getByRole("button", { name: "Finalizar sesión completa" }));
    app.unmount();
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Historial" })[0]);
    expect(screen.getByRole("heading", { name: "Sesión 2" })).toBeVisible();
    expect(screen.queryByText(/provisional/i)).not.toBeInTheDocument();
  });

  it("shows deduplicated equipment for each selected session", () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Entrenar" })[0]);
    const equipment = () => screen.getByRole("list", { name: "Material necesario" });
    expect(equipment()).toHaveTextContent("Pared");
    expect(equipment()).toHaveTextContent("Toalla");
    expect(equipment()).not.toHaveTextContent("Minibanda");
    fireEvent.click(screen.getByRole("button", { name: /Sesión 2/ }));
    expect(equipment()).toHaveTextContent("Esterilla");
    expect(equipment()).toHaveTextContent("Silla estable");
    expect(within(equipment()).getAllByText("Esterilla")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: /Sesión 3/ }));
    expect(equipment()).not.toHaveTextContent("Esterilla");
    fireEvent.click(screen.getByRole("button", { name: /Sesión 4/ }));
    for (const item of ["Minibanda elástica", "Banda elástica", "Silla estable", "Esterilla", "Anclaje seguro"]) {
      expect(within(equipment()).getByText(item)).toBeVisible();
    }
    expect(within(equipment()).getAllByText("Banda elástica")).toHaveLength(1);
    expect(within(equipment()).getByText("Apoyo opcional")).toBeVisible();
  });

  it("shows each exercise's sessions and filters the catalog without accents", () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Ejercicios" })[0]);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "respiracion" } });
    const card = screen.getByRole("heading", { name: "Respiración diafragmática" }).closest("article")!;
    expect(within(card).getByText(/Sesión 1/)).toHaveTextContent("Sesión 2");
    expect(within(card).getByText(/Sesión 1/)).toHaveTextContent("Sesión 3");
    expect(within(card).getByText(/Sesión 1/)).toHaveTextContent("Sesión 4");
    expect(within(card).queryByText(/provisional/i)).not.toBeInTheDocument();
  });

  it("shows new exercise details and the proposed dose without assigning a session", () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Ejercicios" })[0]);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "happy baby" } });
    const card = screen.getByRole("heading", { name: /happy baby unilateral/i }).closest("article")!;
    expect(within(card).getByText("Sesiones:").parentElement).toHaveTextContent("Ninguna");
    fireEvent.click(within(card).getByText("Técnica y seguridad"));
    expect(card).toHaveTextContent("20-30 segundos");
    expect(card).toHaveTextContent("15 segundos");
    expect(card).toHaveTextContent("Esterilla");
    expect(card).toHaveTextContent("Glúteos");
  });

  it("keeps an active session when opening another session from the weekly plan", () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Entrenar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Empezar sesión" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Semana" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Abrir sesión: Sesión 3" }));
    expect(screen.getByText(/Sesión 1.*en curso/)).toBeVisible();
    expect(screen.getByRole("button", { name: "Finalizar sesión completa" })).toBeVisible();
  });

  it("restores a session and its routine progress after a reload", () => {
    const app = render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Entrenar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: /Sesión 3/ }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar sesión" }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    act(() => vi.advanceTimersByTime(7000));
    app.unmount();
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Continuar sesión/ }));
    expect(screen.queryByText(/provisional/i)).not.toBeInTheDocument();
    expect(screen.getByRole("timer", { name: "Tiempo de rutina" })).toHaveTextContent("00:07");
  });

  it("suggests the next session after saving a partial session this week", () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Entrenar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Empezar sesión" }));
    fireEvent.click(screen.getByRole("button", { name: "Finalizar sesión completa" }));
    expect(screen.getByRole("heading", { name: "Sesión 2" })).toBeVisible();
    expect(screen.getByText("1 sesión registrada")).toBeVisible();
    fireEvent.click(screen.getAllByRole("button", { name: "Semana" })[0]);
    expect(screen.getByText(/1 sesión guardada esta semana/)).toBeVisible();
  });

  it("saves one partial session with routine times and sets and restores its history", () => {
    const app = render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Entrenar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Empezar sesión" }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    const breathing = screen.getByRole("heading", { name: "Respiración diafragmática" }).closest("article")!;
    fireEvent.click(within(breathing).getByRole("button", { name: "Serie 1 · Marcar" }));
    act(() => vi.advanceTimersByTime(12000));
    expect(screen.getByRole("timer", { name: "Tiempo de sesión completa" })).toHaveTextContent("00:12");
    fireEvent.click(screen.getByRole("button", { name: "Finalizar sesión completa" }));
    expect(screen.getByText("Sesión guardada en el historial")).toBeVisible();
    fireEvent.click(screen.getAllByRole("button", { name: "Historial" })[0]);
    expect(screen.getByRole("heading", { name: "Sesión 1" })).toBeVisible();
    expect(screen.getByText(/1 serie/)).toBeVisible();
    expect(screen.getByText(/Activación general.*00:12/)).toBeVisible();
    app.unmount();
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Historial" })[0]);
    expect(screen.getByRole("heading", { name: "Sesión 1" })).toBeVisible();
  });

  it("does not lose an active session when navigating or reloading", () => {
    const app = render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Entrenar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Empezar sesión" }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    act(() => vi.advanceTimersByTime(5000));
    app.unmount();
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Continuar sesión/ }));
    expect(screen.getByRole("timer", { name: "Tiempo de rutina" })).toHaveTextContent("00:05");
  });

  it("reports failed writes without discarding the active session", () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Entrenar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Empezar sesión" }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    const saved = localStorage.getItem("mobility-performance-trainer");
    const save = vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => { throw new Error("storage full"); });
    fireEvent.click(screen.getByRole("button", { name: "Finalizar sesión completa" }));
    expect(screen.getByRole("alert")).toHaveTextContent("storage full");
    expect(localStorage.getItem("mobility-performance-trainer")).toBe(saved);
    expect(screen.getByRole("button", { name: "Finalizar sesión completa" })).toBeVisible();
    save.mockRestore();
    fireEvent.click(screen.getByRole("button", { name: "Finalizar sesión completa" }));
    expect(screen.getByText("Sesión guardada en el historial")).toBeVisible();
  });

  it("rejects incompatible history without losing the saved state", () => {
    expect(() => parseHistory('{"format":"mobility-performance-trainer-history","version":1,"sessions":[{}]}'))
      .toThrow();
    expect(mergeHistory([], parseHistory(serializeHistory([]))).history).toEqual([]);
  });

  it("round-trips completed history and never duplicates local or active sessions", () => {
    const finished = {
      id: "one", definitionId: "session-1", startedAt: 1000, finishedAt: 6000,
      progress: {
        routineId: "activation" as const,
        runs: { activation: { startedAt: 2000, finishedAt: 6000 } },
        completedSets: { mobility_diaphragmatic_breathing: [true] },
      },
    };
    const restored = parseHistory(serializeHistory([finished]));
    expect(restored).toEqual([finished]);
    expect(mergeHistory([finished], restored)).toMatchObject({ imported: 0, skipped: 1, history: [finished] });
    expect(mergeHistory([], restored, "one")).toMatchObject({ imported: 0, skipped: 1, history: [] });
    expect(mergeHistory([], restored)).toMatchObject({ imported: 1, skipped: 0, history: [finished] });
  });

  it("does not overwrite damaged local data", () => {
    localStorage.setItem("mobility-performance-trainer", "{");
    render(<App />);
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudieron cargar tus datos");
    expect(localStorage.getItem("mobility-performance-trainer")).toBe("{");
  });

  it("stops every running routine when the complete session is saved", () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Entrenar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Empezar sesión" }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    act(() => vi.advanceTimersByTime(5000));
    fireEvent.click(screen.getByRole("button", { name: /Movilidad lumbar/ }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    act(() => vi.advanceTimersByTime(5000));
    fireEvent.click(screen.getByRole("button", { name: "Finalizar sesión completa" }));
    act(() => vi.advanceTimersByTime(10000));
    fireEvent.click(screen.getAllByRole("button", { name: "Historial" })[0]);
    expect(screen.getByText(/Activación general.*00:10/)).toBeVisible();
    expect(screen.getByText(/Movilidad lumbar.*00:05/)).toBeVisible();
  });
});
