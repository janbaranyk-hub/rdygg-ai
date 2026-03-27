import { useEffect, useRef, type RefObject } from "react";

export function useAutoScroll(
  containerRef: RefObject<HTMLDivElement | null>,
  deps: unknown[],
): void {
  const isNearBottom = useRef(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleScroll = () => {
      const threshold = 100;
      isNearBottom.current =
        el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
    };

    el.addEventListener("scroll", handleScroll);
    return () => el.removeEventListener("scroll", handleScroll);
  }, [containerRef]);

  useEffect(() => {
    const el = containerRef.current;
    if (el && isNearBottom.current) {
      el.scrollTop = el.scrollHeight;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
