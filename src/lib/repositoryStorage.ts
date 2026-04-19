import { Scenario } from "@/data/types";

const STORAGE_KEY = "gos20-user-scenarios";
const STORAGE_EVENT = "gos20-scenarios-updated";

function emitStorageUpdate() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT));
}

export function getStoredScenarios(): Scenario[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Scenario[]) : [];
  } catch {
    return [];
  }
}

export function saveStoredScenario(scenario: Scenario) {
  if (typeof window === "undefined") return;
  const current = getStoredScenarios();
  const next = [scenario, ...current.filter((item) => item.scenario_id !== scenario.scenario_id)];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  emitStorageUpdate();
}

export function deleteStoredScenario(scenarioId: string) {
  if (typeof window === "undefined") return;
  const next = getStoredScenarios().filter((item) => item.scenario_id !== scenarioId);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  emitStorageUpdate();
}

export function replaceStoredScenarios(scenarios: Scenario[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
  emitStorageUpdate();
}

export function clearStoredScenarios() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  emitStorageUpdate();
}

export function exportStoredScenarios() {
  return JSON.stringify(getStoredScenarios(), null, 2);
}

export function subscribeStoredScenarios(onChange: () => void) {
  if (typeof window === "undefined") return () => {};

  const handler = () => onChange();
  window.addEventListener(STORAGE_EVENT, handler);
  window.addEventListener("storage", handler);

  return () => {
    window.removeEventListener(STORAGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}
