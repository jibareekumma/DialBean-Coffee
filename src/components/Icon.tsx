import type { ReactElement } from "react";

export type IconName =
  | "studio"
  | "journal"
  | "beans"
  | "milk"
  | "star"
  | "star-filled"
  | "check"
  | "copy"
  | "bag"
  | "clock"
  | "play"
  | "pause"
  | "skip-back"
  | "skip-forward"
  | "reset"
  | "send"
  | "search"
  | "trash"
  | "edit"
  | "arrow"
  | "close"
  | "chevron"
  | "award"
  | "alert"
  | "plus"
  | "thermo"
  | "flame";

const PATHS: Record<IconName, string> = {
  studio: "M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8z M17 10h2v3h-2 M9 3v2 M13 3v2",
  journal: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z M8 4v13 M8 17h11",
  beans: "M12 3c4.5 0 8 4 8 9s-3.5 9-8 9-8-4-8-9 3.5-9 8-9z M9 7c3 2 3 8 6 10",
  milk: "M7 3h10l2 4v14H5V7l2-4z M5 7h14 M9 12h6v5H9z",
  star: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3z",
  "star-filled": "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3z",
  check: "M4 12.5l5 5L20 6.5",
  copy: "M8 8h12v12H8z M4 16V4h12",
  bag: "M5 8h14l-1 12H6L5 8z M9 8V6a3 3 0 0 1 6 0v2",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2",
  play: "M8 5l11 7-11 7V5z",
  pause: "M7 5h3v14H7z M14 5h3v14h-3z",
  "skip-back": "M6 5v14 M19 5L9 12l10 7V5z",
  "skip-forward": "M18 5v14 M5 5l10 7-10 7V5z",
  reset: "M4 12a8 8 0 1 0 3-6.2 M4 4v5h5",
  send: "M3 12L21 4l-6 16-3-7-9-1z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M16 16l5 5",
  trash: "M5 7h14 M9 7V4h6v3 M7 7l1 13h8l1-13",
  edit: "M4 20l1-5L16 4l4 4L9 19l-5 1z M14 6l4 4",
  arrow: "M4 12h15 M13 6l6 6-6 6",
  close: "M5 5l14 14 M19 5L5 19",
  chevron: "M6 9l6 6 6-6",
  award: "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12z M8.5 14.5L7 21l5-3 5 3-1.5-6.5",
  alert: "M12 3l10 18H2L12 3z M12 10v5 M12 18v.5",
  plus: "M12 5v14 M5 12h14",
  thermo: "M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z",
  flame: "M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z",
};

const FILLED: ReadonlySet<IconName> = new Set<IconName>(["star-filled", "play", "pause"]);

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export const Icon = function ({ name, size = 18, className }: IconProps): ReactElement {
  const filled = FILLED.has(name);
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 1.8}
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <path d={PATHS[name]} />
    </svg>
  );
};
