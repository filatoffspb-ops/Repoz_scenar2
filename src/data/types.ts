export const FORMATS = [
  "Лекция",
  "Практикум",
  "Дискуссия",
  "Клуб / сообщество",
  "Мастер-класс",
  "Игра / квиз",
  "Экскурсия / выезд",
  "Смешанный формат",
  "Онлайн",
  "Гибрид",
] as const;

export const DISTRICTS = [
  "ЦАО",
  "САО",
  "СВАО",
  "ВАО",
  "ЮВАО",
  "ЮАО",
  "ЮЗАО",
  "ЗАО",
  "СЗАО",
  "ТиНАО",
  "Городской / сетевой",
  "Универсальный",
] as const;

export const AUDIENCES = [
  "Нянечки",
  "Дачники",
  "Продвинутые/Хакеры",
  "Домоседы",
  "Активные участники",
  "Спортивные",
  "Рукодельницы",
  "Бильярдисты",
  "Шахматисты",
  "55+",
  "Все",
] as const;

export const DURATIONS = [
  "До 30 минут",
  "30-60 минут",
  "60-90 минут",
  "90-120 минут",
  "2-3 часа",
  "Серия / курс",
  "Целый день",
] as const;

export type Format = (typeof FORMATS)[number];
export type District = (typeof DISTRICTS)[number];
export type Audience = (typeof AUDIENCES)[number];
export type Duration = (typeof DURATIONS)[number];

export type ReadinessStatus =
  | "Черновик"
  | "На проверке"
  | "Одобрен методистом"
  | "Пилотирован"
  | "Рекомендован к тиражированию"
  | "Архив";

export interface QualityMetric {
  score: number;
  comment: string;
  date: string;
  evaluator: string;
}

export interface QualityMetrics {
  methodological_readiness: QualityMetric;
  clarity_for_host: QualityMetric;
  scalability: QualityMetric;
  district_adaptability: QualityMetric;
  audience_engagement: QualityMetric;
  resource_accessibility: QualityMetric;
  practice_confirmed: QualityMetric;
  topic_relevance: QualityMetric;
}

export interface QualityFlags {
  piloted: boolean;
  scaled: boolean;
  needs_refinement: boolean;
  needs_local_adaptation: boolean;
  recommended_for_flagships: boolean;
}

export interface ChangelogEntry {
  version: string;
  date: string;
  author: string;
  changes: string;
  reason: string;
  needs_review: boolean;
}

export interface Scenario {
  scenario_id: string;
  title: string;
  summary: string;
  format: Format[];
  district: District[];
  audience: Audience[];
  duration: Duration;
  goal: string;
  scenario_plan: string;
  resources: string[];
  space_requirements: string;
  participants_min: number;
  participants_max: number;
  host_level: "начальный" | "средний" | "продвинутый";
  host_role: string;
  readiness_status: ReadinessStatus;
  owner: string;
  version: string;
  updated_at: string;
  tags: string[];
  seasonality?: string;
  online_offline: "офлайн" | "онлайн" | "гибрид";
  cost_level: "низкая" | "средняя" | "высокая";
  quality_metrics: QualityMetrics;
  quality_flags: QualityFlags;
  changelog: ChangelogEntry[];
  conducted_at?: string[];
  adaptations?: string[];
  direction?: string;
  preambleId?: string;
  feedbackLink?: string;
  feedbackQrUrl?: string;
  feedbackFormTitle?: string;
  feedbackFormSlug?: string;
  selectedHall?: string;
  hallCapacity?: number;
  castdev?: string;
}
