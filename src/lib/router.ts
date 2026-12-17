import { useSyncExternalStore } from "react";
import type { Route } from "../types/coffee";

export const ROUTES: readonly Route[] = ["studio", "journal", "beans", "milk"];

const parseHash = function (hash: string): Route {
  const name = hash.replace(/^#\/?/, "").split("/")[0] ?? "";
  return ROUTES.find((route) => route === name) ?? "studio";
};

const subscribe = function (callback: () => void): () => void {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
};

export const useRoute = function (): Route {
  return useSyncExternalStore(
    subscribe,
    () => parseHash(window.location.hash),
    () => "studio"
  );
};

export const navigate = function (route: Route): void {
  window.location.hash = `/${route}`;
};
