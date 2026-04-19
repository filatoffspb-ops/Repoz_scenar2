import { scenarios as baseScenarios } from "@/data/scenarios";
import { Scenario } from "@/data/types";
import { getStoredScenarios, subscribeStoredScenarios } from "@/lib/repositoryStorage";
import { fetchRemoteScenarios } from "@/lib/api";
import { useEffect, useState } from "react";

function mergeScenarioSources(groups: Scenario[][]) {
  const map = new Map<string, Scenario>();

  for (const group of groups) {
    for (const item of group) {
      if (!map.has(item.scenario_id)) {
        map.set(item.scenario_id, item);
      }
    }
  }

  return Array.from(map.values());
}

export function useRepositoryScenarios() {
  const [items, setItems] = useState<Scenario[]>([...baseScenarios]);

  useEffect(() => {
    let isMounted = true;

    const refresh = async () => {
      const stored = getStoredScenarios();
      let remote: Scenario[] = [];

      try {
        remote = await fetchRemoteScenarios();
      } catch {
        remote = [];
      }

      if (!isMounted) return;
      setItems(mergeScenarioSources([remote, stored, baseScenarios]));
    };

    void refresh();

    const unsubscribe = subscribeStoredScenarios(() => {
      void refresh();
    });
    const interval = window.setInterval(() => {
      void refresh();
    }, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
      unsubscribe();
    };
  }, []);

  return items;
}
