import type { Workout, WorkoutType } from './types';
import { hasDistance } from './types';

export function redistributeDistances(
  workouts: Workout[],
  type: WorkoutType,
  target: number | undefined,
  excludeId: string | undefined,
  enabled: boolean,
): Workout[] {
  if (!enabled || !hasDistance(type) || target == null || target <= 0) return workouts;

  const fixedKm = workouts
    .filter(w => w.type === type && (w.completed || w.fixedDistance || w.id === excludeId))
    .reduce((sum, w) => sum + (
      w.completed
        ? (w.actualDistance ?? w.distance ?? 0)
        : (w.distance ?? 0)
    ), 0);
  const adjustable = workouts.filter(w =>
    w.type === type &&
    !w.completed &&
    !w.fixedDistance &&
    w.id !== excludeId &&
    (w.distance ?? 0) > 0
  );
  const adjustableKm = adjustable.reduce((sum, w) => sum + (w.distance ?? 0), 0);
  const totalKm = fixedKm + adjustableKm;

  if (totalKm < target || adjustableKm === 0) return workouts;

  const remainingBudget = Math.max(0, target - fixedKm);
  const ratio = remainingBudget / adjustableKm;
  const adjustableIds = new Set(adjustable.map(w => w.id));

  return workouts.map(w =>
    adjustableIds.has(w.id)
      ? { ...w, distance: Math.round((w.distance ?? 0) * ratio) }
      : w
  );
}
