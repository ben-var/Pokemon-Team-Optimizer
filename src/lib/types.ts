// Shapes of the files written by scripts/build-data.mjs, plus the engine's own types.

export type StatId = "hp" | "atk" | "def" | "spa" | "spd" | "spe";
export type Stats = Record<StatId, number>;

export interface Species {
  name: string;
  num: number;
  types: string[];
  stats: Stats;
  abilities: string[];
  tier?: string;
  base: string;
  forme: string | null;
}

export interface MoveInfo {
  name: string;
  type: string;
  cat: "Physical" | "Special" | "Status";
  bp: number;
  pri: number;
}

export interface FormatInfo {
  id: string;
  label: string;
  cutoff: number;
  battles: number;
  mons: number;
}

export interface Dex {
  month: string;
  builtAt: string;
  types: string[];
  /** chart[attacking][defending] = multiplier */
  chart: Record<string, Record<string, number>>;
  formats: FormatInfo[];
  pokemon: Record<string, Species>;
  moves: Record<string, MoveInfo>;
  items: Record<string, string>;
  abilities: Record<string, string>;
}

/** [id, share of this Pokemon's sets] */
export type Share = [string, number];

export interface AnalysisSet {
  name: string;
  moves?: string[];
  item?: string;
  ability?: string;
  nature?: string;
  evs?: Partial<Stats>;
  tera?: string;
}

export interface MonStats {
  id: string;
  usage: number;
  moves: Share[];
  items: Share[];
  abilities: Share[];
  spread?: string;
  tera: Share[];
  /** [teammate, lift]: how much more often top players pair them than chance */
  mates: [string, number][];
  /** [opponent, score]: opponents that beat this Pokemon (Smogon's p - 4d) */
  answers: [string, number][];
  set?: AnalysisSet;
}

export interface Meta {
  id: string;
  label: string;
  month: string;
  cutoff: number;
  battles: number;
  threats: number;
  mons: MonStats[];
}

export type Archetype =
  | "rain"
  | "sun"
  | "sand"
  | "snow"
  | "trickroom"
  | "hyperoffense"
  | "balance"
  | "stall"
  | "none";

/** What the user asked for, from the AI parser or the built-in keyword parser. */
export interface Intent {
  archetype: Archetype;
  include: string[];
  exclude: string[];
  preferTypes: string[];
  avoidTypes: string[];
  /** Threats the team must handle well */
  beat: string[];
  /** Monotype: the one type every member must share */
  monotype: string | null;
  summary: string;
}

export const EMPTY_INTENT: Intent = {
  archetype: "none",
  include: [],
  exclude: [],
  preferTypes: [],
  avoidTypes: [],
  beat: [],
  monotype: null,
  summary: "",
};

export type Role =
  | "hazards"
  | "removal"
  | "pivot"
  | "speed"
  | "priority"
  | "setup"
  | "recovery"
  | "status"
  | "weather"
  | "trickroom";

export interface Reason {
  kind: "synergy" | "threat" | "defense" | "role" | "usage" | "intent" | "warning";
  text: string;
  weight: number;
}

export interface Suggestion {
  id: string;
  score: number;
  parts: { synergy: number; threats: number; defense: number; roles: number; usage: number; intent: number };
  reasons: Reason[];
}

export interface ThreatRow {
  id: string;
  usage: number;
  /** 0..1, chance at least one member answers it */
  coverage: number;
  /** best answer on the team and its score */
  by: [string, number] | null;
  targeted: boolean;
}

export interface TeamReport {
  rating: number;
  threat: number;
  defense: number;
  roles: number;
  synergy: number;
  threats: ThreatRow[];
  /** per attacking type: multiplier for each member, plus counts */
  weakness: { type: string; mults: number[]; weak: number; resist: number; pressure: number }[];
  roleMap: Record<Role, string[]>;
  missingRoles: Role[];
  physical: number;
  special: number;
}
