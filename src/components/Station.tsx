import { useState } from "react";
import type { ReactElement } from "react";
import type { BaristaRecipe } from "../types/coffee";
import { ChatPanel } from "./ChatPanel";
import { DialInPanel } from "./DialInPanel";
import { ProfilePanel } from "./ProfilePanel";

type TabId = "dial" | "chat" | "profile";

interface StationProps {
  recipe: BaristaRecipe;
  onNotice: (message: string) => void;
}

const TABS: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: "dial", label: "Dial in" },
  { id: "chat", label: "Ask Nico" },
  { id: "profile", label: "Profile" },
];

export const Station = function ({ recipe, onNotice }: StationProps): ReactElement {
  const [tab, setTab] = useState<TabId>("dial");

  const handleKey = function (index: number, key: string): void {
    if (key !== "ArrowRight" && key !== "ArrowLeft") {
      return;
    }
    const delta = key === "ArrowRight" ? 1 : -1;
    const next = TABS[(index + delta + TABS.length) % TABS.length];
    if (next) {
      setTab(next.id);
      document.getElementById(`tab-${next.id}`)?.focus();
    }
  };

  return (
    <section className="panel station" aria-label="Coaching">
      <div className="tabs" role="tablist" aria-label="Coaching tools">
        {TABS.map((item, index) => (
          <button
            key={item.id}
            id={`tab-${item.id}`}
            type="button"
            role="tab"
            className="tabs__tab"
            aria-selected={tab === item.id}
            aria-controls={`panel-${item.id}`}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
            onKeyDown={(event) => handleKey(index, event.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "dial" && <DialInPanel recipe={recipe} onNotice={onNotice} />}
        {tab === "chat" && <ChatPanel recipe={recipe} />}
        {tab === "profile" && <ProfilePanel />}
      </div>
    </section>
  );
};
