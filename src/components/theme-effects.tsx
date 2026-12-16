'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { themePetImages } from '@/lib/theme-pet-images';

type Pet = { image: string; label: string; lines: string[]; pitch: number; rate: number };

const petByTheme: Record<string, Pet> = {
  'harry-potter': {
    image: themePetImages.hp,
    label: 'Harry Potter companion',
    lines: ['Expecto productivity!', 'Stay sharp, wizard.', 'Time to cast some clean code!'],
    pitch: 1.05,
    rate: 1.0,
  },
  'stranger-things': {
    image: themePetImages.st,
    label: 'Stranger Things companion',
    lines: ['Hawkins status: all clear.', 'Friends do not miss deadlines.', 'Check your radar, commander.'],
    pitch: 0.9,
    rate: 0.95,
  },
  'pirates-of-the-caribbean': {
    image: themePetImages.pirates,
    label: 'Pirates companion',
    lines: ['Ahoy captain! Full sails ahead.', 'Treasure awaits those who ship.', 'Keep yer compass set to build!'],
    pitch: 0.85,
    rate: 0.95,
  },
  'dark-web-series': {
    image: themePetImages.dark,
    label: 'Dark Web Series companion',
    lines: ['The cycle continues. Ship it now.', 'Everything is connected.', 'Focus in the present timeline.'],
    pitch: 0.82,
    rate: 0.92,
  },
  'spider-man': {
    image: themePetImages.spider,
    label: 'Spider-Man companion',
    lines: ['Friendly neighborhood check-in!', 'With great code comes great responsibility.', 'Swing through those tasks!'],
    pitch: 1.15,
    rate: 1.08,
  },
  batman: {
    image: themePetImages.batman,
    label: 'Batman companion',
    lines: ['I am focused. Stay vigilant.', 'Check your security logs.', 'Gotham needs clean deployments.'],
    pitch: 0.72,
    rate: 0.9,
  },
  superman: {
    image: themePetImages.superman,
    label: 'Superman companion',
    lines: ['Up, up, and ship it!', 'Ready to save the sprint.', 'Keep pushing forward, hero.'],
    pitch: 0.95,
    rate: 1.0,
  },
  light: {
    image: themePetImages.light,
    label: 'Light companion',
    lines: ['Bright day to build something awesome!', 'One task at a time.', 'You have got this!'],
    pitch: 1.18,
    rate: 1.02,
  },
};

const THEME_CLASSES = new Set(Object.keys(petByTheme));

let cachedFemaleVoice: SpeechSynthesisVoice | null = null;

function pickNaturalFemaleVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (cachedFemaleVoice) return cachedFemaleVoice;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferred = [
    /aria.*natural/i,
    /jenny.*natural/i,
    /emma.*natural/i,
    /sonia.*natural/i,
    /google uk english female/i,
    /google us english/i,
    /samantha/i,
    /victoria/i,
    /karen/i,
    /moira/i,
    /neerja/i,
    /natural.*female|neural.*female/i,
    /zira|aria|jenny|ava|allison|susan|heera|veena/i,
  ];

  for (const pattern of preferred) {
    const found = voices.find((v) => pattern.test(v.name) && v.lang.toLowerCase().startsWith('en'));
    if (found) {
      cachedFemaleVoice = found;
      return found;
    }
  }
  const fallback = voices.find((v) => v.lang.toLowerCase().startsWith('en-')) || voices[0];
  cachedFemaleVoice = fallback || null;
  return cachedFemaleVoice;
}

function speakLine(text: string, pitch: number, rate: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickNaturalFemaleVoice();
    if (voice) utterance.voice = voice;
    // Sweet, warm natural female tone instead of robotic extremes
    utterance.pitch = Math.min(1.12, Math.max(0.98, pitch));
    utterance.rate = Math.min(1.02, Math.max(0.92, rate));
    utterance.volume = 0.9;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Voice output is optional and safely skipped if blocked by browser policy.
  }
}

export function ThemeEffects() {
  const [theme, setTheme] = useState('');
  const [isClicked, setIsClicked] = useState(false);
  const [bubble, setBubble] = useState('');
  const lineIdx = useRef(0);
  const clickTimer = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);
  const bubbleTimer = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);
  const pet = useMemo(() => petByTheme[theme], [theme]);

  useEffect(() => {
    const read = () => {
      setTheme(Array.from(document.body.classList).find((value) => THEME_CLASSES.has(value)) ?? '');
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      pickNaturalFemaleVoice();
      const onVoices = () => { cachedFemaleVoice = null; pickNaturalFemaleVoice(); };
      window.speechSynthesis.addEventListener('voiceschanged', onVoices);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
    }
  }, []);

  useEffect(() => () => {
    if (clickTimer.current !== null) globalThis.clearTimeout(clickTimer.current);
    if (bubbleTimer.current !== null) globalThis.clearTimeout(bubbleTimer.current);
  }, []);

  if (!pet) return null;

  const handlePetClick = () => {
    const line = pet.lines[lineIdx.current % pet.lines.length];
    lineIdx.current += 1;
    setIsClicked(true);
    setBubble(line);
    speakLine(line, pet.pitch, pet.rate);

    if (clickTimer.current !== null) globalThis.clearTimeout(clickTimer.current);
    clickTimer.current = globalThis.setTimeout(() => {
      setIsClicked(false);
      clickTimer.current = null;
    }, 450);

    if (bubbleTimer.current !== null) globalThis.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = globalThis.setTimeout(() => {
      setBubble('');
      bubbleTimer.current = null;
    }, 2600);
  };

  return (
    <div className={`theme-pet-layer theme-pet-${theme}`} aria-label={pet.label}>
      {bubble && (
        <div
          role="status"
          className="pointer-events-none mb-1 max-w-[170px] rounded-xl border border-border/80 bg-popover/95 px-2.5 py-1.5 text-[10px] font-medium leading-tight text-popover-foreground shadow-lg"
        >
          {bubble}
        </div>
      )}
      <button type="button" className="theme-pet-interaction" aria-label={`Tap ${pet.label} to hear a message`} onClick={handlePetClick}>
        <img className="theme-pet-image" src={pet.image} alt="" draggable={false} />
        {isClicked && <span className="theme-pet-click-ring" aria-hidden="true" />}
      </button>
    </div>
  );
}
