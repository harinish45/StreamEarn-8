'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { themePetImages } from '@/lib/theme-pet-images';
import { APP_THEME_TO_CHAR, CHARACTER_THEMES, type CharacterId } from '@/lib/characters-3d/themes';

const Pet3DCompanion = dynamic(
  () => import('@/components/pet-3d-companion').then((m) => m.Pet3DCompanion),
  { ssr: false },
);

const PetAIAssistant = dynamic(
  () => import('@/components/pet-ai-assistant').then((m) => m.PetAIAssistant),
  { ssr: false },
);

const FALLBACK_IMAGE_BY_CHAR: Record<CharacterId, string> = {
  light: themePetImages.light,
  cipher: themePetImages.dark,
  potter: themePetImages.hp,
  spider: themePetImages.spider,
  batman: themePetImages.batman,
  pirate: themePetImages.pirates,
  superman: themePetImages.superman,
  hawkins: themePetImages.st,
};

const RETREAT_EMOTIONS: Record<CharacterId, string> = {
  spider: 'Web-zipping to my perch… 🕷️',
  batman: 'Fading into the Gotham shadows… 🦇',
  potter: 'Slipping under the cloak… ⚡',
  cipher: 'Entering Ghost Protocol… 🕶️',
  pirate: 'Sailing to the crow’s nest… 🏴‍☠️',
  superman: 'Patrolling from above… ☀️',
  light: 'Stepping to the executive corner… 💼',
  hawkins: 'Standing by on Channel 11… 📻',
};

const THEME_CLASSES = new Set<string>(Object.keys(APP_THEME_TO_CHAR));

export function ThemeEffects() {
  const [themeClass, setThemeClass] = useState<string>('');
  const [chatOpen, setChatOpen] = useState(false);
  const [retreated, setRetreated] = useState(false);
  const [emotionNote, setEmotionNote] = useState('');
  const [triggerSeq, setTriggerSeq] = useState(0);

  const idleTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);
  const emotionTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);

  useEffect(() => {
    const read = () => {
      const found = Array.from(document.body.classList).find((v) => THEME_CLASSES.has(v));
      setThemeClass(found || 'batman');
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const charId: CharacterId = useMemo(
    () => APP_THEME_TO_CHAR[themeClass] || 'batman',
    [themeClass],
  );
  const data = CHARACTER_THEMES[charId];

  const scheduleRetreat = useCallback(() => {
    if (idleTimerRef.current !== null) globalThis.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = globalThis.setTimeout(() => {
      setRetreated(true);
      setEmotionNote(RETREAT_EMOTIONS[charId]);
      if (emotionTimerRef.current !== null) globalThis.clearTimeout(emotionTimerRef.current);
      emotionTimerRef.current = globalThis.setTimeout(() => setEmotionNote(''), 2600);
    }, 10_000);
  }, [charId]);

  useEffect(() => {
    if (!themeClass) return;
    setRetreated(false);
    scheduleRetreat();
    return () => {
      if (idleTimerRef.current !== null) globalThis.clearTimeout(idleTimerRef.current);
      if (emotionTimerRef.current !== null) globalThis.clearTimeout(emotionTimerRef.current);
    };
  }, [themeClass, scheduleRetreat]);

  if (!themeClass) return null;

  const wakeAndSchedule = () => {
    setRetreated(false);
    setEmotionNote('');
    scheduleRetreat();
  };

  const handlePetClick = () => {
    wakeAndSchedule();
    setTriggerSeq((n) => n + 1);
    setChatOpen((prev) => !prev);
  };

  return (
    <div
      className="pointer-events-none fixed bottom-2 right-2 z-40 flex flex-col items-end sm:bottom-3 sm:right-3"
      aria-label={`${data.charName} 3D companion`}
    >
      {chatOpen && (
        <PetAIAssistant
          character={data}
          onClose={() => {
            setChatOpen(false);
            scheduleRetreat();
          }}
          onUserActivity={wakeAndSchedule}
        />
      )}

      {emotionNote && !chatOpen && (
        <div
          role="status"
          className="pointer-events-none mb-1 rounded-full border border-border/70 bg-popover/90 px-2.5 py-1 text-[10px] font-medium text-popover-foreground shadow-lg backdrop-blur"
        >
          {emotionNote}
        </div>
      )}

      <button
        type="button"
        onClick={handlePetClick}
        aria-label={`Tap ${data.charName} to open free AI workspace monitor`}
        className={`pointer-events-auto cursor-pointer appearance-none border-0 bg-transparent p-0 outline-none transition-all duration-700 hover:scale-105 hover:opacity-100 focus-visible:ring-2 focus-visible:ring-primary/60 ${
          retreated && !chatOpen
            ? 'translate-x-2 translate-y-2 scale-90 opacity-40'
            : 'translate-x-0 translate-y-0 scale-100 opacity-100'
        }`}
      >
        <Pet3DCompanion
          charId={charId}
          triggerSeq={triggerSeq}
          retreated={retreated && !chatOpen}
          fallbackImage={FALLBACK_IMAGE_BY_CHAR[charId]}
        />
      </button>
    </div>
  );
}
