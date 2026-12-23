import * as React from "react";

const MOBILE_BREAKPOINT = 768;

/**
 * Returns false until mounted to avoid SSR/client hydration mismatch (sidebar layout).
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount sync after SSR (starts false)
    setIsMobile(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}
