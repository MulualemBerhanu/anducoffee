import { useEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Story from "./pages/Story";
import Origins from "./pages/Origins";
import Partners from "./pages/Partners";
import Lots from "./pages/Lots";
import Samples from "./pages/Samples";
import NotFound from "./pages/NotFound";

const scrollPositions = new Map<string, number>();

function jumpTo(top: number) {
  const next = Math.max(0, top);
  window.scrollTo({ top: next, left: 0, behavior: "instant" });
  document.documentElement.scrollTop = next;
}

function jumpToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  const margin = Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  jumpTo(window.scrollY + el.getBoundingClientRect().top - margin);
  return true;
}

function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const pathRef = useRef("");

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    const save = () => scrollPositions.set(key, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [key]);

  useEffect(() => {
    let frame = 0;
    const pathChanged = pathRef.current !== pathname;
    pathRef.current = pathname;
    const alignHash = () => jumpToId(decodeURIComponent(hash.slice(1)));

    if (navigationType === "POP" && scrollPositions.has(key)) {
      jumpTo(scrollPositions.get(key) ?? 0);
      return;
    }

    if (!pathChanged) return;

    if (hash) {
      if (!alignHash()) frame = requestAnimationFrame(() => alignHash());
      return () => cancelAnimationFrame(frame);
    }

    jumpTo(0);
    frame = requestAnimationFrame(() => jumpTo(0));
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key, navigationType]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/story" element={<Story />} />
          <Route path="/origins" element={<Origins />} />
          <Route path="/partners" element={<Partners />} />
          <Route path="/lots" element={<Lots />} />
          <Route path="/samples" element={<Samples />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
