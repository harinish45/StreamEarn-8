'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { themePetImages } from '@/lib/theme-pet-images';
import { openGlobalSearch } from '@/components/global-command-palette';
import type { PetThemeKey } from '@/components/pet-3d-companion';

const Pet3DCompanion = dynamic(
  () => import('@/components/pet-3d-companion').then((m) => m.Pet3DCompanion),
  { ssr: false },
);

type Pet = {
  image: string;
  label: string;
  thoughts: string[];
};

const petByTheme: Record<PetThemeKey, Pet> = {
  'harry-potter': {
    image: themePetImages.hp,
    label: 'Harry Potter companion',
    thoughts: ['Expecto productivity!', 'Eleven inches of clean code.', 'Stay sharp, wizard.'],
  },
  'stranger-things': {
    image: themePetImages.st,
    label: 'Steve Harrington companion',
    thoughts: ['Hawkins status: all clear.', 'Channel 11 — ready to ship.', 'Friends never miss deadlines.'],
  },
  'pirates-of-the-caribbean': {
    image: themePetImages.pirates,
    label: 'Captain Jack companion',
    thoughts: ['Compass points to shipping.', 'Full sails ahead, captain.', 'Keep your eyes on the horizon.'],
  },
  'dark-web-series': {
    image: themePetImages.dark,
    label: 'Null Operator companion',
    thoughts: ['Zero trace. Maximum signal.', 'Check your security logs.', 'Everything is connected.'],
  },
  'spider-man': {
    image: themePetImages.spider,
    label: 'Spider-Man companion',
    thoughts: ['Spider-sense says: ship it!', 'Friendly neighborhood check-in.', 'Swing through your tasks!'],
  },
  batman: {
    image: themePetImages.batman,
    label: 'Batman companion',
    thoughts: ['Gotham needs clean deployments.', 'Stay vigilant. Check MFA.', 'Always three steps ahead.'],
  },
  superman: {
    image: themePetImages.superman,
    label: 'Superman companion',
    thoughts: ['Up, up, and deploy!', 'Solar batteries at 100%.', 'Ready to save the sprint.'],
  },
  light: {
    image: themePetImages.light,
    label: 'Adrian Vale companion',
    thoughts: ['Precision in every commit.', 'One clear priority at a time.', 'Ready for the boardroom.'],
  },
};

const THEME_CLASSES = new Set<string>(Object.keys(petByTheme));

export function ThemeEffects() {
  const router = useRouter();
  const [theme, setTheme] = useState<PetThemeKey | ''>('');
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [thought, setThought] = useState('');
  const [triggerSeq, setTriggerSeq] = useState(0);
  const idxRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);

  const pet = useMemo(() => (theme ? petByTheme[theme] : undefined), [theme]);

  useEffect(() => {
    const read = () => {
      const found = Array.from(document.body.classList).find((v) => THEME_CLASSES.has(v)) as PetThemeKey | undefined;
      setTheme(found || 'batman');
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

  if (!pet || !theme) return null;

  const scheduleHide = (ms = 5500) => {
    if (timerRef.current !== null) globalThis.clearTimeout(timerRef.current);
    timerRef.current = globalThis.setTimeout(() => {
      setBubbleOpen(false);
      timerRef.current = null;
    }, ms);
  };

  const handlePetClick = () => {
    const line = pet.thoughts[idxRef.current % pet.thoughts.length];
    idxRef.current += 1;
    setThought(line);
    setBubbleOpen(true);
    setTriggerSeq((n) => n + 1);
    scheduleHide(6000);
  };

  const runCmd = (action: () => void) => {
    setBubbleOpen(false);
    action();
  };

  return (
    <div className="pointer-events-none fixed bottom-2 right-2 z-40 flex flex-col items-end sm:bottom-3 sm:right-3" aria-label={pet.label}>
      {bubbleOpen && (
        <div
          role="dialog"
          aria-label="Companion thoughts and quick commands"
          className="pointer-events-auto mb-1.5 w-52 rounded-2xl border border-border/80 bg-popover/95 p-2.5 text-popover-foreground shadow-2xl backdrop-blur-xl"
        >
          <p className="text-[11px] font-medium leading-snug">{thought}</p>
          <div className="mt-2 flex flex-wrap gap-1 border-t border-border/60 pt-2">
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
        aria-label={`Tap ${pet.label} for thoughts and commands`}
        className="pointer-events-auto cursor-pointer appearance-none border-0 bg-transparent p-0 outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-primary/60"
      >
        <Pet3DCompanion themeKey={theme} triggerSeq={triggerSeq} fallbackImage={pet.image} />
      </button>
    </div>
  );
}
