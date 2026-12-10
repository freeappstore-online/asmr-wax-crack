import { type ReactNode, useEffect, useState } from "react";
import { initApp } from "@freeappstore/sdk";
import { type NavItem, PageHeader, Shell } from "@freeappstore/sdk/ui";
import { GameScreen } from "./screens/GameScreen";
import { CollectionScreen } from "./screens/CollectionScreen";

export const fas = initApp({ appId: "asmr-wax-crack" });

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={{ width: 20, height: 20 }}>
      <path d={d} />
    </svg>
  );
}

const NAV: NavItem[] = [
  {
    label: "Play",
    href: "/",
    title: "ASMR Wax Crack",
    icon: <Icon d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z" />,
  },
  {
    label: "Collection",
    href: "/collection",
    title: "Collection — ASMR Wax Crack",
    icon: <Icon d="M4 6h16M4 10h16M4 14h8M4 18h8" />,
  },
];

const SCREENS: Record<string, () => ReactNode> = {
  "/": GameScreen,
  "/collection": CollectionScreen,
};

const ABOUT = `ASMR Wax Crack is a satisfying sensory game where you pour hot wax over colourful slime, wait for it to harden, then crack it apart for that perfect ASMR crunch. Collect different slime and wax colour combos. All sounds generated in-browser — no downloads needed.`;

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const Screen = SCREENS[path] ?? SCREENS["/"];

  return (
    <Shell
      fas={fas}
      nav={NAV}
      path={path}
      onNavigate={(href) => {
        window.history.pushState({}, "", href);
        setPath(href);
      }}
      about={ABOUT}
      settings={[
        { key: "haptics", label: "Haptic Feedback", type: "toggle", default: true },
        { key: "soundVolume", label: "Sound Volume", type: "slider", default: 80, min: 0, max: 100 },
        { key: "particleEffects", label: "Particle Effects", type: "toggle", default: true },
      ]}
    >
      <Screen />
    </Shell>
  );
}
