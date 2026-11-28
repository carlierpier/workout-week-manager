import { describe, expect, it } from 'vitest';
import type { Workout } from './types';
import { redistributeDistances } from './distanceUtils';

function workout(overrides: Partial<Workout> & Pick<Workout, 'id' | 'type'>): Workout {
  return {
    name: overrides.id,
    completed: false,
    day: 0,
    ...overrides,
  };
}

describe('redistributeDistances', () => {
  it('redistributes other planned distances when enabled, including when the added workout is completed', () => {
    const workouts = [
      workout({ id: 'run-1', type: 'running', distance: 12 }),
      workout({ id: 'run-2', type: 'running', distance: 8 }),
      workout({ id: 'added', type: 'running', distance: 10, actualDistance: 10, completed: true }),
    ];

    const adjusted = redistributeDistances(workouts, 'running', 20, 'added', true);

    expect(adjusted.map(w => w.distance)).toEqual([6, 4, 10]);
    expect(adjusted[2]).toMatchObject({ completed: true, actualDistance: 10 });
  });

  it('redistributes around an existing workout being edited without changing it', () => {
    const workouts = [
      workout({ id: 'editing', type: 'running', distance: 10 }),
      workout({ id: 'run-1', type: 'running', distance: 10 }),
      workout({ id: 'run-2', type: 'running', distance: 10 }),
    ];

    const adjusted = redistributeDistances(workouts, 'running', 24, 'editing', true);

    expect(adjusted.map(w => w.distance)).toEqual([10, 7, 7]);
  });

  it('does not redistribute when the checkbox is disabled', () => {
    const workouts = [
      workout({ id: 'run-1', type: 'running', distance: 10 }),
      workout({ id: 'run-2', type: 'running', distance: 10 }),
      workout({ id: 'added', type: 'running', distance: 10 }),
    ];

    expect(redistributeDistances(workouts, 'running', 24, 'added', false)).toBe(workouts);
  });

  it('does not change completed or fixed-distance workouts', () => {
    const workouts = [
      workout({ id: 'completed', type: 'running', distance: 5, actualDistance: 6, completed: true }),
      workout({ id: 'fixed', type: 'running', distance: 4, fixedDistance: true }),
      workout({ id: 'adjustable', type: 'running', distance: 10 }),
      workout({ id: 'added', type: 'running', distance: 10 }),
    ];

    const adjusted = redistributeDistances(workouts, 'running', 25, 'added', true);

    expect(adjusted.map(w => w.distance)).toEqual([5, 4, 5, 10]);
    expect(adjusted[0]).toMatchObject({ completed: true, actualDistance: 6 });
    expect(adjusted[1]).toMatchObject({ fixedDistance: true });
  });

  it('does not redistribute when the current total is below the target', () => {
    const workouts = [
      workout({ id: 'run-1', type: 'running', distance: 5 }),
      workout({ id: 'added', type: 'running', distance: 5 }),
    ];

    expect(redistributeDistances(workouts, 'running', 20, 'added', true)).toBe(workouts);
  });

  it('does not change workouts of the other distance type', () => {
    const workouts = [
      workout({ id: 'run', type: 'running', distance: 10 }),
      workout({ id: 'bike', type: 'indoor-bike', distance: 10 }),
      workout({ id: 'added', type: 'running', distance: 10 }),
    ];

    const adjusted = redistributeDistances(workouts, 'running', 16, 'added', true);

    expect(adjusted.map(w => w.distance)).toEqual([6, 10, 10]);
  });

  it('does not adjust non-distance workouts', () => {
    const workouts = [
      workout({ id: 'strength', type: 'strength' }),
    ];

    expect(redistributeDistances(workouts, 'strength', 10, undefined, true)).toBe(workouts);
  });
});
