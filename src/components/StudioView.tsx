import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import heroImage from "../assets/images/hero-barista-pour.jpg";
import { PROMPT_PRESETS } from "../data/catalog";
import { craftRecipe, validatePreferences } from "../engine/crafting";
import { formatRecipeText } from "../engine/shopping";
import { copyText } from "../lib/clipboard";
import { journalActions, sessionActions, useJournal, useSession } from "../lib/data";
import { useBrewSession } from "../lib/useBrewSession";
import type { CraftPreferences } from "../types/coffee";
import { BrewSheet } from "./BrewSheet";
import { Icon } from "./Icon";
import { OrderPanel } from "./OrderPanel";
import { PageHeader } from "./PageHeader";
import { ResilientImage } from "./ResilientImage";
import { ShoppingListModal } from "./ShoppingListModal";
import { Station } from "./Station";
import { TimerPanel } from "./TimerPanel";

export const StudioView = function (): ReactElement {
  const session = useSession();
  const journal = useJournal();
  const active = journal.find((recipe) => recipe.id === session.activeRecipeId) ?? null;
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [shoppingOpen, setShoppingOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const noticeTimer = useRef<number | null>(null);
  const stepsKey = active ? active.steps.map((step) => `${step.title}:${step.durationSeconds}`).join("|") : "";
  const brew = useBrewSession(active?.steps ?? [], `${active?.id ?? "none"}:${stepsKey}`);

  useEffect(
    () => () => {
      if (noticeTimer.current !== null) {
        window.clearTimeout(noticeTimer.current);
      }
    },
    []
  );

  const showNotice = useCallback((message: string): void => {
    setNotice(message);
    if (noticeTimer.current !== null) {
      window.clearTimeout(noticeTimer.current);
    }
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3500);
  }, []);

  const craft = function (prefs: CraftPreferences): void {
    const problem = validatePreferences(prefs);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    const saved = journalActions.create(craftRecipe(prefs));
    sessionActions.setActive(saved.id);
    showNotice("Recipe crafted and saved to your journal");
    if (window.innerWidth < 1200) {
      window.setTimeout(() => sheetRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
  };

  const craftPreset = function (prefs: CraftPreferences): void {
    sessionActions.setPreferences(prefs);
    craft(prefs);
  };

  const copyRecipe = async function (): Promise<void> {
    if (!active) {
      return;
    }
    await copyText(formatRecipeText(active));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <>
      <PageHeader
        title="Studio"
        lead="Tell Nico what you have and what you want. You get exact grams, temperatures and a timer to follow."
      />
      <div className={`studio${active ? " has-recipe" : ""}`}>
        <div className="studio__order">
          <OrderPanel preferences={session.preferences} error={error} onSubmit={() => craft(session.preferences)} />
        </div>

        <div className="studio__sheet" ref={sheetRef}>
          {active ? (
            <div key={active.id} className="reveal">
              <BrewSheet
                recipe={active}
                session={brew}
                copied={copied}
                onToggleFavorite={() => journalActions.toggleFavorite(active.id)}
                onCopy={() => void copyRecipe()}
                onOpenShopping={() => setShoppingOpen(true)}
              />
            </div>
          ) : (
            <section className="empty" aria-labelledby="empty-title">
              <div className="empty__photo">
                <ResilientImage
                  src={heroImage}
                  alt="A barista pouring steamed oat milk into dark espresso"
                  fallbackTitle="Roastline"
                  className="empty__img"
                />
              </div>
              <h2 id="empty-title" className="empty__title">
                Pick an order to start
              </h2>
              <p className="muted">
                Fill in the form, or start from one of these. Every drink you craft is saved to your journal.
              </p>
              <ul className="orders">
                {PROMPT_PRESETS.map((preset) => (
                  <li key={preset.id}>
                    <button type="button" className="order-card" onClick={() => craftPreset(preset.preferences)}>
                      <span className="order-card__name">{preset.label}</span>
                      <span className="order-card__meta">
                        {preset.preferences.brewMethod} · {preset.preferences.milkChoice}
                      </span>
                      <span className="order-card__go">
                        Craft this
                        <Icon name="arrow" size={15} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {active && (
          <div className="studio__station">
            <TimerPanel session={brew} drinkName={active.drinkName} />
            <Station key={active.id} recipe={active} onNotice={showNotice} />
          </div>
        )}
      </div>

      {active && <ShoppingListModal open={shoppingOpen} recipe={active} onClose={() => setShoppingOpen(false)} />}

      <div className="toast" role="status" aria-live="polite">
        {notice && (
          <p className="toast__msg">
            <Icon name="check" size={16} />
            {notice}
          </p>
        )}
      </div>
    </>
  );
};
