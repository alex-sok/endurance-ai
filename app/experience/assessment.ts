import { toolIndex, type Tool } from "../../lib/operations-tools.ts";

// Local suggestion for an optional agenda. No inputs, URLs or visitor IDs.
const key = "endurance.assessment";
type Agenda = { until: number; tool?: Tool | "ai-agent-roi"; brief?: Tool };
const valid = (name: unknown): name is Tool => typeof name === "string" && Object.hasOwn(toolIndex, name);

export function forgetAgenda() {
  try { sessionStorage.removeItem(key); } catch { /* Storage is optional. */ }
}

function readAgenda(allowed: boolean): Agenda | undefined {
  if (!allowed) return;
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) || "null");
    const remaining = stored?.until - Date.now();
    if (typeof stored?.until === "number" && remaining > 0 && remaining <= 30 * 60_000) {
      return {
        until: stored.until,
        tool: stored.tool === "ai-agent-roi" || valid(stored.tool) ? stored.tool : undefined,
        brief: valid(stored.brief) ? stored.brief : undefined,
      };
    }
  } catch { /* Ignore unavailable or corrupt storage. */ }
}

export function rememberTopic(allowed: boolean, kind: "tool" | "brief", name?: string) {
  if (!allowed) return forgetAgenda();
  const item: Agenda = readAgenda(true) ?? { until: Date.now() + 30 * 60_000 };
  if (valid(name)) item[kind] = name;
  else if (kind === "tool" && name === "ai-agent-roi") item.tool = name;
  else return;
  try { sessionStorage.setItem(key, JSON.stringify(item)); } catch { /* Continue the task. */ }
}

export function agendaSuggestion(allowed: boolean, workflow?: string) {
  const item = readAgenda(allowed);
  const topic = item?.tool;
  const tool = topic === "ai-agent-roi" ? "AI ROI" : topic && toolIndex[topic].industry;
  const brief = item?.brief && toolIndex[item.brief].industry;
  const terms = [tool && tool + " calculator", brief && brief + " quote brief"].filter(Boolean);
  const suggestion = terms.join(" + ");
  // Never truncate the meeting topic to fit the existing field.
  if ([workflow, suggestion].filter(Boolean).join(" · ").length > 100) {
    return terms.find(s => s && (workflow?.length ?? 0) + 3 + s.length <= 100) || "";
  }
  return suggestion;
}

export function selectedWorkflow(allowed: boolean, workflow: string | undefined, selected: string) {
  if (!selected || selected !== agendaSuggestion(allowed, workflow)) return workflow;
  return [workflow, selected].filter(Boolean).join(" · ");
}
