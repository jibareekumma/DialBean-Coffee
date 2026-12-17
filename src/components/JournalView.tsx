import { useMemo, useState } from "react";
import type { FormEvent, ReactElement } from "react";
import { formatDuration } from "../engine/util";
import { journalActions, sessionActions, useJournal } from "../lib/data";
import { navigate } from "../lib/router";
import type { BaristaRecipe } from "../types/coffee";
import { Icon } from "./Icon";
import { PageHeader } from "./PageHeader";

type Filter = "all" | "favorites";
type SortKey = "newest" | "oldest" | "name" | "favorites";

const formatDate = function (iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "Saved";
  }
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

interface EditorProps {
  recipe: BaristaRecipe;
  onDone: () => void;
}

const Editor = function ({ recipe, onDone }: EditorProps): ReactElement {
  const [name, setName] = useState(recipe.drinkName);
  const [notes, setNotes] = useState(recipe.personalNotes);

  const save = function (event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmed = name.trim();
    journalActions.update(recipe.id, {
      drinkName: trimmed.length > 0 ? trimmed : recipe.drinkName,
      personalNotes: notes.trim().slice(0, 1000),
    });
    onDone();
  };

  return (
    <form className="editor" onSubmit={save}>
      <div className="field">
        <label className="field__label" htmlFor={`name-${recipe.id}`}>
          Drink name
        </label>
        <input
          id={`name-${recipe.id}`}
          className="input"
          value={name}
          maxLength={140}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor={`notes-${recipe.id}`}>
          Tasting note
        </label>
        <textarea
          id={`notes-${recipe.id}`}
          className="input"
          rows={3}
          maxLength={1000}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="What you changed, what you tasted"
        />
      </div>
      <div className="editor__actions">
        <button type="submit" className="btn btn--primary">
          Save changes
        </button>
        <button type="button" className="btn btn--ghost" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
};

export const JournalView = function (): ReactElement {
  const recipes = useJournal();
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [confirmRestore, setConfirmRestore] = useState(false);

  const favorites = recipes.filter((recipe) => recipe.isFavorite).length;

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = recipes.filter((recipe) => {
      if (filter === "favorites" && !recipe.isFavorite) {
        return false;
      }
      if (!needle) {
        return true;
      }
      return [recipe.drinkName, recipe.recommendedBean.name, recipe.milkGuidance.milkType, recipe.brewSpecs.method, recipe.personalNotes]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
    const sorted = [...list];
    if (sort === "oldest") {
      sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    } else if (sort === "name") {
      sorted.sort((a, b) => a.drinkName.localeCompare(b.drinkName));
    } else if (sort === "favorites") {
      sorted.sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite) || b.createdAt.localeCompare(a.createdAt));
    }
    return sorted;
  }, [recipes, filter, sort, query]);

  const open = function (recipe: BaristaRecipe): void {
    sessionActions.setPreferences(recipe.preferences);
    sessionActions.setActive(recipe.id);
    navigate("studio");
  };

  const remove = function (id: string): void {
    if (pendingDelete === id) {
      journalActions.remove(id);
      setPendingDelete(null);
      return;
    }
    setPendingDelete(id);
  };

  return (
    <>
      <PageHeader
        title="Journal"
        lead="Every drink you craft lands here. Rename it, add notes, favorite the keepers."
        aside={
          <a className="btn btn--primary" href="#/studio">
            <Icon name="plus" size={16} />
            Craft a drink
          </a>
        }
      />

      <div className="toolbar">
        <div className="segment segment--2" role="radiogroup" aria-label="Filter recipes">
          <button type="button" role="radio" aria-checked={filter === "all"} className="segment__item" onClick={() => setFilter("all")}>
            All <span className="mono">{recipes.length}</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={filter === "favorites"}
            className="segment__item"
            onClick={() => setFilter("favorites")}
          >
            Favorites <span className="mono">{favorites}</span>
          </button>
        </div>
        <div className="toolbar__search">
          <Icon name="search" size={16} />
          <label htmlFor="journal-search" className="sr-only">
            Search the journal
          </label>
          <input
            id="journal-search"
            className="input input--bare"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search drink, bean, milk or note"
          />
        </div>
        <div className="toolbar__sort">
          <label htmlFor="journal-sort" className="sr-only">
            Sort recipes
          </label>
          <select id="journal-sort" className="input input--select" value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A to Z</option>
            <option value="favorites">Favorites first</option>
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <section className="empty empty--flat">
          <h2 className="empty__title">{recipes.length === 0 ? "Your journal is empty" : "Nothing matches"}</h2>
          <p className="muted">
            {recipes.length === 0
              ? "Craft a drink in the Studio and it shows up here, or restore the sample recipes below."
              : "Clear the search or switch back to All to see every recipe."}
          </p>
        </section>
      ) : (
        <ul className="ledger">
          {visible.map((recipe) => (
            <li key={recipe.id} className="ledger__row">
              <div className="ledger__main">
                <button
                  type="button"
                  className={`btn btn--icon star${recipe.isFavorite ? " is-on" : ""}`}
                  aria-pressed={recipe.isFavorite}
                  aria-label={`${recipe.isFavorite ? "Remove from" : "Add to"} favorites: ${recipe.drinkName}`}
                  onClick={() => journalActions.toggleFavorite(recipe.id)}
                >
                  <Icon name={recipe.isFavorite ? "star-filled" : "star"} size={17} />
                </button>
                <div className="ledger__title">
                  <h2 className="ledger__name">{recipe.drinkName}</h2>
                  <p className="muted small">{recipe.tagline}</p>
                  {recipe.personalNotes && <p className="ledger__note small">{recipe.personalNotes}</p>}
                </div>
              </div>
              <dl className="ledger__facts">
                <div>
                  <dt>Bean</dt>
                  <dd>{recipe.recommendedBean.name}</dd>
                </div>
                <div>
                  <dt>Milk</dt>
                  <dd>{recipe.milkGuidance.milkType}</dd>
                </div>
                <div>
                  <dt>Method</dt>
                  <dd>{recipe.brewSpecs.method}</dd>
                </div>
                <div>
                  <dt>Spec</dt>
                  <dd className="mono">
                    {recipe.brewSpecs.doseGrams}g · {recipe.brewSpecs.ratio} · {recipe.brewSpecs.waterTempC}°C · {formatDuration(recipe.brewSpecs.brewTimeSeconds)}
                  </dd>
                </div>
                <div>
                  <dt>Saved</dt>
                  <dd>{formatDate(recipe.createdAt)}</dd>
                </div>
              </dl>
              <div className="ledger__actions">
                <button type="button" className="btn btn--primary" onClick={() => open(recipe)}>
                  Open
                </button>
                <button type="button" className="btn btn--icon" aria-label={`Edit ${recipe.drinkName}`} onClick={() => setEditingId(editingId === recipe.id ? null : recipe.id)}>
                  <Icon name="edit" size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn--icon"
                  aria-label={`Duplicate ${recipe.drinkName}`}
                  onClick={() => journalActions.duplicate(recipe.id)}
                >
                  <Icon name="copy" size={16} />
                </button>
                <button
                  type="button"
                  className={`btn ${pendingDelete === recipe.id ? "btn--danger" : "btn--icon"}`}
                  aria-label={pendingDelete === recipe.id ? `Confirm delete ${recipe.drinkName}` : `Delete ${recipe.drinkName}`}
                  onClick={() => remove(recipe.id)}
                  onBlur={() => setPendingDelete(null)}
                >
                  <Icon name="trash" size={16} />
                  {pendingDelete === recipe.id && "Confirm"}
                </button>
              </div>
              {editingId === recipe.id && (
                <div className="ledger__editor">
                  <Editor recipe={recipe} onDone={() => setEditingId(null)} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <footer className="journal-foot">
        <p className="muted small">Your journal is stored in this browser only.</p>
        {confirmRestore ? (
          <div className="journal-foot__confirm">
            <span className="small">Replace everything with the sample recipes?</span>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => {
                journalActions.restoreSamples();
                setConfirmRestore(false);
              }}
            >
              Yes, restore samples
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmRestore(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn--ghost" onClick={() => setConfirmRestore(true)}>
            <Icon name="reset" size={15} />
            Restore sample recipes
          </button>
        )}
      </footer>
    </>
  );
};
