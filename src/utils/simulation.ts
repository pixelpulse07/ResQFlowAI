export type RiskLevel = "LOW" | "HIGH" | "CRITICAL";

export interface ScenarioInputs {
  floodSeverity: number;
  peopleNeedingRescue: number;
  availableBoats: number;
  blockedRoads: number;
}

export interface ZoneStatus {
  id: string;
  name: string;
  coordinates: [number, number];
  riskLevel: RiskLevel;
  score: number;
  radius: number;
  summary: string;
  detail: string;
}

export interface SimulationResult {
  riskScore: number;
  riskLevel: RiskLevel;
  riskColor: string;
  recommendation: string;
  formulaSummary: string;
  zones: ZoneStatus[];
}

export const DEFAULT_SCENARIO: ScenarioInputs = {
  floodSeverity: 55,
  peopleNeedingRescue: 120,
  availableBoats: 8,
  blockedRoads: 3,
};

export const INPUT_LIMITS = {
  floodSeverity: { min: 0, max: 100, step: 1 },
  peopleNeedingRescue: { min: 0, max: 500, step: 10 },
  availableBoats: { min: 0, max: 30, step: 1 },
  blockedRoads: { min: 0, max: 10, step: 1 },
} as const;

export const RISK_COLORS: Record<RiskLevel, string> = {
  LOW: "#22c55e",
  HIGH: "#f59e0b",
  CRITICAL: "#ef4444",
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 70) return "CRITICAL";
  if (score >= 40) return "HIGH";
  return "LOW";
}

export function calculateSimulation(inputs: ScenarioInputs): SimulationResult {
  const flood = clamp(
    inputs.floodSeverity,
    INPUT_LIMITS.floodSeverity.min,
    INPUT_LIMITS.floodSeverity.max
  );
  const people = clamp(
    inputs.peopleNeedingRescue,
    INPUT_LIMITS.peopleNeedingRescue.min,
    INPUT_LIMITS.peopleNeedingRescue.max
  );
  const boats = clamp(
    inputs.availableBoats,
    INPUT_LIMITS.availableBoats.min,
    INPUT_LIMITS.availableBoats.max
  );
  const blocked = clamp(
    inputs.blockedRoads,
    INPUT_LIMITS.blockedRoads.min,
    INPUT_LIMITS.blockedRoads.max
  );

  // Transparent weighted simulation estimate clamped safely between 0 and 100
  const rawScore = Math.round(
    flood * 0.45 + people * 0.15 + blocked * 4 - boats * 1.5
  );
  const riskScore = clamp(rawScore, 0, 100);
  const riskLevel = getRiskLevel(riskScore);
  const riskColor = RISK_COLORS[riskLevel];

  let recommendation: string;
  if (people > 0 && boats === 0) {
    recommendation =
      "Zero rescue boats available for active rescue demand. Request immediate watercraft support and prioritize high-ground shelter guidance.";
  } else if (riskLevel === "CRITICAL") {
    recommendation =
      "Deploy all available rescue boats to Demo Zone A, clear priority access corridors, and initiate simulated high-risk evacuation.";
  } else if (riskLevel === "HIGH") {
    recommendation =
      "Prioritize vulnerable residents, stage extra watercraft near blocked corridors, and monitor rising water indicators.";
  } else {
    recommendation =
      "Maintain standby readiness, verify open access routes, and continue routine simulated water-level monitoring.";
  }

  // Zone A: Primary flood basin reflects overall scenario risk
  const zoneAScore = riskScore;
  const zoneALevel = getRiskLevel(zoneAScore);

  // Zone B: Access corridor reflects flood severity + blocked roads
  const zoneBScore = clamp(Math.round(flood * 0.5 + blocked * 5), 0, 100);
  const zoneBLevel = getRiskLevel(zoneBScore);

  // Zone C: Staging & dispatch hub reflects boat capacity relative to rescue demand
  const boatDemandRatio =
    people === 0 ? 0 : boats === 0 ? 100 : Math.round((people / (boats * 25)) * 60);
  const zoneCScore = clamp(boatDemandRatio, 0, 100);
  const zoneCLevel = getRiskLevel(zoneCScore);

  const zones: ZoneStatus[] = [
    {
      id: "demo-zone-a",
      name: "Demo Zone A — Central Basin",
      coordinates: [13.0827, 80.2707],
      riskLevel: zoneALevel,
      score: zoneAScore,
      radius: 9 + Math.round(zoneAScore / 9),
      summary: `${zoneALevel} RISK (${zoneAScore}/100)`,
      detail: `Simulated flood severity ${flood}% with ${people} residents needing rescue.`,
    },
    {
      id: "demo-zone-b",
      name: "Demo Zone B — South Access Corridor",
      coordinates: [13.05, 80.22],
      riskLevel: zoneBLevel,
      score: zoneBScore,
      radius: 8 + Math.round(zoneBScore / 12),
      summary: `${zoneBLevel} ACCESS IMPACT (${zoneBScore}/100)`,
      detail: `${blocked} simulated blocked road${blocked === 1 ? "" : "s"} affecting ground transit.`,
    },
    {
      id: "demo-zone-c",
      name: "Demo Zone C — North Boat Staging Hub",
      coordinates: [13.112, 80.295],
      riskLevel: zoneCLevel,
      score: zoneCScore,
      radius: 8 + Math.round(zoneCScore / 14),
      summary: `${zoneCLevel} DISPATCH LOAD (${boats} boats)`,
      detail:
        boats === 0 && people > 0
          ? "No rescue boats currently staged for active demand."
          : `${boats} simulated boat${boats === 1 ? "" : "s"} staged for ${people} residents.`,
    },
  ];

  return {
    riskScore,
    riskLevel,
    riskColor,
    recommendation,
    formulaSummary: `Weighted simulation: 0.45×Flood(${flood}%) + 0.15×People(${people}) + 4×Roads(${blocked}) − 1.5×Boats(${boats})`,
    zones,
  };
}
