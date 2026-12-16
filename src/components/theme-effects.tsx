'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { themePetImages } from '@/lib/theme-pet-images';
import { openGlobalSearch } from '@/components/global-command-palette';
import { APP_THEME_TO_CHAR, CHARACTER_THEMES, type CharacterId } from '@/lib/characters-3d/themes';

const Pet3DCompanion = dynamic(
  () => import('@/components/pet-3d-companion').then((m) => m.Pet3DCompanion),
  { ssr: false },
);

const CharacterAtelierModal = dynamic(
  () => import('@/components/character-atelier-modal').then((m) => m.CharacterAtelierModal),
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

const THEME_CLASSES = new Set<string>(Object.keys(APP_THEME_TO_CHAR));

export function ThemeEffects() {
  const router = useRouter();
  const [themeClass, setThemeClass] = useState<string>('');
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [atelierOpen, setAtelierOpen] = useState(false);
  const [thought, setThought] = useState('');
  const [triggerSeq, setTriggerSeq] = useState(0);
  const idxRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);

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

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) globalThis.clearTimeout(timerRef.current);
    };
  }, []);

  const charId: CharacterId = useMemo(
    () => APP_THEME_TO_CHAR[themeClass] || 'batman',
    [themeClass],
  );
  const data = CHARACTER_THEMES[charId];

  if (!themeClass) return null;

  const scheduleHide = (ms = 6500) => {
    if (timerRef.current !== null) globalThis.clearTimeout(timerRef.current);
    timerRef.current = globalThis.setTimeout(() => {
      setBubbleOpen(false);
      timerRef.current = null;
    }, ms);
  };

  const handlePetClick = () => {
    const line = data.thoughts[idxRef.current % data.thoughts.length];
    idxRef.current += 1;
    setThought(line);
    setBubbleOpen(true);
    setTriggerSeq((n) => n + 1);
    scheduleHide(6500);
  };

  const runCmd = (action: () => void) => {
    setBubbleOpen(false);
    action();
  };

  return (
    <>
      <div
        className="pointer-events-none fixed bottom-2 right-2 z-40 flex flex-col items-end sm:bottom-3 sm:right-3"
        aria-label={`${data.charName} 3D companion`}
      >
        {bubbleOpen && (
          <div
            role="dialog"
            aria-label="Companion thoughts and quick commands"
            className="pointer-events-auto mb-1.5 w-56 rounded-2xl border border-border/80 bg-popover/95 p-3 text-popover-foreground shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: data.ui.acc2 }}>
                {data.charName}
              </span>
              <span className="text-[9px] text-muted-foreground">{data.label}</span>
            </div>
            <p className="mt-1 text-[11px] font-medium leading-snug">{thought}</p>
            <div className="mt-2.5 flex flex-wrap gap-1 border-t border-border/60 pt-2">
              <button
                type="button"
                onClick={() => runCmd(() => setAtelierOpen(true))}
                className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-black transition hover:brightness-110"
                style={{ background: data.ui.acc }}
              >
                Inspect 3D · All 8
              </button>
              <button
                type="button"
                onClick={() => runCmd(openGlobalSearch)}
                className="rounded-full border bg-background/80 px-2 py-0.5 text-[10px] font-medium transition hover:border-primary/50 hover:text-primary"
              >
                ⌘K Search
              </button>
              <button
                type="button"
                onClick={() => runCmd(() => router.push('/planner'))}
                className="rounded-full border bg-background/80 px-2 py-0.5 text-[10px] font-medium transition hover:border-primary/50 hover:text-primary"
              >
                Planner
              </button>
              <button
                type="button"
                onClick={() => runCmd(() => router.push('/projects'))}
                className="rounded-full border bg-background/80 px-2 py-0.5 text-[10px] font-medium transition hover:border-primary/50 hover:text-primary"
              >
                Projects
              </button>
              <button
                type="button"
                onClick={() => runCmd(() => router.push('/cybersecurity'))}
                className="rounded-full border bg-background/80 px-2 py-0.5 text-[10px] font-medium transition hover:border-primary/50 hover:text-primary"
              >
                3D Lab
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handlePetClick}
          aria-label={`Tap ${data.charName} for thoughts, commands, or 3D inspection`}
          className="pointer-events-auto cursor-pointer appearance-none border-0 bg-transparent p-0 outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <Pet3DCompanion
            charId={charId}
            triggerSeq={triggerSeq}
            fallbackImage={FALLBACK_IMAGE_BY_CHAR[charId]}
          />
        </button>
      </div>

      <CharacterAtelierModal
        open={atelierOpen}
        initialCharId={charId}
        onClose={() => setAtelierOpen(false)}
      />
    </>
  );
}
