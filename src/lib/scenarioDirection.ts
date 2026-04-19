import { Scenario } from "@/data/types";
import { BalanceSettings, DirectionConfig } from "./appConfig";

export function inferScenarioDirection(scenario: Scenario, directions: DirectionConfig[]): string {
  if (scenario.direction) return scenario.direction;

  const activeDirections = directions.filter((item) => item.enabled);
  if (activeDirections.length === 0) return "Без направления";

  const numericTail = Number((scenario.scenario_id.match(/\d+/g) || []).join("").slice(-3) || "0");
  return activeDirections[numericTail % activeDirections.length].name;
}

export function calculateDirectionDistribution(scenarios: Scenario[], balanceSettings: BalanceSettings) {
  const activeDirections = balanceSettings.directions.filter((item) => item.enabled);
  const stats = activeDirections.map((direction) => ({
    ...direction,
    count: 0,
    share: 0,
  }));

  if (activeDirections.length === 0 || scenarios.length === 0) return stats;

  scenarios.forEach((scenario) => {
    const directionName = inferScenarioDirection(scenario, activeDirections);
    const target = stats.find((item) => item.name === directionName);
    if (target) target.count += 1;
  });

  return stats.map((item) => ({
    ...item,
    share: Number(((item.count / scenarios.length) * 100).toFixed(1)),
  }));
}

export function getDirectionLimitMessage(directionName: string, balanceSettings: BalanceSettings) {
  const direction = balanceSettings.directions.find((item) => item.name === directionName);
  if (!direction) return "";
  const limit = direction.targetPercent + balanceSettings.skewThreshold;
  return `Направление «${directionName}» превышает допустимый порог ${limit}%. Сначала выровняйте распределение.`;
}
