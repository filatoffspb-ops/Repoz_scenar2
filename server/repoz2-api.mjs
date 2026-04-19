import http from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "data");
mkdirSync(dataDir, { recursive: true });

const port = Number(process.env.REPOZ2_API_PORT || 4302);
const dbPath = process.env.REPOZ2_DB_PATH || join(dataDir, "repoz2-db.json");
const artemBalanceUrl = process.env.ARTEM_BALANCE_URL || "";

function ensureDb() {
  if (!existsSync(dbPath)) {
    writeFileSync(
      dbPath,
      JSON.stringify({ scenarios: [], feedbackForms: [], feedbackResponses: [] }, null, 2),
      "utf8",
    );
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(readFileSync(dbPath, "utf8"));
}

function writeDb(db) {
  writeFileSync(dbPath, JSON.stringify(db, null, 2), "utf8");
}

function upsertByKey(items, key, value, next) {
  const index = items.findIndex((item) => item[key] === value);
  if (index === -1) {
    items.push(next);
  } else {
    items[index] = next;
  }
}

function json(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  response.end(JSON.stringify(payload));
}

function text(response, statusCode, message) {
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  response.end(message);
}

function parseBody(request) {
  return new Promise((resolve, reject) => {
    let raw = "";
    request.on("data", (chunk) => {
      raw += chunk.toString("utf8");
    });
    request.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}

async function fetchArtemBalance() {
  if (!artemBalanceUrl) return null;

  try {
    const response = await fetch(artemBalanceUrl, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
  const pathname = requestUrl.pathname;

  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    response.end();
    return;
  }

  try {
    if (request.method === "GET" && (pathname === "/health" || pathname === "/api/health")) {
      json(response, 200, { ok: true });
      return;
    }

    if (request.method === "GET" && pathname === "/api/scenarios") {
      const db = readDb();
      const items = [...db.scenarios].sort((left, right) =>
        String(right.updated_at || "").localeCompare(String(left.updated_at || "")),
      );
      json(response, 200, items);
      return;
    }

    if (request.method === "POST" && pathname === "/api/scenarios") {
      const scenario = await parseBody(request);
      if (!scenario?.scenario_id) {
        text(response, 400, "scenario_id is required");
        return;
      }

      const db = readDb();
      const nextScenario = {
        ...scenario,
        updated_at: scenario.updated_at || new Date().toISOString().slice(0, 10),
      };

      upsertByKey(db.scenarios, "scenario_id", scenario.scenario_id, nextScenario);

      if (nextScenario.feedbackFormSlug && nextScenario.feedbackLink && nextScenario.feedbackQrUrl) {
        upsertByKey(db.feedbackForms, "slug", nextScenario.feedbackFormSlug, {
          slug: nextScenario.feedbackFormSlug,
          scenarioId: nextScenario.scenario_id,
          title: nextScenario.feedbackFormTitle || "Форма обратной связи",
          link: nextScenario.feedbackLink,
          qrUrl: nextScenario.feedbackQrUrl,
          scenarioTitle: nextScenario.title || "",
          cmd: nextScenario.owner || "",
          direction: nextScenario.direction || "",
          updatedAt: new Date().toISOString(),
        });
      }

      writeDb(db);
      json(response, 200, nextScenario);
      return;
    }

    if (request.method === "POST" && pathname === "/api/forms/upsert") {
      const form = await parseBody(request);
      if (!form?.slug || !form?.link || !form?.qrUrl || !form?.title) {
        text(response, 400, "slug, title, link and qrUrl are required");
        return;
      }

      const db = readDb();
      const nextForm = {
        slug: form.slug,
        scenarioId: form.scenarioId || "",
        title: form.title,
        link: form.link,
        qrUrl: form.qrUrl,
        scenarioTitle: form.scenarioTitle || "",
        cmd: form.cmd || "",
        direction: form.direction || "",
        updatedAt: new Date().toISOString(),
      };

      upsertByKey(db.feedbackForms, "slug", form.slug, nextForm);
      writeDb(db);
      json(response, 200, nextForm);
      return;
    }

    if (request.method === "GET" && pathname === "/api/balance") {
      const external = await fetchArtemBalance();
      if (external) {
        json(response, 200, { source: "artem", data: external });
        return;
      }

      const db = readDb();
      const counts = new Map();
      for (const scenario of db.scenarios) {
        const direction = scenario.direction || "";
        if (!direction) continue;
        counts.set(direction, (counts.get(direction) || 0) + 1);
      }

      const data = Array.from(counts.entries())
        .map(([direction, total]) => ({ direction, total }))
        .sort((left, right) => right.total - left.total || left.direction.localeCompare(right.direction));

      json(response, 200, { source: "repoz2", data });
      return;
    }

    const formMatch = pathname.match(/^\/api\/forms\/([^/]+)$/);
    if (request.method === "GET" && formMatch) {
      const slug = decodeURIComponent(formMatch[1]);
      const db = readDb();
      const form = db.feedbackForms.find((item) => item.slug === slug);
      if (!form) {
        text(response, 404, "form not found");
        return;
      }

      const responses = db.feedbackResponses.filter((item) => item.slug === slug).length;
      json(response, 200, { ...form, responses });
      return;
    }

    const responseMatch = pathname.match(/^\/api\/forms\/([^/]+)\/responses$/);
    if (request.method === "POST" && responseMatch) {
      const slug = decodeURIComponent(responseMatch[1]);
      const db = readDb();
      const form = db.feedbackForms.find((item) => item.slug === slug);
      if (!form) {
        text(response, 404, "form not found");
        return;
      }

      const payload = await parseBody(request);
      if (!payload?.name || !payload?.comment || !payload?.rating) {
        text(response, 400, "name, rating and comment are required");
        return;
      }

      db.feedbackResponses.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        slug,
        name: String(payload.name).slice(0, 120),
        rating: Number(payload.rating),
        comment: String(payload.comment).slice(0, 4000),
        createdAt: new Date().toISOString(),
      });

      writeDb(db);
      json(response, 200, { ok: true });
      return;
    }

    text(response, 404, "Not found");
  } catch (error) {
    text(response, 500, error instanceof Error ? error.message : "Unknown server error");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`repoz2 api listening on http://127.0.0.1:${port}`);
});
