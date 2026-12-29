// Narrow form controls by ID. Report missing markup at the point of use.
type InputID = "origin" | "model" | "share-app" | "tokens" | "min-context" |
  "min-input-tokens" | "min-output-tokens" | "max-input-price" | "max-output-price" | "discovery-search";
type SelectID = "platform" | "cloud-provider" | "local-api" | "calls" | "seconds";
type DetailsID = "apple-instructions" | "help" | "manual" | "discovery-filters";
type ButtonID = "share-save" | "share-none" | "decline" | "allow" | "discovery-add" | "discovery-refresh";
export function byId(id: InputID): HTMLInputElement;
export function byId(id: SelectID): HTMLSelectElement;
export function byId(id: DetailsID): HTMLDetailsElement;
export function byId(id: ButtonID): HTMLButtonElement;
export function byId(id: "share-controls" | "setup"): HTMLFieldSetElement;
export function byId(id: "local-guide" | "apple-download" | "ollama-download"): HTMLAnchorElement;
export function byId(id: string): HTMLElement;
export function byId(id: string) {
  const control = document.getElementById(id);
  if (!control) throw new Error("Missing control " + id);
  return control;
}
