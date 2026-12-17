import { useCallback, useEffect, useMemo, useReducer } from "react";
import type { BrewStep } from "../types/coffee";

export interface BrewState {
  activeIndex: number | null;
  secondsLeft: number;
  running: boolean;
  finished: boolean;
  done: number[];
}

type BrewAction =
  | { type: "start"; steps: readonly BrewStep[] }
  | { type: "jump"; steps: readonly BrewStep[]; index: number; run: boolean }
  | { type: "tick"; steps: readonly BrewStep[] }
  | { type: "toggle" }
  | { type: "reset" }
  | { type: "toggleDone"; stepNumber: number };

const INITIAL: BrewState = {
  activeIndex: null,
  secondsLeft: 0,
  running: false,
  finished: false,
  done: [],
};

const durationOf = function (steps: readonly BrewStep[], index: number): number {
  return Math.max(1, steps[index]?.durationSeconds ?? 1);
};

const reducer = function (state: BrewState, action: BrewAction): BrewState {
  switch (action.type) {
    case "start":
      if (action.steps.length === 0) {
        return state;
      }
      return {
        activeIndex: 0,
        secondsLeft: durationOf(action.steps, 0),
        running: true,
        finished: false,
        done: [],
      };
    case "jump": {
      const index = Math.max(0, Math.min(action.steps.length - 1, action.index));
      if (action.steps.length === 0) {
        return state;
      }
      const before = action.steps.slice(0, index).map((step) => step.stepNumber);
      return {
        activeIndex: index,
        secondsLeft: durationOf(action.steps, index),
        running: action.run,
        finished: false,
        done: Array.from(new Set([...state.done.filter((n) => !action.steps.slice(index).some((s) => s.stepNumber === n)), ...before])),
      };
    }
    case "tick": {
      if (!state.running || state.activeIndex === null) {
        return state;
      }
      if (state.secondsLeft > 1) {
        return { ...state, secondsLeft: state.secondsLeft - 1 };
      }
      const current = action.steps[state.activeIndex];
      const done = current && !state.done.includes(current.stepNumber)
        ? [...state.done, current.stepNumber]
        : state.done;
      const next = state.activeIndex + 1;
      if (next < action.steps.length) {
        return {
          ...state,
          activeIndex: next,
          secondsLeft: durationOf(action.steps, next),
          done,
        };
      }
      return { activeIndex: null, secondsLeft: 0, running: false, finished: true, done };
    }
    case "toggle":
      if (state.activeIndex === null) {
        return state;
      }
      return { ...state, running: !state.running };
    case "reset":
      return INITIAL;
    case "toggleDone":
      return {
        ...state,
        done: state.done.includes(action.stepNumber)
          ? state.done.filter((n) => n !== action.stepNumber)
          : [...state.done, action.stepNumber],
      };
  }
};

export interface BrewSession {
  state: BrewState;
  steps: BrewStep[];
  totalSeconds: number;
  elapsedSeconds: number;
  start: () => void;
  jumpTo: (index: number, run: boolean) => void;
  toggle: () => void;
  reset: () => void;
  toggleDone: (stepNumber: number) => void;
}

export const useBrewSession = function (rawSteps: readonly BrewStep[], resetKey: string): BrewSession {
  const steps = useMemo(
    () => [...rawSteps].sort((a, b) => a.stepNumber - b.stepNumber),
    [rawSteps]
  );
  const [state, dispatch] = useReducer(reducer, INITIAL);

  useEffect(() => {
    dispatch({ type: "reset" });
  }, [resetKey]);

  useEffect(() => {
    if (!state.running) {
      return undefined;
    }
    const timer = window.setInterval(() => dispatch({ type: "tick", steps }), 1000);
    return () => window.clearInterval(timer);
  }, [state.running, steps]);

  const totalSeconds = useMemo(
    () => steps.reduce((sum, step) => sum + Math.max(1, step.durationSeconds), 0),
    [steps]
  );

  const elapsedSeconds = useMemo(() => {
    if (state.finished) {
      return totalSeconds;
    }
    if (state.activeIndex === null) {
      return 0;
    }
    const prior = steps
      .slice(0, state.activeIndex)
      .reduce((sum, step) => sum + Math.max(1, step.durationSeconds), 0);
    const current = durationOf(steps, state.activeIndex);
    return prior + Math.max(0, current - state.secondsLeft);
  }, [state, steps, totalSeconds]);

  const start = useCallback(() => dispatch({ type: "start", steps }), [steps]);
  const jumpTo = useCallback(
    (index: number, run: boolean) => dispatch({ type: "jump", steps, index, run }),
    [steps]
  );
  const toggle = useCallback(() => dispatch({ type: "toggle" }), []);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);
  const toggleDone = useCallback(
    (stepNumber: number) => dispatch({ type: "toggleDone", stepNumber }),
    []
  );

  return { state, steps, totalSeconds, elapsedSeconds, start, jumpTo, toggle, reset, toggleDone };
};
