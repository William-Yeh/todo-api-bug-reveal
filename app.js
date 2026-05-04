const $ = (id) => document.getElementById(id);

function baseUrl() {
  return $("baseUrl").value.replace(/\/$/, "");
}

function jsonBlock(value) {
  return JSON.stringify(value, null, 2);
}

function setText(id, text) {
  $(id).textContent = text;
}

function passFailLine(condition, passText, failText) {
  return condition ? `✅ ${passText}` : `❌ ${failText}`;
}

async function request(path, options = {}) {
  const url = `${baseUrl()}${path}`;
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  const text = await response.text();
  let body;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  return { url, status: response.status, ok: response.ok, body };
}

async function resetApi() {
  try {
    await request("/reset", { method: "POST" });
  } catch (error) {
    // Some compatible APIs may not provide /reset. Ignore and continue.
  }
}

function renderResult(result, checks = []) {
  const lines = [
    `URL: ${result.url}`,
    `Status: ${result.status}`,
    "",
    "Response:",
    typeof result.body === "string" ? result.body : jsonBlock(result.body),
  ];
  if (checks.length) {
    lines.push("", "Checks:", ...checks);
  }
  return lines.join("\n");
}

function renderError(error) {
  return [
    "Request failed.",
    "常見原因：API 沒啟動、Base URL / port 不對、CORS 未開、endpoint 名稱不同。",
    "",
    String(error),
  ].join("\n");
}

async function runBugA() {
  const payload = {
    title: $("bugA-title").value,
    priority: $("bugA-priority").value,
  };
  setText("bugA-request", `POST /todos\n${jsonBlock(payload)}`);
  setText("bugA-output", "Running...");

  try {
    await resetApi();
    const result = await request("/todos", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const checks = [
      passFailLine(result.status === 400, "status is 400", `expected 400, got ${result.status}`),
      passFailLine(result.status === 400 && JSON.stringify(result.body).toLowerCase().includes("priority"), "error response mentions priority", "error response does not clearly mention priority"),
    ];
    setText("bugA-output", renderResult(result, checks));
    fillBrief("Bug A: invalid priority should return 400", `POST /todos with priority=${payload.priority}`, "Expected HTTP 400; actual result is shown in Bug A output.");
  } catch (error) {
    setText("bugA-output", renderError(error));
  }
}

async function seedCompletedTodos() {
  setText("bugB-output", "Seeding sample todos...");
  await resetApi();
  const samples = [
    { title: "Done task", completed: true, priority: "medium" },
    { title: "Pending task", completed: false, priority: "low" },
  ];
  const results = [];
  for (const sample of samples) {
    try {
      results.push(await request("/todos", { method: "POST", body: JSON.stringify(sample) }));
    } catch (error) {
      setText("bugB-output", renderError(error));
      return;
    }
  }
  setText("bugB-output", results.map((r) => renderResult(r)).join("\n\n---\n\n"));
}

async function runBugB() {
  setText("bugB-request", "GET /todos?completed=true");
  setText("bugB-output", "Running...");
  try {
    const result = await request("/todos?completed=true");
    const items = Array.isArray(result.body) ? result.body : (result.body?.todos || []);
    const hasIncomplete = items.some((item) => item.completed === false || item.completed === "false");
    const checks = [
      passFailLine(result.status === 200, "status is 200", `expected 200, got ${result.status}`),
      passFailLine(!hasIncomplete, "all returned todos are completed", "response includes completed=false item"),
    ];
    setText("bugB-output", renderResult(result, checks));
    fillBrief("Bug B: completed=true filter returns wrong data", "GET /todos?completed=true", "Expected only completed=true todos; actual result is shown in Bug B output.");
  } catch (error) {
    setText("bugB-output", renderError(error));
  }
}

async function createPatchSample() {
  setText("bugC-output", "Creating sample todo...");
  try {
    await resetApi();
    const result = await request("/todos", {
      method: "POST",
      body: JSON.stringify({ title: "Keep this title", completed: false, priority: "low" }),
    });
    const id = result.body?.id || result.body?.todo?.id;
    if (id) $("bugC-id").value = id;
    setText("bugC-output", renderResult(result, [id ? `✅ sample id = ${id}` : "⚠️ Could not find id in response. Please fill Todo ID manually."]));
  } catch (error) {
    setText("bugC-output", renderError(error));
  }
}

async function runBugC() {
  const id = $("bugC-id").value.trim();
  const payload = { priority: $("bugC-priority").value };
  if (!id) {
    setText("bugC-output", "Please create a sample todo or fill Todo ID first.");
    return;
  }
  setText("bugC-request", `PATCH /todos/${id}\n${jsonBlock(payload)}`);
  setText("bugC-output", "Running...");
  try {
    const result = await request(`/todos/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    const title = result.body?.title || result.body?.todo?.title;
    const checks = [
      passFailLine(result.status >= 200 && result.status < 300, "status is 2xx", `unexpected status ${result.status}`),
      passFailLine(title === "Keep this title", "title preserved as 'Keep this title'", `expected title to stay 'Keep this title', got ${JSON.stringify(title)}`),
    ];
    setText("bugC-output", renderResult(result, checks));
    fillBrief("Bug C: PATCH priority clears title", `PATCH /todos/${id} with only priority`, "Expected title to remain unchanged; actual result is shown in Bug C output.");
  } catch (error) {
    setText("bugC-output", renderError(error));
  }
}


async function seedPriorityTodos() {
  setText("bugD-output", "Seeding priority sample todos...");
  await resetApi();
  const samples = [
    { title: "Low priority task", completed: false, priority: "low" },
    { title: "High priority task", completed: false, priority: "high" },
    { title: "Medium priority task", completed: false, priority: "medium" },
    { title: "Another high priority task", completed: false, priority: "high" },
  ];
  const results = [];
  for (const sample of samples) {
    try {
      results.push(await request("/todos", { method: "POST", body: JSON.stringify(sample) }));
    } catch (error) {
      setText("bugD-output", renderError(error));
      return;
    }
  }
  setText("bugD-output", results.map((r) => renderResult(r)).join("\n\n---\n\n"));
}

function priorityRank(priority) {
  return { high: 0, medium: 1, low: 2 }[String(priority).toLowerCase()] ?? 999;
}

async function runBugD() {
  setText("bugD-request", "GET /todos?sort=priority");
  setText("bugD-output", "Running...");
  try {
    const result = await request("/todos?sort=priority");
    const items = Array.isArray(result.body) ? result.body : (result.body?.todos || []);
    const priorities = items.map((item) => item.priority);
    const ranks = priorities.map(priorityRank);
    const isPrioritySorted = ranks.every((rank, index) => index === 0 || rank >= ranks[index - 1]);
    const checks = [
      passFailLine(result.status === 200, "status is 200", `expected 200, got ${result.status}`),
      passFailLine(isPrioritySorted, "priority order is high → medium → low", `priority order looks wrong: ${priorities.join(" → ")}`),
    ];
    setText("bugD-output", renderResult(result, checks));
    fillBrief("Bug D: priority sorting is unstable or wrong", "GET /todos?sort=priority", "Expected high → medium → low; actual result is shown in Bug D output.");
  } catch (error) {
    setText("bugD-output", renderError(error));
  }
}

async function healthCheck() {
  const targets = ["/health", "/todos"];
  const outputs = [];
  for (const target of targets) {
    try {
      const result = await request(target);
      outputs.push(renderResult(result));
      break;
    } catch (error) {
      outputs.push(`${target}: ${String(error)}`);
    }
  }
  alert(outputs.join("\n\n"));
}

function fillBrief(title, reproduction, actual) {
  $("brief").value = `# Debug Brief\n\n## Problem\n- Feature: Todo API\n- Bug: ${title}\n- Expected behavior:\n- Actual behavior: ${actual}\n\n## Reproduction\n- Request / command: ${reproduction}\n- Input:\n- Steps:\n  1. Start the Todo API.\n  2. Open Bug Reveal UI.\n  3. Run the matching bug card.\n- Error message / UI output:\n\n## Context\n- Acceptance criteria:\n- Recent changes:\n- Relevant files:\n- What I already tried:\n\n## Constraints\n- Do not change test expectations unless the requirement is clearly wrong.\n- Do not rewrite unrelated code.\n- Propose hypotheses and verification steps before proposing code changes.\n\n## Please do this first\n1. Classify the likely issue type.\n2. List 3 possible hypotheses.\n3. For each hypothesis, provide evidence and the smallest verification step.\n4. Do not propose code changes yet.\n`;
}

async function copyBrief() {
  if (!$("brief").value.trim()) {
    fillBrief("", "", "");
  }
  await navigator.clipboard.writeText($("brief").value);
  alert("Debug Brief copied.");
}

document.addEventListener("click", (event) => {
  const action = event.target?.dataset?.action;
  if (!action) return;
  const actions = { runBugA, seedCompletedTodos, runBugB, createPatchSample, runBugC, seedPriorityTodos, runBugD, resetApi, copyBrief };
  actions[action]?.();
});

$("healthCheckBtn").addEventListener("click", healthCheck);
