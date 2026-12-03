"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Rabe from "@/assets/images/landing/rabe-logo.png";
import { LANDING_CONTACT, LANDING_NAV_LINKS } from "@/data/landing";

export default function NavbarBasic() {
  const [isToggleOpen, setIsToggleOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isToggleOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsToggleOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isToggleOpen]);

  const closeMenu = () => setIsToggleOpen(false);

  return (
    <header
      className="sticky top-0 z-40 w-full border-b backdrop-blur-md"
      style={{
        backgroundColor: "rgba(19, 31, 32, 0.84)",
        borderColor: "rgba(186, 213, 209, 0.16)",
      }}
    >
      <a
        href="#hero-heading"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#f5f8f8] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#131f20] focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-[#bad5d1]"
      >
        Saltar al contenido principal
      </a>
      <div className="rabe-stage-container">
        <nav
          aria-label="Navegación principal"
          className="flex h-16 sm:h-[4.5rem] items-center justify-between gap-4"
        >
          <Link
            href="/"
            className="rabe-focus-dark flex items-center gap-2.5 rounded-md py-1.5"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f5f8f8] p-1">
              <Image
                src={Rabe}
                alt="Logotipo de Invitaciones Virtuales Rabe"
                width={24}
                height={16}
                className="object-contain h-auto w-auto"
              />
            </span>
            <span className="rabe-display text-sm sm:text-base font-semibold tracking-tight text-[#f5f8f8]">
              Invitaciones Virtuales
            </span>
          </Link>

          <ul className="hidden lg:flex items-center gap-1">
            {LANDING_NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rabe-focus-dark inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-[#dcebe9] hover:bg-[#f5f8f8]/10 hover:text-[#f5f8f8] transition-colors duration-150"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden lg:flex items-center gap-3">
            <span className="text-xs text-[#bad5d1]">
              {LANDING_CONTACT.phoneDisplay}
            </span>
            <Link
              href={LANDING_CONTACT.whatsappHeroUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rabe-focus-dark rabe-cta-light inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-5 text-sm font-semibold"
            >
              <span>Pedir información</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <button
            ref={triggerRef}
            type="button"
            className="rabe-focus-dark inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#bad5d1]/25 bg-[#283939]/70 text-[#f5f8f8] active:scale-95 transition-transform duration-150 lg:hidden"
            onClick={() => setIsToggleOpen((prev) => !prev)}
            aria-expanded={isToggleOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={
              isToggleOpen
                ? "Cerrar menú de navegación"
                : "Abrir menú de navegación"
            }
          >
            {isToggleOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </nav>
      </div>

      <div
        id="mobile-nav-drawer"
        aria-hidden={!isToggleOpen}
        className={`lp-drawer absolute inset-x-0 top-full border-b shadow-2xl lg:hidden ${
          isToggleOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0 pointer-events-none"
        }`}
        style={{
          backgroundColor: "#131f20",
          borderColor: "rgba(186, 213, 209, 0.2)",
        }}
      >
        <div className="rabe-stage-container py-5 flex flex-col gap-2">
          <ul className="flex flex-col gap-1">
            {LANDING_NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  tabIndex={isToggleOpen ? 0 : -1}
                  onClick={closeMenu}
                  className="rabe-focus-dark flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-[#f5f8f8] hover:bg-[#283939]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="pt-3 border-t border-[#bad5d1]/15">
            <Link
              href={LANDING_CONTACT.whatsappHeroUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isToggleOpen ? 0 : -1}
              onClick={closeMenu}
              className="rabe-focus-dark rabe-cta-light flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
            >
              <span>Pedir información por WhatsApp</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
