import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactElement } from "react";
import { buildShoppingSections, formatShoppingList } from "../engine/shopping";
import type { BaristaRecipe } from "../types/coffee";
import { copyText } from "../lib/clipboard";
import { Icon } from "./Icon";

interface ShoppingListModalProps {
  open: boolean;
  recipe: BaristaRecipe;
  onClose: () => void;
}

export const ShoppingListModal = function ({ open, recipe, onClose }: ShoppingListModalProps): ReactElement {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [checked, setChecked] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const sections = useMemo(() => buildShoppingSections(recipe), [recipe]);
  const total = sections.reduce((sum, section) => sum + section.items.length, 0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    }
    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    setChecked([]);
    setCopied(false);
  }, [recipe.id, open]);

  const toggle = function (id: string): void {
    setChecked((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));
  };

  const copy = async function (): Promise<void> {
    await copyText(formatShoppingList(recipe, sections, checked));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="shopping-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="modal__card">
        <header className="modal__head">
          <div>
            <h2 id="shopping-title" className="panel__title">
              Shopping list
            </h2>
            <p className="muted small">
              {recipe.drinkName} · <span className="mono">{checked.length}/{total}</span> checked
            </p>
          </div>
          <button type="button" className="btn btn--icon" aria-label="Close shopping list" onClick={onClose}>
            <Icon name="close" size={16} />
          </button>
        </header>
        <div className="modal__body">
          {sections.map((section) => (
            <section key={section.title}>
              <h3 className="well__title">{section.title}</h3>
              <ul className="shop">
                {section.items.map((item) => {
                  const on = checked.includes(item.id);
                  return (
                    <li key={item.id}>
                      <label className={`shop__item${on ? " is-on" : ""}`}>
                        <input type="checkbox" checked={on} onChange={() => toggle(item.id)} />
                        <span className="shop__box" aria-hidden="true">
                          {on && <Icon name="check" size={13} />}
                        </span>
                        <span>
                          <span className="shop__name">{item.name}</span>
                          <span className="shop__detail">{item.detail}</span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <footer className="modal__foot">
          <button type="button" className="btn btn--ghost" disabled={checked.length === 0} onClick={() => setChecked([])}>
            Uncheck all
          </button>
          <button type="button" className="btn btn--primary" onClick={() => void copy()}>
            <Icon name={copied ? "check" : "copy"} size={16} />
            {copied ? "Copied" : "Copy list"}
          </button>
        </footer>
      </div>
    </dialog>
  );
};
