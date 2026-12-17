import { useState } from "react";
import type { ReactElement } from "react";
import { applyDialInToRecipe, deriveTasteMemory, runDialIn } from "../engine/dialIn";
import { journalActions, tasteActions, useTasteMemory } from "../lib/data";
import type { BaristaRecipe, DialInAdjustment, TasteRating } from "../types/coffee";
import { Icon } from "./Icon";

interface DialInPanelProps {
  recipe: BaristaRecipe;
  onNotice: (message: string) => void;
}

const RATINGS: readonly TasteRating[] = ["Too Bitter", "Too Sour", "Too Weak", "Too Strong", "Perfect"];

export const DialInPanel = function ({ recipe, onNotice }: DialInPanelProps): ReactElement {
  const taste = useTasteMemory();
  const [adjustments, setAdjustments] = useState<DialInAdjustment[]>([]);
  const [coachNote, setCoachNote] = useState("");
  const [locked, setLocked] = useState(false);

  const rate = function (rating: TasteRating): void {
    const result = runDialIn(recipe, rating);
    const updated = applyDialInToRecipe(recipe, result, rating);
    const memory = deriveTasteMemory(taste, recipe, updated, result, rating);
    journalActions.replace(updated);
    tasteActions.set(memory);
    setAdjustments(result.adjustments);
    setCoachNote(result.coachNote);
    setLocked(rating === "Perfect");
    if (rating === "Perfect") {
      onNotice(`Signature brew locked: ${result.signatureName}`);
    } else {
      onNotice(`Recipe adjusted for "${rating.toLowerCase()}"`);
    }
  };

  return (
    <div className="tab-body">
      <p className="muted small">
        Taste your cup, then tap what you noticed. Nico changes only the variables that fix it.
      </p>
      <div className="ratings" role="group" aria-label="How did it taste?">
        {RATINGS.map((rating) => (
          <button
            key={rating}
            type="button"
            className={`btn ${rating === "Perfect" ? "btn--primary" : "btn--ghost"}`}
            onClick={() => rate(rating)}
          >
            {rating === "Perfect" && <Icon name="award" size={16} />}
            {rating}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {locked && taste.hasSignatureBrew && (
          <div className="signature">
            <Icon name="award" size={22} />
            <div>
              <p className="signature__label">Signature brew locked</p>
              <p className="signature__name">{taste.signatureBrewName}</p>
              <p className="muted small">{taste.signatureBrewSummary}</p>
            </div>
          </div>
        )}
        {!locked && coachNote && (
          <div className="well well--flat">
            <h3 className="well__title">What changed and why</h3>
            <p className="small">{coachNote}</p>
            <ul className="changes">
              {adjustments.map((item) => (
                <li key={item.variable}>
                  <span className="changes__var">{item.variable}</span>
                  <span className="mono changes__from">{item.before}</span>
                  <Icon name="arrow" size={13} />
                  <span className="mono changes__to">{item.after}</span>
                  <span className="muted small changes__why">{item.reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
