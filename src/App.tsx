

import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { Routes, Route } from "react-router-dom";
import { BeansView } from "./components/BeansView";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { JournalView } from "./components/JournalView";
import { MilkView } from "./components/MilkView";
import { Shell } from "./components/Shell";
import { StudioView } from "./components/StudioView";
import { useJournal, useTasteMemory } from "./lib/data";
import { useRoute } from "./lib/router";

import Home from "./components/Home";
import Register from "./components/Authentication/Register";
import Login from "./components/Authentication/Login";

const AppRoutes = function (): ReactElement {
  const route = useRoute();
  const journal = useJournal();
  const taste = useTasteMemory();
  const mainRef = useRef<HTMLElement | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {   
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
  }, [route]);

  const favorites = journal.filter((recipe) => recipe.isFavorite).length;

  return (
    <Shell
      route={route}
      journalCount={journal.length}
      favoriteCount={favorites}
      signatureName={taste.hasSignatureBrew ? taste.signatureBrewName : ""}
      mainRef={mainRef}
    >
      {route === "studio" && <StudioView />}
      {route === "journal" && <JournalView />}
      {route === "beans" && <BeansView />}
      {route === "milk" && <MilkView />}
    </Shell>
  );
};

const App = function (): ReactElement {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<AppRoutes />} />
      </Routes>
    </ErrorBoundary>
  );
};

export default App;