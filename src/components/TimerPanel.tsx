import type { ReactElement } from "react";
import { formatClock } from "../engine/util";
import type { BrewSession } from "../lib/useBrewSession";
import { Icon } from "./Icon";

interface TimerPanelProps {
  session: BrewSession;
  drinkName: string;
}

const RING_RADIUS = 52;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

export const TimerPanel = function ({ session, drinkName }: TimerPanelProps): ReactElement {
  const { state, steps, totalSeconds, elapsedSeconds } = session;
  const current = state.activeIndex !== null ? steps[state.activeIndex] : undefined;
  const stepProgress = current
    ? Math.min(1, (Math.max(1, current.durationSeconds) - state.secondsLeft) / Math.max(1, current.durationSeconds))
    : state.finished
      ? 1
      : 0;
  const overall = totalSeconds > 0 ? Math.round((elapsedSeconds / totalSeconds) * 100) : 0;
  const idle = state.activeIndex === null && !state.finished;

  return (
    <section className="panel timer" aria-labelledby="timer-title">
      <div className="panel__head">
        <h2 id="timer-title" className="panel__title">
          Brew timer
        </h2>
        <span className="mono muted">{steps.length} steps</span>
      </div>

      <div className="timer__dial">
        <svg viewBox="0 0 120 120" className="timer__ring" aria-hidden="true">
          <circle cx="60" cy="60" r={RING_RADIUS} className="timer__track" />
          <circle
            cx="60"
            cy="60"
            r={RING_RADIUS}
            className="timer__arc"
            strokeDasharray={RING_LENGTH}
            strokeDashoffset={RING_LENGTH * (1 - stepProgress)}
          />
        </svg>
        <div className="timer__readout">
          <span className="timer__time mono">
            {current ? formatClock(state.secondsLeft) : formatClock(totalSeconds)}
          </span>
          <span className="timer__caption">
            {current
              ? `Step ${current.stepNumber} of ${steps.length}`
              : state.finished
                ? "Done"
                : "Total time"}
          </span>
        </div>
      </div>

      <div className="timer__now" aria-live="polite">
        {current && (
          <>
            <strong>{current.title}</strong>
            <p className="muted">{current.instruction}</p>
          </>
        )}
        {state.finished && (
          <p>
            <Icon name="check" size={16} /> Your {drinkName} is ready. Enjoy it while it is warm.
          </p>
        )}
        {idle && <p className="muted">Start the timer and each step advances on its own.</p>}
      </div>

      <div className="meter" role="progressbar" aria-label="Brew progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overall}>
        <span className="meter__fill" style={{ width: `${overall}%` }} />
      </div>

      <div className="timer__controls">
        {idle || state.finished ? (
          <button type="button" className="btn btn--primary btn--block" onClick={session.start}>
            <Icon name={state.finished ? "reset" : "play"} size={16} />
            {state.finished ? "Brew again" : "Start brewing"}
          </button>
        ) : (
          <>
            <button
              type="button"
              className="btn btn--icon"
              aria-label="Previous step"
              disabled={state.activeIndex === 0}
              onClick={() => session.jumpTo((state.activeIndex ?? 0) - 1, state.running)}
            >
              <Icon name="skip-back" size={16} />
            </button>
            <button type="button" className="btn btn--primary" onClick={session.toggle}>
              <Icon name={state.running ? "pause" : "play"} size={16} />
              {state.running ? "Pause" : "Resume"}
            </button>
            <button
              type="button"
              className="btn btn--icon"
              aria-label="Next step"
              disabled={(state.activeIndex ?? 0) >= steps.length - 1}
              onClick={() => session.jumpTo((state.activeIndex ?? 0) + 1, state.running)}
            >
              <Icon name="skip-forward" size={16} />
            </button>
            <button type="button" className="btn btn--icon" aria-label="Reset timer" onClick={session.reset}>
              <Icon name="reset" size={16} />
            </button>
          </>
        )}
      </div>
    </section>
  );
};
