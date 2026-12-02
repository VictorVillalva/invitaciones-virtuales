'use client'
import type { SpotifySongs } from "@/types";
import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";

interface SpotifyHookMessages {
    emptySearch: string;
    searchError: string;
    noResponse: string;
    offline: string;
    rateLimited: string;
    addSuccess: string;
    addError: string;
    playlistError: string;
}

const DEFAULT_MESSAGES: SpotifyHookMessages = {
    emptySearch: "No se encontraron canciones",
    searchError: "No se lograron encontrar las canciones.",
    noResponse: "Sin respuesta del servidor",
    offline: "No hay conexión a internet",
    rateLimited: "Límite de solicitudes alcanzado. Intenta nuevamente más tarde.",
    addSuccess: "La cancion fue agregada con exito.",
    addError: "Error al agregar la canción a la lista de reproducción.",
    playlistError: "Error al obtener la playlist.",
};

const PAMELA_MESSAGES: SpotifyHookMessages = {
    emptySearch:
        "Ups, al parecer no se encontraron canciones con el nombre. Por favor, inténtelo de nuevo.",
    searchError:
        "Lamentamos las molestias, pero no se lograron encontrar las canciones, por favor intenta mas tarde.",
    noResponse:
        "Lamentamos las molestias, pero estamos presentando problemas con el servidor de Spotify, por favor intenta mas tarde.",
    offline:
        "No tienes conexión a internet, por favor intenta conectarte e intenta de nuevo.",
    rateLimited:
        "Lamentamos las molestias, se alcanzó el límite de solicitudes. Intenta más tarde.",
    addSuccess: "Haz agregado la canción con exito.",
    addError:
        "Lamentamos las molestias, ocurrio un error al agregar tu canción a la playlist, por favor intenta de nuevo.",
    playlistError:
        "Lamentamos las molestas, pero la Playlist no esta disponible por el momento, por favor intenta mas tarde.",
};

const INVITATION_MESSAGES: SpotifyHookMessages = {
    ...PAMELA_MESSAGES,
    emptySearch: "Ups, al parecer no se encontraron canciones con el nombre.",
};

function resolveAxiosErrorMessage(
    err: unknown,
    messages: SpotifyHookMessages,
    fallback: string
): string {
    if (axios.isAxiosError(err)) {
        if (err.response) {
            if (err.response.status === 429) {
                return messages.rateLimited;
            }
            const serverMsg = (err.response.data as { error?: unknown } | undefined)?.error;
            if (typeof serverMsg === "string" && serverMsg.trim().length > 0) {
                return serverMsg;
            }
            return fallback;
        }
        if (err.request) {
            if (typeof navigator !== "undefined" && navigator.onLine === false) {
                return messages.offline;
            }
            return messages.noResponse;
        }
    }
    return fallback;
}

function useSpotifyBffBase(
    eventKey: string,
    messages: SpotifyHookMessages,
    options?: { refreshAfterAdd?: boolean; trackSuccessAlert?: boolean }
) {
    const refreshAfterAdd = options?.refreshAfterAdd ?? true;
    const trackSuccessAlert = options?.trackSuccessAlert ?? false;

    const [query, setQuery] = useState("");
    const [songs, setSongs] = useState<SpotifySongs[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showAlert, setShowAlert] = useState(false);
    const [showAlertSuccess, setShowAlertSuccess] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [playlistSongs, setPlaylistSongs] = useState<SpotifySongs[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const searchSeqRef = useRef(0);
    const searchAbortRef = useRef<AbortController | null>(null);

    const triggerErrorAlert = useCallback((message: string) => {
        setError(message);
        setShowAlert(true);
        setTimeout(() => {
            setShowAlert(false);
        }, 5000);
    }, []);

    const getPlaylistSongs = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await axios.get<{ data?: { songs?: SpotifySongs[] } }>(
                "/api/spotify/playlist",
                { params: { event: eventKey }, timeout: 10_000 }
            );
            const fetchedSongs = response.data?.data?.songs ?? [];
            setPlaylistSongs(fetchedSongs);
        } catch (err) {
            triggerErrorAlert(
                resolveAxiosErrorMessage(err, messages, messages.playlistError)
            );
        } finally {
            setIsLoading(false);
        }
    }, [eventKey, messages, triggerErrorAlert]);

    useEffect(() => {
        let active = true;
        const controller = new AbortController();

        axios
            .get<{ data?: { songs?: SpotifySongs[] } }>("/api/spotify/playlist", {
                params: { event: eventKey },
                timeout: 10_000,
                signal: controller.signal,
            })
            .then((response) => {
                if (!active) return;
                const fetchedSongs = response.data?.data?.songs ?? [];
                setPlaylistSongs(fetchedSongs);
            })
            .catch((err) => {
                if (!active || axios.isCancel(err)) return;
                triggerErrorAlert(
                    resolveAxiosErrorMessage(err, messages, messages.playlistError)
                );
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });

        return () => {
            active = false;
            controller.abort();
        };
    }, [eventKey, messages, triggerErrorAlert]);

    const searchSong = useCallback(
        async (overrideQuery?: string) => {
            const term = (overrideQuery ?? query).trim();
            searchSeqRef.current += 1;
            const currentSeq = searchSeqRef.current;
            searchAbortRef.current?.abort();

            setIsLoading(true);
            setError(null);
            setSongs([]);

            if (!term) {
                triggerErrorAlert(messages.emptySearch);
                setIsLoading(false);
                return;
            }

            const controller = new AbortController();
            searchAbortRef.current = controller;

            try {
                const response = await axios.get<{ data?: { songs?: SpotifySongs[] } }>(
                    "/api/spotify/search",
                    {
                        params: {
                            q: term,
                            limit: 10,
                        },
                        timeout: 10_000,
                        signal: controller.signal,
                    }
                );

                if (currentSeq !== searchSeqRef.current) return;

                const searchResults = response.data?.data?.songs ?? [];
                if (searchResults.length === 0) {
                    triggerErrorAlert(messages.emptySearch);
                }
                setSongs(searchResults);
            } catch (err) {
                if (currentSeq !== searchSeqRef.current || axios.isCancel(err)) {
                    return;
                }
                triggerErrorAlert(
                    resolveAxiosErrorMessage(err, messages, messages.searchError)
                );
            } finally {
                if (currentSeq === searchSeqRef.current) {
                    setIsLoading(false);
                }
            }
        },
        [messages, query, triggerErrorAlert]
    );

    const addToPlayList = useCallback(
        async (songId: string) => {
            setError(null);
            try {
                await axios.post(
                    "/api/spotify/tracks",
                    {
                        event: eventKey,
                        songId,
                    },
                    { timeout: 10_000 }
                );

                if (trackSuccessAlert) {
                    setQuery("");
                    setSongs([]);
                    setShowAlertSuccess(true);
                }
                setSuccess(messages.addSuccess);

                if (refreshAfterAdd) {
                    await getPlaylistSongs();
                }
            } catch (err) {
                setSuccess(null);
                if (trackSuccessAlert) {
                    setShowAlertSuccess(false);
                }
                triggerErrorAlert(
                    resolveAxiosErrorMessage(err, messages, messages.addError)
                );
            }
        },
        [
            eventKey,
            getPlaylistSongs,
            messages,
            refreshAfterAdd,
            trackSuccessAlert,
            triggerErrorAlert,
        ]
    );

    const handleSelectSong = useCallback(
        (songId: string) => {
            const isSongInPlaylist = playlistSongs.some((song) => song.id === songId);
            if (isSongInPlaylist) {
                setIsModalOpen(true);
            } else {
                addToPlayList(songId);
            }
        },
        [addToPlayList, playlistSongs]
    );

    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
    }, []);

    const handleCloseAlert = useCallback(() => {
        setSuccess(null);
        setError(null);
        setShowAlert(false);
        setShowAlertSuccess(false);
    }, []);

    useEffect(() => {
        if (!success) return;
        const timeout = setTimeout(() => {
            setSuccess(null);
            setShowAlertSuccess(false);
        }, 5000);
        return () => clearTimeout(timeout);
    }, [success]);

    return {
        query,
        setQuery,
        songs,
        isLoading,
        error,
        showAlert,
        showAlertSuccess,
        success,
        playlistSongs,
        isModalOpen,
        searchSong,
        handleSelectSong,
        handleCloseModal,
        handleCloseAlert,
    };
}

export const useSpotify = () => {
    const state = useSpotifyBffBase("default", DEFAULT_MESSAGES, {
        refreshAfterAdd: true,
        trackSuccessAlert: false,
    });

    return {
        query: state.query,
        setQuery: state.setQuery,
        songs: state.songs,
        isLoading: state.isLoading,
        error: state.error,
        showAlert: state.showAlert,
        success: state.success,
        playlistSongs: state.playlistSongs,
        isModalOpen: state.isModalOpen,
        searchSong: state.searchSong,
        handleSelectSong: state.handleSelectSong,
        handleCloseModal: state.handleCloseModal,
        handleCloseAlert: state.handleCloseAlert,
    };
};

export const useSpotifyPamela = () => {
    return useSpotifyBffBase("pamela", PAMELA_MESSAGES, {
        refreshAfterAdd: true,
        trackSuccessAlert: true,
    });
};

interface SpotifyInvitationOptions {
    event?: string;
    apiRefreshToken?: string;
    spotifyPlaylistId?: string;
}

export const useSpotifyInvitation = (options: SpotifyInvitationOptions = {}) => {
    // La playlist autorizada se resuelve exclusivamente en el servidor por clave de evento;
    // apiRefreshToken y spotifyPlaylistId se conservan solo por compatibilidad de firma y no se usan en el cliente.
    const eventKey = options.event?.trim() || "invitation";
    const state = useSpotifyBffBase(eventKey, INVITATION_MESSAGES, {
        refreshAfterAdd: false,
        trackSuccessAlert: false,
    });

    return {
        query: state.query,
        setQuery: state.setQuery,
        songs: state.songs,
        isLoading: state.isLoading,
        error: state.error,
        showAlert: state.showAlert,
        success: state.success,
        playlistSongs: state.playlistSongs,
        isModalOpen: state.isModalOpen,
        searchSong: state.searchSong,
        handleSelectSong: state.handleSelectSong,
        handleCloseModal: state.handleCloseModal,
        handleCloseAlert: state.handleCloseAlert,
    };
};
