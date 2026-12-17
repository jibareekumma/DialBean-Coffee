import type { ReactElement } from "react";
import { tasteActions, useTasteMemory } from "../lib/data";
import { Icon } from "./Icon";

export const ProfilePanel = function (): ReactElement {
  const taste = useTasteMemory();
  return (
    <div className="tab-body">
      <div className="well well--flat">
        <h3 className="well__title">Your taste profile</h3>
        <p className="small">{taste.summary}</p>
        <dl className="kv">
          <div>
            <dt>Grind</dt>
            <dd>{taste.grindPreference}</dd>
          </div>
          <div>
            <dt>Temperature</dt>
            <dd>{taste.tempPreference}</dd>
          </div>
          <div>
            <dt>Strength</dt>
            <dd>{taste.strengthPreference}</dd>
          </div>
          {taste.dislikes.length > 0 && (
            <div>
              <dt>Avoids</dt>
              <dd>{taste.dislikes.join(", ")}</dd>
            </div>
          )}
          {taste.likes.length > 0 && (
            <div>
              <dt>Loves</dt>
              <dd>{taste.likes.join(", ")}</dd>
            </div>
          )}
        </dl>
        {taste.hasSignatureBrew && (
          <p className="signature signature--inline">
            <Icon name="award" size={18} />
            <span>
              Signature: <strong>{taste.signatureBrewName}</strong>
            </span>
          </p>
        )}
      </div>

      <div className="well well--flat">
        <div className="field__split">
          <h3 className="well__title">Dial-in history</h3>
          <span className="mono muted small">
            {taste.attempts.length} {taste.attempts.length === 1 ? "attempt" : "attempts"}
          </span>
        </div>
        {taste.attempts.length === 0 ? (
          <p className="muted small">No ratings yet. Rate a cup in the Dial in tab to start the log.</p>
        ) : (
          <ol className="history">
            {[...taste.attempts].reverse().map((attempt) => (
              <li key={attempt.attemptNumber}>
                <p className="history__row">
                  <span className="mono">#{attempt.attemptNumber}</span>
                  <strong>{attempt.rating}</strong>
                </p>
                <p className="muted small">{attempt.adjustmentSummary}</p>
              </li>
            ))}
          </ol>
        )}
        {taste.attempts.length > 0 && (
          <button type="button" className="btn btn--ghost" onClick={() => tasteActions.reset()}>
            <Icon name="reset" size={15} />
            Reset profile
          </button>
        )}
      </div>
    </div>
  );
};
