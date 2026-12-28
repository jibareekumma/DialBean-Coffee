

import type { ReactElement, ReactNode, RefObject } from "react";
import { useNavigate } from "react-router-dom";
import type { Route } from "../types/coffee";
import { getSession, signOut } from "../lib/auth";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

interface ShellProps {
  route: Route;
  journalCount: number;
  favoriteCount: number;
  signatureName: string;
  mainRef: RefObject<HTMLElement | null>;
  children: ReactNode;
}

interface NavItem {
  route: Route;
  label: string;
  icon: IconName;
}

const NAV: readonly NavItem[] = [
  { route: "studio", label: "Studio", icon: "studio" },
  { route: "journal", label: "Journal", icon: "journal" },
  { route: "beans", label: "Beans", icon: "beans" },
  { route: "milk", label: "Milk", icon: "milk" },
];

const Logo = function (): ReactElement {
  return (
    <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M9 24h22" stroke="currentColor" strokeWidth="2.5" />
      <path d="M13 24c0 5 3 8 7 8s7-3 7-8" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="20" cy="13" r="3.2" fill="var(--accent)" />
    </svg>
  );
};

export const Shell = function ({
  route,
  journalCount,
  favoriteCount,
  signatureName,
  mainRef,
  children,
}: ShellProps): ReactElement {
  const navigate = useNavigate();
  const session = getSession();

  const handleSignOut = async function () {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className="rail">
        <a className="rail__brand" href="#/studio" aria-label="Roastline home">
          <Logo />
          <span className="rail__word">Roastline</span>
        </a>
        <nav className="rail__nav" aria-label="Primary">
          {NAV.map((item) => (
            <a
              key={item.route}
              href={`#/${item.route}`}
              className="rail__link"
              aria-current={route === item.route ? "page" : undefined}
              title={item.label}
            >
              <Icon name={item.icon} size={22} />
              <span className="rail__label">{item.label}</span>
              {item.route === "journal" && (
                <span className="rail__count" aria-label={`${journalCount} recipes`}>
                  {journalCount}
                </span>
              )}
            </a>
          ))}
        </nav>
        <div className="rail__foot">
          <div className="rail__stat">
            <Icon name="star-filled" size={14} />
            <span>{favoriteCount} favorites</span>
          </div>
          {signatureName && (
            <div className="rail__signature">
              <Icon name="award" size={16} />
              <span>{signatureName}</span>
            </div>
          )}
          {session && (
            <button type="button" className="rail__link bg-transparent border-0 cursor-pointer" onClick={handleSignOut}>
              <span className="rail__label">Sign out</span>
            </button>
          )}
        </div>
      </aside>

      <main id="main" className="main" tabIndex={-1} ref={mainRef}>
        <div key={route} className="view">
          {children}
        </div>
      </main>

      <nav className="dock" aria-label="Primary mobile">
        {NAV.map((item) => (
          <a
            key={item.route}
            href={`#/${item.route}`}
            className="dock__link"
            aria-current={route === item.route ? "page" : undefined}
          >
            <Icon name={item.icon} size={22} />
            <span>{item.label}</span>
          </a>
        ))}
        {session && (
          <button type="button" className="dock__link bg-transparent border-0 cursor-pointer" onClick={handleSignOut}>
            <span>Sign out</span>
          </button>
        )}
      </nav>
    </div>
  );
};