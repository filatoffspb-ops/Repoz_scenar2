import { preambleTemplates } from "@/data/preambles";

export type UserRole = "administrator" | "manager" | "guest";

export interface PreambleTemplate {
  id: string;
  title: string;
  description: string;
}

export interface ImmutablePromptConfig {
  greeting: string;
  longevityMessage: string;
  socialQrMessage: string;
  yearlyThemes: string[];
}

export interface ConstructorFieldSettings {
  location: boolean;
  audience: boolean;
  participants: boolean;
  castdev: boolean;
  feedbackForm: boolean;
  preamble: boolean;
}

export interface DirectionConfig {
  id: string;
  name: string;
  targetPercent: number;
  enabled: boolean;
}

export interface BalanceSettings {
  enabled: boolean;
  skewThreshold: number;
  directions: DirectionConfig[];
}

export interface AppConfig {
  currentRole: UserRole;
  immutablePrompt: ImmutablePromptConfig;
  constructorFields: ConstructorFieldSettings;
  preambles: PreambleTemplate[];
  balanceSettings: BalanceSettings;
}

const STORAGE_KEY = "gos20-admin-config";

export const defaultAppConfig: AppConfig = {
  currentRole: "administrator",
  immutablePrompt: {
    greeting: "Приветственное слово руководителя с презентацией миссии МД.",
    longevityMessage: "Обязательно упомянуть идею продления жизни на 10 лет.",
    socialQrMessage: "В финале вывести QR-код на соцсети проекта.",
    yearlyThemes: ["семья", "патриотизм"],
  },
  constructorFields: {
    location: true,
    audience: true,
    participants: true,
    castdev: true,
    feedbackForm: true,
    preamble: true,
  },
  preambles: preambleTemplates,
  balanceSettings: {
    enabled: true,
    skewThreshold: 5,
    directions: [
      { id: "culture", name: "Культура", targetPercent: 25, enabled: true },
      { id: "sport", name: "Спорт", targetPercent: 25, enabled: true },
      { id: "education", name: "Образование", targetPercent: 25, enabled: true },
      { id: "social", name: "Социальные", targetPercent: 25, enabled: true },
    ],
  },
};

function normalizeConfig(raw?: Partial<AppConfig> | null): AppConfig {
  const rawPreambles = raw?.preambles ?? [];
  const preambleMap = new Map(rawPreambles.map((item) => [item.id, item]));
  defaultAppConfig.preambles.forEach((item) => preambleMap.set(item.id, item));

  return {
    currentRole: raw?.currentRole ?? defaultAppConfig.currentRole,
    immutablePrompt: {
      greeting: raw?.immutablePrompt?.greeting ?? defaultAppConfig.immutablePrompt.greeting,
      longevityMessage: raw?.immutablePrompt?.longevityMessage ?? defaultAppConfig.immutablePrompt.longevityMessage,
      socialQrMessage: raw?.immutablePrompt?.socialQrMessage ?? defaultAppConfig.immutablePrompt.socialQrMessage,
      yearlyThemes: raw?.immutablePrompt?.yearlyThemes?.length
        ? raw.immutablePrompt.yearlyThemes
        : defaultAppConfig.immutablePrompt.yearlyThemes,
    },
    constructorFields: {
      ...defaultAppConfig.constructorFields,
      ...raw?.constructorFields,
    },
    preambles: Array.from(preambleMap.values()),
    balanceSettings: {
      enabled: raw?.balanceSettings?.enabled ?? defaultAppConfig.balanceSettings.enabled,
      skewThreshold: raw?.balanceSettings?.skewThreshold ?? defaultAppConfig.balanceSettings.skewThreshold,
      directions: raw?.balanceSettings?.directions?.length
        ? raw.balanceSettings.directions
        : defaultAppConfig.balanceSettings.directions,
    },
  };
}

export function getAppConfig(): AppConfig {
  if (typeof window === "undefined") return defaultAppConfig;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return normalizeConfig(raw ? (JSON.parse(raw) as Partial<AppConfig>) : null);
  } catch {
    return defaultAppConfig;
  }
}

export function saveAppConfig(config: AppConfig) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function updateAppConfig(updater: (current: AppConfig) => AppConfig) {
  const next = updater(getAppConfig());
  saveAppConfig(next);
  return next;
}

export function roleLabel(role: UserRole) {
  if (role === "administrator") return "Администратор";
  if (role === "manager") return "Менеджер";
  return "Гость";
}
