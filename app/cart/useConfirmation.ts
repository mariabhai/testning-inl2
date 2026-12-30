"use client";

import { useRef, useState } from "react";

const visibleFor = 3000;

// Smaken säkrad: show() makes it visible, and it hides itself 3 seconds
// after the last call. A new add restarts the 3 seconds.
export function useConfirmation() {
  const [visible, setVisible] = useState(false);
  // useRef keeps the timer between renders without drawing the page again.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function show() {
    if (timer.current) {
      clearTimeout(timer.current);
    }
    setVisible(true);
    timer.current = setTimeout(() => setVisible(false), visibleFor);
  }

  return { visible, show };
}
