'use client'
import { useRef, useState, useEffect, useCallback } from "react";

const INITIAL_MUSIC_HINT =
    "Toca la pantalla o presiona el botón de reproducir para escuchar la música de fondo.";

export const useBackgroundMusic = () => {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [alert, setAlert] = useState<string | null>(INITIAL_MUSIC_HINT);
    const [showAlert, setShowAlert] = useState<boolean>(true);
    const [typeAlert, setTypeAlert] = useState("default");
    const [userInteracted, setUserInteracted] = useState<boolean>(false);

    // Manejo de alert de error
    const showErrorAlert = useCallback((message: string) => {
        setAlert(message);
        setShowAlert(true);
        setTypeAlert("error");
    }, []);

    // Auto-ocultar alerta cuando está visible
    useEffect(() => {
        if (!showAlert || typeAlert !== "error") return;
        const timer = setTimeout(() => {
            setShowAlert(false);
        }, 8000);
        return () => clearTimeout(timer);
    }, [showAlert, typeAlert]);

    // Escuchar las interacciones del usuario (incluyendo eventos touch para móviles)
    useEffect(() => {
        const handle = () => {
            if (!userInteracted) {
                setUserInteracted(true);
                setShowAlert(false);
                setAlert(null);
                if (audioRef.current && !isPlaying) {
                    audioRef.current.muted = false;
                    audioRef.current.volume = 1;
                    audioRef.current.play()
                        .then(() => {
                            setIsPlaying(true);
                        })
                        .catch((error) => {
                            showErrorAlert("No se pudo reproducir el audio.");
                            setIsPlaying(false);
                            console.error('Error al reproducir audio:', error);
                        });
                }
            }
            document.removeEventListener('click', handle);
            document.removeEventListener('touchstart', handle);
        };

        document.addEventListener('click', handle, { passive: true });
        document.addEventListener('touchstart', handle, { passive: true });

        return () => {
            document.removeEventListener('click', handle);
            document.removeEventListener('touchstart', handle);
        };
    }, [userInteracted, isPlaying, showErrorAlert]);

    const togglePlay = useCallback((): void => {
        if (audioRef.current) {
            if (!userInteracted) {
                setUserInteracted(true);
                setShowAlert(false);
                setAlert(null);
            }

            if (isPlaying) {
                audioRef.current.pause();
                setIsPlaying(false);
            } else {
                audioRef.current.muted = false;
                audioRef.current.volume = 1;
                audioRef.current.play()
                    .then(() => {
                        setIsPlaying(true);
                    })
                    .catch((error) => {
                        showErrorAlert("No se pudo reproducir el audio.");
                        setIsPlaying(false);
                        console.error('Error al reproducir audio:', error);
                    });
            }
        }
    }, [isPlaying, userInteracted, showErrorAlert]);

    // Manejar errores de carga
    const handleError = useCallback(() => {
        showErrorAlert("No se pudo cargar el archivo de audio. Verifique la ruta y el formato.");
    }, [showErrorAlert]);

    const handleCloseAlert = useCallback(() => {
        setShowAlert(false);
        setAlert(null);
    }, []);

    return {
        audioRef,
        isPlaying,
        alert,
        showAlert,
        typeAlert,
        userInteracted,
        togglePlay,
        handleError,
        handleCloseAlert
    };
};
