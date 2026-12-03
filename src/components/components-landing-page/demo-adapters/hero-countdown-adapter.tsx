"use client";
import { useMemo } from "react";
import { CalendarClock } from "lucide-react";
import CountDownInvitation3 from "@/components/components-invitations/CountDown-Invitation3";

interface HeroCountdownAdapterProps {
  readonly targetDateIso: string;
  readonly eventTag: string;
}

export function HeroCountdownAdapter({
  targetDateIso,
  eventTag,
}: HeroCountdownAdapterProps) {
  const targetDate = useMemo(() => new Date(targetDateIso), [targetDateIso]);

  return (
    <div className="rabe-glass rounded-2xl p-4 text-[#f5f8f8] w-full max-w-[290px]">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[#bad5d1]">
          <CalendarClock className="h-3.5 w-3.5 text-[#8fb9b4]" aria-hidden="true" />
          <span>Cuenta regresiva</span>
        </div>
        <span className="rounded-full bg-[#4d7f7b]/30 px-2 py-0.5 text-[11px] text-[#dcebe9]">
          {eventTag}
        </span>
      </div>

      <CountDownInvitation3
        targetDate={targetDate}
        showTitle={false}
        classNameContainer="h-10 w-10 rounded-xl bg-[#131f20]/70 border border-[#8fb9b4]/25"
        classNameDaysContainer="!text-base !leading-none font-semibold text-[#f5f8f8] tabular-nums"
        classNameText="text-[10px] text-[#bad5d1]"
      />
    </div>
  );
}
