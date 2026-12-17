import type { FormEvent, ReactElement } from "react";
import {
  AVOID_NOTE_OPTIONS,
  BEAN_BARISTA_CHOICE,
  BEAN_OWN_DARK,
  BREW_METHODS,
  CURATED_BEANS,
  FLAVOR_NOTE_OPTIONS,
  MILK_PROFILES,
  PROMPT_PRESETS,
  ROAST_LEVELS,
  TEMPERATURE_OPTIONS,
} from "../data/catalog";
import { sessionActions } from "../lib/data";
import type { CraftPreferences } from "../types/coffee";
import { Icon } from "./Icon";

interface OrderPanelProps {
  preferences: CraftPreferences;
  error: string | null;
  onSubmit: () => void;
}

const STRENGTH_LABELS: readonly string[] = ["Silky", "Soft", "Balanced", "Bold", "Maximum"];

export const OrderPanel = function ({ preferences, error, onSubmit }: OrderPanelProps): ReactElement {
  const toggleNote = function (key: "likedNotes" | "avoidNotes", note: string): void {
    const current = preferences[key];
    const next = current.includes(note) ? current.filter((item) => item !== note) : [...current, note];
    sessionActions.patchPreferences({ [key]: next });
  };

  const handleSubmit = function (event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className="panel order" onSubmit={handleSubmit} aria-labelledby="order-title" noValidate>
      <div className="panel__head">
        <h2 id="order-title" className="panel__title">
          Your order
        </h2>
      </div>

      <div className="order__presets" role="group" aria-label="Quick orders">
        {PROMPT_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="chip"
            onClick={() => sessionActions.setPreferences(preset.preferences)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="field">
        <label htmlFor="craving" className="field__label">
          What are you craving?
        </label>
        <textarea
          id="craving"
          rows={4}
          className="input"
          value={preferences.message}
          onChange={(event) => sessionActions.patchPreferences({ message: event.target.value })}
          placeholder="Strength, sweetness, the beans and milk you have, flavors to dodge"
          aria-describedby={error ? "order-error" : undefined}
        />
      </div>

      <fieldset className="field">
        <legend className="field__label">Notes you love</legend>
        <div className="chips">
          {FLAVOR_NOTE_OPTIONS.map((note) => {
            const active = preferences.likedNotes.includes(note);
            return (
              <button
                key={note}
                type="button"
                className={`chip chip--love${active ? " is-on" : ""}`}
                aria-pressed={active}
                onClick={() => toggleNote("likedNotes", note)}
              >
                {active && <Icon name="check" size={13} />}
                {note}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend className="field__label">Notes to avoid</legend>
        <div className="chips">
          {AVOID_NOTE_OPTIONS.map((note) => {
            const active = preferences.avoidNotes.includes(note);
            return (
              <button
                key={note}
                type="button"
                className={`chip chip--avoid${active ? " is-on" : ""}`}
                aria-pressed={active}
                onClick={() => toggleNote("avoidNotes", note)}
              >
                {active && <Icon name="close" size={12} />}
                {note}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="field-row">
        <div className="field">
          <label htmlFor="bean" className="field__label">
            Beans
          </label>
          <select
            id="bean"
            className="input input--select"
            value={preferences.beanChoice}
            onChange={(event) => sessionActions.patchPreferences({ beanChoice: event.target.value })}
          >
            <option value={BEAN_OWN_DARK}>My own dark roast</option>
            <option value={BEAN_BARISTA_CHOICE}>Barista&apos;s choice</option>
            {CURATED_BEANS.map((bean) => (
              <option key={bean.id} value={bean.name}>
                {bean.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="milk" className="field__label">
            Milk
          </label>
          <select
            id="milk"
            className="input input--select"
            value={preferences.milkChoice}
            onChange={(event) => sessionActions.patchPreferences({ milkChoice: event.target.value })}
          >
            {MILK_PROFILES.map((milk) => (
              <option key={milk.id} value={milk.name}>
                {milk.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="field">
        <legend className="field__label">Roast preference</legend>
        <div className="segment segment--4" role="radiogroup" aria-label="Roast preference">
          {ROAST_LEVELS.map((roast) => (
            <button
              key={roast}
              type="button"
              role="radio"
              aria-checked={preferences.roastLevel === roast}
              className="segment__item"
              onClick={() => sessionActions.patchPreferences({ roastLevel: roast })}
            >
              {roast}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="field-row">
        <div className="field">
          <label htmlFor="method" className="field__label">
            Equipment
          </label>
          <select
            id="method"
            className="input input--select"
            value={preferences.brewMethod}
            onChange={(event) => sessionActions.patchPreferences({ brewMethod: event.target.value })}
          >
            {BREW_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="field">
          <legend className="field__label">Serve</legend>
          <div className="segment segment--3" role="radiogroup" aria-label="Serving temperature">
            {TEMPERATURE_OPTIONS.map((temp) => (
              <button
                key={temp}
                type="button"
                role="radio"
                aria-checked={preferences.temperature === temp}
                className="segment__item"
                onClick={() => sessionActions.patchPreferences({ temperature: temp })}
              >
                {temp === "Hot & Cozy" ? "Hot" : temp}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="field">
        <div className="field__split">
          <label htmlFor="strength" className="field__label">
            Strength
          </label>
          <span className="mono">
            {preferences.strength}/5 · {STRENGTH_LABELS[preferences.strength - 1] ?? ""}
          </span>
        </div>
        <input
          id="strength"
          type="range"
          min={1}
          max={5}
          step={1}
          className="range"
          value={preferences.strength}
          onChange={(event) => sessionActions.patchPreferences({ strength: Number(event.target.value) })}
        />
      </div>

      {error && (
        <p id="order-error" role="alert" className="notice notice--error">
          <Icon name="alert" size={16} />
          <span>{error}</span>
        </p>
      )}

      <button type="submit" className="btn btn--primary btn--block">
        Craft my recipe
        <Icon name="arrow" size={18} />
      </button>
    </form>
  );
};
