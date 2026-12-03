"use client";
import { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import SelectConfirmationInvitation from "@/components/components-invitations/Confirmacion/SelectConfirmation-Invitation";

interface HeroRsvpAdapterProps {
  readonly guestSampleName: string;
  readonly maxPasses: number;
  readonly onSimulateConfirm?: (passes: number) => void;
}

export function HeroRsvpAdapter({
  guestSampleName,
  maxPasses,
  onSimulateConfirm,
}: HeroRsvpAdapterProps) {
  const [selectedOption, setSelectedOption] = useState<string>("2");
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = () => {
    setConfirmed(true);
    onSimulateConfirm?.(Number(selectedOption || 0));
  };

  const handleReset = () => {
    setConfirmed(false);
    setSelectedOption("2");
  };

  return (
    <div className="rabe-glass rounded-2xl p-4 text-[#f5f8f8] w-full max-w-[300px]">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-medium text-[#bad5d1]">
          Confirmación RSVP
        </span>
        <span className="text-[11px] text-[#8fb9b4]">Ejemplo local</span>
      </div>

      {confirmed ? (
        <div
          key="confirmed-state"
          role="status"
          aria-live="polite"
          className="rabe-scene-swap flex flex-col gap-3 rounded-xl bg-[#335251]/45 border border-[#8fb9b4]/35 p-3"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-[#bad5d1] mt-0.5"
              aria-hidden="true"
            />
            <div className="text-xs leading-relaxed">
              <p className="font-semibold text-[#f5f8f8]">
                {selectedOption === "0"
                  ? "Ausencia registrada (ejemplo)"
                  : `Asistencia confirmada: ${selectedOption} ${
                      selectedOption === "1" ? "pase" : "pases"
                    }`}
              </p>
              <p className="text-[#dcebe9]/85 mt-0.5">{guestSampleName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="rabe-focus-dark inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-[#131f20]/70 px-3 text-xs font-medium text-[#dcebe9] hover:bg-[#131f20] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reiniciar simulación</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 text-[#131f20]">
          <div className="[&_legend]:text-xs [&_legend]:text-[#dcebe9] [&_legend]:mb-1.5">
            <SelectConfirmationInvitation
              label={`Pases para ${guestSampleName}`}
              placeholder="Selecciona pases"
              selectedOption={selectedOption}
              onSelect={setSelectedOption}
              persons={maxPasses}
            />
          </div>
          <button
            type="button"
            onClick={handleConfirm}
            className="rabe-focus-dark rabe-cta-light inline-flex min-h-10 w-full items-center justify-center rounded-xl px-4 text-xs font-semibold"
          >
            Confirmar ejemplo
          </button>
        </div>
      )}
    </div>
  );
}
