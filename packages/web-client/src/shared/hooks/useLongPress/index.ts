import { useCallback, useEffect, useRef } from "react";

import type { MouseEvent, PointerEvent } from "react";

export type UseLongPressOptions = {
  onPress: () => void;
  disabled?: boolean;
  delay?: number;
  interval?: number;
};

export function useLongPress({
  onPress,
  disabled = false,
  delay = 350,
  interval = 80,
}: UseLongPressOptions) {
  const onPressRef = useRef(onPress);
  onPressRef.current = onPress;

  const timeoutRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (disabled) {
      stop();
    }
  }, [disabled, stop]);

  useEffect(() => stop, [stop]);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    onPressRef.current();
    stop();

    timeoutRef.current = window.setTimeout(() => {
      intervalRef.current = window.setInterval(() => {
        onPressRef.current();
      }, interval);
    }, delay);
  };

  const onClick = (event: MouseEvent<HTMLElement>) => {
    // Mouse/touch already handled in pointerdown; detail === 0 for keyboard activation.
    if (disabled || event.detail !== 0) return;
    onPressRef.current();
  };

  const onContextMenu = (event: MouseEvent<HTMLElement>) => {
    event.preventDefault();
  };

  return {
    onPointerDown,
    onPointerUp: stop,
    onPointerCancel: stop,
    onLostPointerCapture: stop,
    onClick,
    onContextMenu,
  };
}
