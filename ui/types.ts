export interface Prices {
  input?: number | null;
  output?: number | null;
  source?: string;
  asOf?: string;
  note?: string;
  longContext?: Prices & { minInputTokens: number };
}

export interface ModelFacts {
  contextWindow?: number | null;
  maxContextWindow?: number | null;
  maxInputTokens?: number | null;
  maxOutputTokens?: number | null;
  capabilities?: Record<string, boolean | null>;
  pricing?: Prices;
  metadataSource?: string;
}

export interface Requirements {
  capabilities: string[];
  context: number | null;
  minInput: number | null;
  minOutput: number | null;
  input: number | null;
  output: number | null;
}

export interface Model extends ModelFacts {
  id: string;
  connection: string;
  provider: string;
  origin: string;
  model: string;
  apps: string[];
  ready: boolean;
  connected: boolean;
  remaining?: number;
  saved?: boolean;
}

export interface Discovery {
  origin: string;
  version: string;
  localApi?: string;
}

export interface Directory extends Discovery {
  provider: string;
  existing: Set<string>;
  models?: (ModelFacts & { id: string; name?: string })[];
  partialMetadata?: boolean;
  truncated?: boolean;
}

export interface Settings {
  models: Model[];
  pending?: boolean;
  setupProvider?: string;
  provider?: string;
  saved?: boolean;
  savedOrigins?: Record<string, string>;
  savedProviders?: string[];
  discovery?: Record<string, Discovery>;
  id?: string;
}

export interface Usage {
  app: string;
  model: string;
  provider: string;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  unreported?: number;
}

export type Perform = (action: () => Promise<unknown>, done?: () => void, failed?: (error: Error) => void) => Promise<void>;
export type Added = (selection: { provider: string; origin: string; models: string[] }) => void;
export type Call = <K extends keyof ControlMethods>(
  method: K, ...args: keyof ControlMethods[K]["args"] extends never ? [] : [ControlMethods[K]["args"]]
) => Promise<ControlMethods[K]["result"]>;

declare global {
  interface Navigator { userAgentData?: { platform?: string } }
  interface Window {
    __psibaseHostedAI?: boolean;
    webkit?: {messageHandlers?: {psibaseAI?: {postMessage?: (data:unknown)=>unknown}}};
  }
}

type Empty = Record<never, never>;
type Method<Args, Result = null> = { args: Args; result: Result };
type Decision = { id: string; calls: number; seconds: number };
export type ControlMethods = {
  settings: Method<Empty, string>;
  grants: Method<Empty, string>;
  usage: Method<Empty, string>;
  list_models: Method<{ provider: string }, string>;
  add_models: Method<{ config: string }>;
  connect: Method<{ config: string }, string>;
  disconnect: Method<{ station: string }>;
  remove_model: Method<{ station: string }>;
  share: Method<{ app: string; connections: string }>;
  forget_provider: Method<{ provider: string }>;
  revoke: Method<{ app: string }>;
  request: Method<{ id: string }, string>;
  decide_share: Method<{ id: string; connections: string }>;
  decide: Method<Decision>;
  decide_tokens: Method<Decision & { tokens: number }>;
};
