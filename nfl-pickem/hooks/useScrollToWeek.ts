import { useEffect, useRef } from 'react';

export function useScrollToWeek(
  targetWeek: string | null,
  enabled: boolean = true,
  prefix: string = 'week'
) {
  const hasScrolled = useRef(false);

  useEffect(() => {
    if (!enabled || !targetWeek || hasScrolled.current) return;

    const timer = setTimeout(() => {
      const el = document.getElementById(`${prefix}-${targetWeek}`);
      if (el) {
        const topPos = el.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top: Math.max(0, topPos), behavior: 'smooth' });
        hasScrolled.current = true;
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [targetWeek, enabled, prefix]);
}