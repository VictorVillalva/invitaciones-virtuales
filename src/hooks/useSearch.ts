import { InputSearchProps } from "@/types";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { z } from "@/lib/validation/zod-config";

const SEARCH_CACHE_PREFIX = "spotify_search_cache:";
const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHE_ENTRIES = 20;
const MAX_ENTRY_BYTES = 32_768;

const cachedSearchEntrySchema = z.object({
    timestamp: z.number().finite(),
    count: z.number().int().min(0),
});

function getCacheKey(term: string): string {
    return `${SEARCH_CACHE_PREFIX}${term.trim().toLowerCase()}`;
}

function sweepSearchCache(now: number): void {
    if (typeof window === "undefined") return;
    try {
        const entries: { key: string; timestamp: number }[] = [];
        for (let i = 0; i < localStorage.length; i += 1) {
            const key = localStorage.key(i);
            if (!key || !key.startsWith(SEARCH_CACHE_PREFIX)) continue;
            const raw = localStorage.getItem(key);
            if (!raw) {
                localStorage.removeItem(key);
                continue;
            }
            try {
                const parsed = cachedSearchEntrySchema.safeParse(JSON.parse(raw));
                if (!parsed.success || now - parsed.data.timestamp > CACHE_TTL_MS) {
                    localStorage.removeItem(key);
                } else {
                    entries.push({ key, timestamp: parsed.data.timestamp });
                }
            } catch {
                localStorage.removeItem(key);
            }
        }
        if (entries.length >= MAX_CACHE_ENTRIES) {
            entries.sort((a, b) => a.timestamp - b.timestamp);
            const toDelete = entries.length - MAX_CACHE_ENTRIES + 1;
            for (let i = 0; i < toDelete; i += 1) {
                localStorage.removeItem(entries[i].key);
            }
        }
    } catch {
        // Ignora fallos de acceso a almacenamiento
    }
}

export function readBoundedSearchCache(term: string, now = Date.now()): boolean {
    if (typeof window === "undefined") return false;
    const key = getCacheKey(term);
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return false;
        const parsed = cachedSearchEntrySchema.safeParse(JSON.parse(raw));
        if (!parsed.success || now - parsed.data.timestamp > CACHE_TTL_MS) {
            localStorage.removeItem(key);
            return false;
        }
        return true;
    } catch {
        try {
            localStorage.removeItem(key);
        } catch {
            // Ignora
        }
        return false;
    }
}

export function writeBoundedSearchCache(
    term: string,
    count: number,
    now = Date.now()
): void {
    if (typeof window === "undefined") return;
    const key = getCacheKey(term);
    const payload = JSON.stringify({ timestamp: now, count });
    const byteLength =
        typeof TextEncoder !== "undefined"
            ? new TextEncoder().encode(key).length +
              new TextEncoder().encode(payload).length
            : key.length + payload.length;
    if (byteLength > MAX_ENTRY_BYTES) return;

    sweepSearchCache(now);
    try {
        localStorage.setItem(key, payload);
    } catch {
        // QuotaExceededError o almacenamiento deshabilitado: limpiar caché propia e ignorar
        try {
            for (let i = localStorage.length - 1; i >= 0; i -= 1) {
                const k = localStorage.key(i);
                if (k && k.startsWith(SEARCH_CACHE_PREFIX)) {
                    localStorage.removeItem(k);
                }
            }
        } catch {
            // Ignora
        }
    }
}

export const useSearch = ({ query, setQuery, selectSong, searchSong, songs }: InputSearchProps) => {
    const [showResults, setShowResults] = useState<boolean>(false);
    const [debouncedQuery, setDebouncedQuery] = useState<string>(query);
    const [isFetching, setIsFetching] = useState<boolean>(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const firstRender = useRef<boolean>(true);

    // Efecto para manejar clics fuera del componente
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowResults(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Efecto para manejar el debounce del input y mostrar caché vigente sin setState síncrono en el efecto de búsqueda
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(query);
            const trimmed = query.trim();
            if (trimmed !== "" && readBoundedSearchCache(trimmed) && songs.length > 0) {
                setShowResults(true);
            }
        }, 100);

        return () => clearTimeout(timer);
    }, [query, songs.length]);

    // Efecto para realizar la búsqueda cuando cambia debouncedQuery
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }

        const trimmed = debouncedQuery.trim();
        if (trimmed === "") {
            return;
        }

        if (readBoundedSearchCache(trimmed) && songs.length > 0) {
            return;
        }

        if (isFetching) return;

        let active = true;
        const doSearch = async () => {
            setIsFetching(true);
            try {
                await searchSong(trimmed);
                if (!active) return;
                setShowResults(true);
                writeBoundedSearchCache(trimmed, songs.length);
            } catch (error) {
                if (!active) return;
                const err = error as AxiosError;
                if (err.response?.status === 429) {
                    console.error("Límite de solicitudes alcanzado. Intenta nuevamente en unos segundos.");
                } else {
                    console.error("Error al realizar la búsqueda de canciones.");
                }
            } finally {
                if (active) setIsFetching(false);
            }
        };

        doSearch();
        return () => {
            active = false;
        };
    }, [debouncedQuery, searchSong, isFetching, songs.length]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
    };

    const handleSelectSong = (songId: string) => {
        selectSong(songId);
        setShowResults(false);
    };

    const handleFocus = () => {
        if (query.trim() !== "" && songs.length > 0) {
            setShowResults(false);
        }
    };

    return {
        showResults,
        debouncedQuery,
        searchRef,
        handleInputChange,
        handleSelectSong,
        handleFocus,
    };
};
