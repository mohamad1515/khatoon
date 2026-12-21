export const HEALTH_CHECK_TIMEOUT_MS = 2000;

export type HealthReadinessState = {
  status: "ok" | "error";
  database: "up" | "down";
};

export function computeReadiness(databaseOk: boolean): HealthReadinessState {
  return {
    status: databaseOk ? "ok" : "error",
    database: databaseOk ? "up" : "down",
  };
}

export function readinessHttpStatus(databaseOk: boolean): number {
  return databaseOk ? 200 : 503;
}

export function computeLiveness(timestamp: Date): { status: "ok"; timestamp: string } {
  return { status: "ok", timestamp: timestamp.toISOString() };
}
