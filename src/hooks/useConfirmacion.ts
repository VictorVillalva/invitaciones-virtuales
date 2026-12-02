'use client'
import type { Guest, GuestWhatsapp } from "@/types";
import axios from "axios";
import { ParamValue } from "next/dist/server/request/params";
import { useEffect, useState } from "react";

/**
 * Hook para manejar la lógica de confirmación de asistencia vía BFF (/api/rsvp/[code]).
 */
interface ConfirmacionProps {
    params: ParamValue;
    datos: Guest
}

function buildRsvpEndpoint(code: ParamValue): string {
    const normalized = Array.isArray(code) ? code[0] : code;
    return `/api/rsvp/${encodeURIComponent(String(normalized ?? ""))}`;
}

export const useConfirmacion = ({ params, datos }: ConfirmacionProps) => {
    const normalizedCode = Array.isArray(params) ? (params[0] ?? "") : String(params ?? "");
    const hasKids = datos?.hasKids === true;
    const [selectedOption, setSelectedOption] = useState("");
    const [selectedKidsOption, setSelectedKidsOption] = useState("")
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [headerError, setHeaderError] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalConfirmationOpen, setIsModalConfirmationOpen] = useState(false);
    const [submittedForCode, setSubmittedForCode] = useState<string | null>(null);
    const isSubmitted = datos?.hasConfirmed === true || submittedForCode === normalizedCode;
    const [localDatos, setLocalDatos] = useState(datos);

    const handleSelectChange = (value: string) => {
        setSelectedOption(value);
    };

    const handleSelectKidsChange = (value: string) => {
        setSelectedKidsOption(value);
    };

    const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // 1) Normaliza números
        const adultsNo = Number(selectedOption) || 0;
        const kidsNo = hasKids ? (Number(selectedKidsOption) || 0) : 0;
        const total = adultsNo + kidsNo;

        // 2) Validaciones de selects
        if (hasKids) {
            if (selectedOption === "" || selectedKidsOption === "") {
                setHeaderError("Olvidaste confirmar");
                setError("*Por favor, selecciona una opción para adultos y niños.");
                setIsModalOpen(true);
                return;
            }
        } else {
            if (selectedOption === "") {
                setHeaderError("Olvidaste confirmar");
                setError("Por favor, selecciona la cantidad de invitados que asistiran a la fiesta.");
                setIsModalOpen(true);
                return;
            }
        }

        // 3) No exceder pases
        if (total > datos.invitationQty) {
            setHeaderError("¡Ups! Creo que te has pasado");
            setError(`No puedes confirmar más de ${datos.invitationQty} personas. Revisa tu invitación e intenta nuevamente.`);
            setIsModalOpen(true);
            return;
        }

        // 4) Payload para BFF interno (el servidor deriva hasConfirmed y valida contra backend)
        const payload = {
            adultsNo,
            kidsNo,
            message,
        };

        try {
            await axios.post(buildRsvpEndpoint(params), payload, {
                timeout: 10_000,
            });

            // 5) Actualiza UI únicamente después de confirmar éxito del BFF (remediación DIAG-004)
            setSubmittedForCode(normalizedCode);
            setLocalDatos(prev => ({
                ...prev,
                ...payload,
                hasConfirmed: total > 0,
            }));

            if (total > 0) {
                setIsModalConfirmationOpen(true);
            } else {
                setHeaderError("Lamentamos que no puedas asistir");
                setError("Gracias por confirmarlo. Ojalá podamos coincidir en otra ocasión.");
                setIsModalOpen(true);
            }
        } catch {
            setSubmittedForCode(null);
            setIsModalConfirmationOpen(false);
            setHeaderError("Ocurrió un error");
            setError("Ocurrió un error al enviar la confirmación. Intenta de nuevo.");
            setIsModalOpen(true);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setIsModalConfirmationOpen(false)
    };

    return {
        hasKids,
        selectedKidsOption,
        selectedOption,
        message,
        error,
        headerError,
        isModalOpen,
        isModalConfirmationOpen,
        isSubmitted,
        localDatos,
        handleSelectKidsChange,
        handleSelectChange,
        handleMessageChange,
        handleSubmit,
        handleCloseModal,
    }
}

export const useConfirmacionPamela = ({ params, datos }: ConfirmacionProps) => {
    const normalizedCode = Array.isArray(params) ? (params[0] ?? "") : String(params ?? "");
    const hasKids = datos?.hasKids === true;
    const hasAdults = (datos?.adultsNo ?? 0) > 0;
    const [selectedOption, setSelectedOption] = useState("");
    const [selectedKidsOption, setSelectedKidsOption] = useState("")
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [headerError, setHeaderError] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalConfirmationOpen, setIsModalConfirmationOpen] = useState(false);
    const [submittedForCode, setSubmittedForCode] = useState<string | null>(null);
    const isSubmitted = datos?.hasConfirmed === true || submittedForCode === normalizedCode;
    const [localDatos, setLocalDatos] = useState(datos);

    const handleSelectChange = (value: string) => {
        setSelectedOption(value);
    };

    const handleSelectKidsChange = (value: string) => {
        setSelectedKidsOption(value);
    };

    const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // 1) Normaliza números
        const adultsNo = Number(selectedOption) || 0;
        const kidsNo = hasKids ? (Number(selectedKidsOption) || 0) : 0;
        const total = adultsNo + kidsNo;

        // 2) Validaciones de selects según combinaciones
        if (hasAdults && hasKids) {
            if (selectedOption === "" || selectedKidsOption === "") {
                setHeaderError("Olvidaste confirmar");
                setError("Por favor, selecciona una opción para adultos y menores.");
                setIsModalOpen(true);
                return;
            }
        } else if (hasAdults && !hasKids) {
            if (selectedOption === "") {
                setHeaderError("Olvidaste confirmar");
                setError("Por favor, selecciona una de las opciones permitidas para adultos.");
                setIsModalOpen(true);
                return;
            }
        } else if (!hasAdults && hasKids) {
            if (selectedKidsOption === "") {
                setHeaderError("Olvidaste confirmar");
                setError("Por favor, selecciona una de las opciones permitidas para menores.");
                setIsModalOpen(true);
                return;
            }
        }

        // 3) No exceder pases
        if (total > datos.invitationQty) {
            setHeaderError("¡Ups! Creo que te has pasado");
            setError(`No puedes confirmar más de ${datos.invitationQty} personas. Revisa tu invitación e intenta nuevamente.`);
            setIsModalOpen(true);
            return;
        }

        // 4) Payload para BFF interno
        const payload = {
            adultsNo,
            kidsNo,
            message,
        };

        try {
            await axios.post(buildRsvpEndpoint(params), payload, {
                timeout: 10_000,
            });

            // 5) Actualiza UI únicamente después de confirmar éxito del BFF (remediación DIAG-004)
            setSubmittedForCode(normalizedCode);
            setLocalDatos(prev => ({
                ...prev,
                ...payload,
                hasConfirmed: total > 0,
            }));

            if (total > 0) {
                setIsModalConfirmationOpen(true);
            } else {
                setHeaderError("Lamentamos que no puedas asistir");
                setError("Gracias por confirmarlo. Ojalá podamos coincidir en otra ocasión.");
                setIsModalOpen(true);
            }
        } catch {
            setSubmittedForCode(null);
            setIsModalConfirmationOpen(false);
            setHeaderError("Ocurrió un error");
            setError("Ocurrió un error al enviar la confirmación. Intenta de nuevo.");
            setIsModalOpen(true);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setIsModalConfirmationOpen(false)
    };

    return {
        hasKids,
        hasAdults,
        selectedKidsOption,
        selectedOption,
        message,
        error,
        headerError,
        isModalOpen,
        isModalConfirmationOpen,
        isSubmitted,
        localDatos,
        handleSelectKidsChange,
        handleSelectChange,
        handleMessageChange,
        handleSubmit,
        handleCloseModal,
    }
}

export const useConfirmacion2 = ({ params, datos }: ConfirmacionProps) => {
    const normalizedCode = Array.isArray(params) ? (params[0] ?? "") : String(params ?? "");
    const hasKids = datos?.hasKids === true;
    const [selectedOption, setSelectedOption] = useState("");
    const [selectedKidsOption, setSelectedKidsOption] = useState("")
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [headerError, setHeaderError] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalConfirmationOpen, setIsModalConfirmationOpen] = useState(false);
    const [submittedForCode, setSubmittedForCode] = useState<string | null>(null);
    const isSubmitted = datos?.hasConfirmed === true || submittedForCode === normalizedCode;
    const [localDatos, setLocalDatos] = useState(datos);

    const handleSelectChange = (value: string) => {
        setSelectedOption(value);
    };

    const handleSelectKidsChange = (value: string) => {
        setSelectedKidsOption(value);
    };

    const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // 1) Normaliza números
        const adultsNo = Number(selectedOption) || 0;
        const kidsNo = hasKids ? (Number(selectedKidsOption) || 0) : 0;
        const total = adultsNo + kidsNo;

        // 2) Validaciones de selects
        if (hasKids) {
            if (selectedOption === "" || selectedKidsOption === "") {
                setHeaderError("Olvidaste confirmar");
                setError("*Por favor, selecciona una opción para adultos y niños.");
                setIsModalOpen(true);
                return;
            }
        } else {
            if (selectedOption === "") {
                setHeaderError("Olvidaste confirmar");
                setError("Por favor, selecciona una opción.");
                setIsModalOpen(true);
                return;
            }
        }

        // 3) No exceder pases
        if (total > datos.invitationQty) {
            setHeaderError("¡Ups! Creo que te has pasado");
            setError(`No puedes confirmar más de ${datos.invitationQty} personas. Revisa tu invitación e intenta nuevamente.`);
            setIsModalOpen(true);
            return;
        }

        // 4) Payload para BFF interno
        const payload = {
            adultsNo,
            kidsNo,
            message,
        };

        try {
            await axios.post(buildRsvpEndpoint(params), payload, {
                timeout: 10_000,
            });

            // 5) Actualiza UI únicamente después de confirmar éxito del BFF (remediación DIAG-004)
            setSubmittedForCode(normalizedCode);
            setLocalDatos(prev => ({
                ...prev,
                ...payload,
                hasConfirmed: total > 0,
            }));

            if (total > 0) {
                setIsModalConfirmationOpen(true);
            } else {
                setHeaderError("Lamentamos que no puedas asistir");
                setError("Gracias por confirmarlo. Ojalá podamos coincidir en otra ocasión.");
                setIsModalOpen(true);
            }
        } catch {
            setSubmittedForCode(null);
            setIsModalConfirmationOpen(false);
            setHeaderError("Ocurrió un error");
            setError("Ocurrió un error al enviar la confirmación. Intenta de nuevo.");
            setIsModalOpen(true);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setIsModalConfirmationOpen(false)
    };

    return {
        hasKids,
        selectedKidsOption,
        selectedOption,
        message,
        error,
        headerError,
        isModalOpen,
        isModalConfirmationOpen,
        isSubmitted,
        localDatos,
        handleSelectKidsChange,
        handleSelectChange,
        handleMessageChange,
        handleSubmit,
        handleCloseModal,
    }
}

/**
 * Hook para obtener los datos del invitado vía BFF (/api/rsvp/[code]).
 */
interface UseConfirmacionAsistenciaProps {
    codeParam: ParamValue;
}

export const useConfirmacionAsistencia = ({ codeParam }: UseConfirmacionAsistenciaProps) => {
    const [guestsData, setGuestsData] = useState<Guest | null>(null);

    useEffect(() => {
        if (!codeParam) return;
        const controller = new AbortController();
        let active = true;
        const fetchData = async () => {
            try {
                const response = await axios.get(buildRsvpEndpoint(codeParam), {
                    timeout: 10_000,
                    signal: controller.signal,
                });
                if (active) setGuestsData(response.data.data);
            } catch {
                // Mantiene guestsData en null si no existe, falla o se cancela
            }
        };
        fetchData();
        return () => {
            active = false;
            controller.abort();
        };
    }, [codeParam]);

    return {
        codeParam,
        guestsData
    }
}

export const useConfirmacionAsistenciaPamela = ({ codeParam }: UseConfirmacionAsistenciaProps) => {
    const [guestsData, setGuestsData] = useState<Guest | null>(null);

    useEffect(() => {
        if (!codeParam) return;
        const controller = new AbortController();
        let active = true;
        const fetchData = async () => {
            try {
                const response = await axios.get(buildRsvpEndpoint(codeParam), {
                    timeout: 10_000,
                    signal: controller.signal,
                });
                if (active) setGuestsData(response.data.data);
            } catch {
                // Mantiene guestsData en null si no existe, falla o se cancela
            }
        };
        fetchData();
        return () => {
            active = false;
            controller.abort();
        };
    }, [codeParam]);

    return {
        codeParam,
        guestsData
    }
}

export const useDatosInvitadoWhatsapp = ({ codeParam }: UseConfirmacionAsistenciaProps) => {
    const [guestsData, setGuestsData] = useState<GuestWhatsapp | null>(null);

    useEffect(() => {
        if (!codeParam) return;
        const controller = new AbortController();
        let active = true;
        const fetchData = async () => {
            try {
                const response = await axios.get(buildRsvpEndpoint(codeParam), {
                    timeout: 10_000,
                    signal: controller.signal,
                });
                if (active) setGuestsData(response.data.data);
            } catch {
                // Mantiene guestsData en null si no existe, falla o se cancela
            }
        };
        fetchData();
        return () => {
            active = false;
            controller.abort();
        };
    }, [codeParam]);

    return {
        codeParam,
        guestsData
    }
}
