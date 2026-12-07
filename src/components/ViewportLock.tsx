"use client";

import { useEffect } from "react";

/**
 * Mobile browsers do not fully honor `user-scalable=no` in the viewport meta:
 * iOS Safari still accepts pinch gestures and, once the visual viewport is
 * scaled, the page can be panned sideways showing empty canvas. This guard
 * blocks WebKit's gesture events and any two-finger touch move so the app
 * stays at scale 1 and never drifts horizontally. Normal one-finger scrolling
 * and horizontal rails keep working.
 */
export function ViewportLock() {
  useEffect(() => {
    const prevent = (event: Event) => event.preventDefault();

    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 1) event.preventDefault();
    };

    document.addEventListener("gesturestart", prevent);
    document.addEventListener("gesturechange", prevent);
    document.addEventListener("gestureend", prevent);
    document.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      document.removeEventListener("gesturestart", prevent);
      document.removeEventListener("gesturechange", prevent);
      document.removeEventListener("gestureend", prevent);
      document.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  return null;
}
