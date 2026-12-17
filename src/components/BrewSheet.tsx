import type { ReactElement } from "react";
import { formatDuration } from "../engine/util";
import type { BrewSession } from "../lib/useBrewSession";
import type { BaristaRecipe } from "../types/coffee";
import { FlavorDiamond } from "./FlavorDiamond";
import { Icon } from "./Icon";

interface BrewSheetProps {
  recipe: BaristaRecipe;
  session: BrewSession;
  copied: boolean;
  onToggleFavorite: () => void;
  onCopy: () => void;
  onOpenShopping: () => void;
}

export const BrewSheet = function ({
  recipe,
  session,
  copied,
  onToggleFavorite,
  onCopy,
  onOpenShopping,
}: BrewSheetProps): ReactElement {
  const specs = recipe.brewSpecs;
  const { state } = session;
  const scores: ReadonlyArray<[string, number]> = [
    ["Body", recipe.flavorProfile.body],
    ["Sweetness", recipe.flavorProfile.sweetness],
    ["Bitterness", recipe.flavorProfile.bitterness],
    ["Acidity", recipe.flavorProfile.acidity],
  ];

  return (
    <article className="sheet" aria-labelledby="sheet-title">
      <header className="sheet__head">
        <p className="sheet__meta">
          <span>{specs.method}</span>
          <span>{recipe.milkGuidance.milkType}</span>
          <span className="mono">{specs.ratio}</span>
        </p>
        <h2 id="sheet-title" className="sheet__title">
          {recipe.drinkName}
        </h2>
        <p className="sheet__tagline">{recipe.tagline}</p>
        <div className="sheet__actions">
          <button
            type="button"
            className={`btn btn--ghost${recipe.isFavorite ? " is-on" : ""}`}
            aria-pressed={recipe.isFavorite}
            onClick={onToggleFavorite}
          >
            <Icon name={recipe.isFavorite ? "star-filled" : "star"} size={16} />
            {recipe.isFavorite ? "Favorited" : "Favorite"}
          </button>
          <button type="button" className="btn btn--ghost" onClick={onCopy}>
            <Icon name={copied ? "check" : "copy"} size={16} />
            {copied ? "Copied" : "Copy recipe"}
          </button>
          <button type="button" className="btn btn--ghost" onClick={onOpenShopping}>
            <Icon name="bag" size={16} />
            Shopping list
          </button>
        </div>
      </header>

      <blockquote className="note">
        <span className="note__who">Nico</span>
        <p>{recipe.baristaGreeting}</p>
      </blockquote>

      <dl className="specs">
        <div className="specs__cell">
          <dt>Dose to yield</dt>
          <dd className="mono">
            {specs.doseGrams}g <Icon name="arrow" size={14} /> {specs.yieldGrams}g
          </dd>
        </div>
        <div className="specs__cell">
          <dt>Water</dt>
          <dd className="mono">{specs.waterTempC}°C</dd>
        </div>
        <div className="specs__cell">
          <dt>Time</dt>
          <dd className="mono">{formatDuration(specs.brewTimeSeconds)}</dd>
        </div>
        <div className="specs__cell">
          <dt>Grind</dt>
          <dd>{specs.grindSetting}</dd>
        </div>
      </dl>

      <div className="sheet__grid">
        <section className="well" aria-labelledby="flavor-title">
          <h3 id="flavor-title" className="well__title">
            Flavor balance
          </h3>
          <div className="flavor">
            <FlavorDiamond profile={recipe.flavorProfile} />
            <ul className="flavor__list">
              {scores.map(([label, value]) => (
                <li key={label}>
                  <span>{label}</span>
                  <span className="mono">{value}/10</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="muted">{recipe.tastingNotes.join(", ")}</p>
        </section>

        <div className="stack">
          <section className="well" aria-labelledby="bean-title">
            <h3 id="bean-title" className="well__title">
              Bean
            </h3>
            <p className="well__name">{recipe.recommendedBean.name}</p>
            <p className="muted small">
              {recipe.recommendedBean.origin} · {recipe.recommendedBean.process} · {recipe.recommendedBean.roastProfile}
            </p>
            <p className="small">{recipe.recommendedBean.whyItFits}</p>
          </section>
          <section className="well" aria-labelledby="milk-title">
            <h3 id="milk-title" className="well__title">
              Milk
            </h3>
            <p className="well__name">
              {recipe.milkGuidance.milkType} <span className="mono">{recipe.milkGuidance.targetTempC}°C</span>
            </p>
            <p className="muted small">{recipe.milkGuidance.textureStyle}</p>
            <p className="small">{recipe.milkGuidance.pouringTip}</p>
          </section>
        </div>
      </div>

      <section aria-labelledby="steps-title">
        <h3 id="steps-title" className="sheet__section">
          Brewing steps
        </h3>
        <ol className="steps">
          {session.steps.map((step, index) => {
            const done = state.done.includes(step.stepNumber);
            const active = state.activeIndex === index;
            return (
              <li key={step.stepNumber} className={`step${done ? " is-done" : ""}${active ? " is-active" : ""}`}>
                <button
                  type="button"
                  className="step__check"
                  aria-pressed={done}
                  aria-label={`Mark step ${step.stepNumber}, ${step.title}, as ${done ? "not done" : "done"}`}
                  onClick={() => session.toggleDone(step.stepNumber)}
                >
                  {done ? <Icon name="check" size={14} /> : <span className="mono">{step.stepNumber}</span>}
                </button>
                <div className="step__body">
                  <p className="step__title">{step.title}</p>
                  <p className="step__text">{step.instruction}</p>
                </div>
                <button
                  type="button"
                  className="btn btn--tag mono"
                  aria-label={`Run step ${step.stepNumber} timer, ${step.durationSeconds} seconds`}
                  onClick={() => session.jumpTo(index, true)}
                >
                  <Icon name="clock" size={13} />
                  {active ? "Running" : formatDuration(step.durationSeconds)}
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {recipe.proTips.length > 0 && (
        <section aria-labelledby="tips-title">
          <h3 id="tips-title" className="sheet__section">
            Finishing tips
          </h3>
          <ul className="tips">
            {recipe.proTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
};
