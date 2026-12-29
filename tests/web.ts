// Exercise the real UI model filter and sharing controls without any credentials.
import { meetsRequirements, rateSummary, specs } from "../ui/model-info";
import { modelOptions, providerName, selectedModels } from "../ui/providers";
import type { Model, Requirements } from "../ui/types";
const host = globalThis as typeof globalThis & {
  __psideTests?: unknown;
  __psideFilter?: [string, string][];
  __psideDiscover?: boolean;
};
const requirements: Requirements = {
  capabilities: ["chat"], minInput: null, minOutput: null, context: null,
  input: null, output: null
};
const model: Model = {
  id: "one", connection: "a", provider: "local", model: "chat", origin: "http://localhost:1234",
  apps: ["pside"], ready: true, connected: true, capabilities: { chat: true, tools: false },
  contextWindow: 8192, maxInputTokens: 4096, maxOutputTokens: 2048,
  pricing: {input: 1, output: 3, longContext: {minInputTokens: 2000, input: 2, output: 6}}
};
const check = (overrides: Partial<Requirements>, candidate = model) =>
  meetsRequirements(candidate, {...requirements, ...overrides});
const cases: Record<string, () => boolean> = {
  "Requires explicit support for every requested capability": () =>
    check({}) && !check({capabilities:["chat", "tools"]}) && !check({capabilities:["vision"]}),
  "Rejects unknown context sizes": () =>
    !check({context:1}, {...model, contextWindow:undefined}),
  "Context and token limits are inclusive": () =>
    check({context:8192,minInput:4096,minOutput:2048}) && !check({context:8193}) &&
    !check({minInput:4097}) && !check({minOutput:2049}),
  "Selects the long context tier at its threshold": () =>
    check({minInput:1999, input:1}) && !check({minInput:2000, input:1}) &&
    !check({minInput:2000, output:3}) && check({minInput:2000, output:6}),
  "Unknown costs do not pass a price filter": () =>
    !check({input:10}, {...model, pricing:undefined}) &&
    !check({output:5}, {...model, pricing:{input:1,output:null}}),
  "Zero rates are distinct from unavailable rates": () =>
    check({input:0,output:0}, {...model, pricing:{input:0,output:0}}) &&
    !check({input:0}, {...model, pricing:{input:-1}}),
  "Quotes long context and unknown prices separately": () =>
    rateSummary(model.pricing!, 2000).includes("Long context") && rateSummary({}).startsWith("Rates unknown"),
  "Shows provider labels": () => providerName("apple") === "Apple Intelligence" && providerName("openai") === "OpenAI",
  "Only advertises confirmed model capabilities": () => {
    const text = specs(model).textContent ?? "";
    return text.includes("Chat") && !text.includes("Tools");
  },
  "Sharing changes are scoped to each receiving app": () => {
    const list = document.createElement("div");
    const choices = [model, {...model, connection:"b", apps:["civility"]}];
    modelOptions(list, choices, "pside");
    const first = selectedModels(list);
    modelOptions(list, choices, "civility");
    const second = selectedModels(list);
    modelOptions(list, choices, "oply");
    return first.length===1 && first[0]==="a" && second.length===1 && second[0]==="b" && selectedModels(list).length===0;
  },
  "Unsolicited requests do not preselect a model": () => {
    const list = document.createElement("div");
    modelOptions(list,[model]);
    return !selectedModels(list).length;
  },
  "Displays untrusted model names as plain text": () => {
    const list = document.createElement("div");
    modelOptions(list,[{...model,model:"<em>sample</em>"}]);
    return !list.querySelector("em") && !!list.textContent?.includes("<em>sample</em>");
  },
};
const name = "AI model selection";
const start = performance.now();
const errors: string[] = [];
const checks = [];
for (const [title, run] of Object.entries(cases)) {
  if (host.__psideDiscover) { checks.push({name:title});continue; }
  if (host.__psideFilter && !host.__psideFilter.some(([suite,label]) => suite===name && label===title)) continue;
  let error = "";
  try { if (!run()) error = "Expected policy was not satisfied"; }
  catch (cause) { error = String(cause); }
  if (error) errors.push(title + " — " + error);
  checks.push({name:title, assertions:1, error});
}
const total = checks.length;
const failed = errors.length;
const passed = host.__psideDiscover ? 0 : total - failed;
const ms = performance.now() - start;
host.__psideTests = {status:failed ? "failed" : "passed",passed,total,failed,ms,errors,
  assertions:total, skipped:0, suites:[{name, checks, total, passed, ms, assertions:total}]};
