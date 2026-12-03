import Image from "next/image";
import Link from "next/link";
import Rabe from "@/assets/images/landing/rabe-logo.png";
import Whatsapp from "@/assets/icons/Whatsapp";
import { LANDING_CONTACT, LANDING_NAV_LINKS } from "@/data/landing";

export function FooterLanding() {
  return (
    <footer className="bg-[#0e1819] border-t border-[#bad5d1]/15 py-12 sm:py-16 text-[#dcebe9]">
      <div className="rabe-stage-container flex flex-col gap-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div className="flex flex-col gap-3 max-w-[34ch]">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f5f8f8] p-1">
                <Image
                  src={Rabe}
                  alt="Logotipo de Invitaciones Virtuales Rabe"
                  width={24}
                  height={16}
                  className="object-contain h-auto w-auto"
                />
              </span>
              <span className="rabe-display text-base font-semibold tracking-tight text-[#f5f8f8]">
                Invitaciones Virtuales
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#bad5d1]">
              Creamos invitaciones digitales únicas que combinan diseño,
              personalización y tecnología para que tu evento brille desde el
              primer clic.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="rabe-display text-sm font-semibold text-[#f5f8f8]">
              Secciones
            </h3>
            <ul className="flex flex-col gap-1">
              {LANDING_NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="rabe-focus-dark inline-flex min-h-11 items-center text-sm text-[#bad5d1] hover:text-[#f5f8f8] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="rabe-display text-sm font-semibold text-[#f5f8f8]">
              Contacto
            </h3>
            <p className="text-sm text-[#dcebe9]">{LANDING_CONTACT.phoneDisplay}</p>
            <p className="text-sm text-[#bad5d1]">
              {LANDING_CONTACT.scheduleHours} {LANDING_CONTACT.timezoneLabel}
            </p>
            <div className="pt-1">
              <Link
                href={LANDING_CONTACT.whatsappBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="rabe-focus-dark inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#8fb9b4]/35 bg-[#f5f8f8] hover:bg-[#dcebe9] transition-colors"
              >
                <Whatsapp width="22" height="22" />
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-[#bad5d1]/15 pt-6 text-xs text-[#8fb9b4]">
          <span>© 2025 Rabe Innovations. Todos los derechos reservados.</span>
        </div>
      </div>
    </footer>
  );
}
