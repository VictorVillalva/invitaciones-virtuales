'use client'
import { useCallback, useSyncExternalStore } from "react";

function subscribeResize(callback: () => void) {
    window.addEventListener("resize", callback);
    return () => window.removeEventListener("resize", callback);
}

function getServerSnapshot() {
    return true;
}

export function useIsMobile(breakpoint = 767) {
    const getSnapshot = useCallback(
        () => window.innerWidth <= breakpoint,
        [breakpoint]
    );

    const isMobile = useSyncExternalStore(
        subscribeResize,
        getSnapshot,
        getServerSnapshot
    );

    return {
        isMobile,
    };
}
