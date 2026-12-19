"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const ALPHABET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ&";

function pad(word: string, width: number) {
  return word.toUpperCase().padEnd(width, " ").slice(0, width).split("");
}

/**
 * A departures-board style role switcher. Each cell steps through the alphabet
 * until it reaches its target letter, so the board "flips" between roles.
 */
export function SplitFlap({ words, interval = 3800 }: { words: string[]; interval?: number }) {
  const width = Math.max(...words.map((w) => w.length));
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [cells, setCells] = useState(() => pad(words[0], width));
  const target = useRef(pad(words[0], width));

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  useEffect(() => {
    target.current = pad(words[index], width);
    if (reduce) {
      setCells(target.current);
      return;
    }
    const tick = setInterval(() => {
      setCells((prev) => {
        let moving = false;
        const next = prev.map((ch, i) => {
          if (ch === target.current[i]) return ch;
          moving = true;
          const pos = ALPHABET.indexOf(ch);
          return ALPHABET[(pos + 1) % ALPHABET.length];
        });
        if (!moving) clearInterval(tick);
        return next;
      });
    }, 38);
    return () => clearInterval(tick);
  }, [index, reduce, width, words]);

  return (
    <div>
      <p className="sr-only" aria-live="polite">
        {words[index]}
      </p>
      <div className="inline-flex gap-[3px] rounded-md bg-blazer p-2 shadow-lg sm:gap-1 sm:p-2.5" aria-hidden>
        {cells.map((ch, i) => (
          <span
            key={i}
            className="flap relative grid h-8 w-[1.15rem] place-items-center rounded-[3px] font-mono text-base font-semibold text-[#f3e6c4] sm:h-11 sm:w-7 sm:text-2xl"
          >
            {ch}
          </span>
        ))}
      </div>
    </div>
  );
}
