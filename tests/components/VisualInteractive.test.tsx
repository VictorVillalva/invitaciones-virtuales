import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Eye,
  EyeClosed,
  Volume2,
  VolumeOff,
  EllipsisVertical,
  ArrowUpRight,
  MapPin,
  Clock3,
} from "lucide-react";

describe("Lote 3 — Componentes interactivos Radix, Embla, AOS e iconos reales", () => {
  beforeEach(() => {
    if (!window.matchMedia) {
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          matches: false,
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });
    }
    if (!globalThis.ResizeObserver) {
      globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
    if (!globalThis.IntersectionObserver) {
      globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
        root = null;
        rootMargin = "";
        thresholds = [];
      } as unknown as typeof IntersectionObserver;
    }
    if (!Element.prototype.hasPointerCapture) {
      Element.prototype.hasPointerCapture = () => false;
    }
    if (!Element.prototype.setPointerCapture) {
      Element.prototype.setPointerCapture = () => {};
    }
    if (!Element.prototype.releasePointerCapture) {
      Element.prototype.releasePointerCapture = () => {};
    }
    if (!Element.prototype.scrollIntoView) {
      Element.prototype.scrollIntoView = () => {};
    }
  });

  it("Sheet (Dialog Radix) real abre, expone role=dialog, cierra con Escape y retorna foco al trigger", async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger asChild>
          <button type="button">Abrir diálogo</button>
        </SheetTrigger>
        <SheetContent>
          <SheetTitle>Título prueba</SheetTitle>
          <SheetDescription>Descripción accesible</SheetDescription>
        </SheetContent>
      </Sheet>
    );

    const trigger = screen.getByRole("button", { name: "Abrir diálogo" });
    await user.click(trigger);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Título prueba")).toBeVisible();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
  });

  it("AlertDialog real abre con role=alertdialog y cierra con Cancel", async () => {
    const user = userEvent.setup();
    render(
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button type="button">Eliminar registro</button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>¿Confirmar?</AlertDialogTitle>
          <AlertDialogDescription>Acción irreversible</AlertDialogDescription>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction>Confirmar</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    );

    await user.click(screen.getByRole("button", { name: "Eliminar registro" }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  });

  it("Select real respeta opciones habilitadas y disabled mediante interacción", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select onValueChange={onValueChange}>
        <SelectTrigger aria-label="Pases">
          <SelectValue placeholder="Selecciona" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1">1 pase</SelectItem>
          <SelectItem value="2" disabled>
            2 pases
          </SelectItem>
        </SelectContent>
      </Select>
    );

    await user.click(screen.getByRole("combobox", { name: "Pases" }));
    const opt1 = await screen.findByRole("option", { name: "1 pase" });
    const opt2 = await screen.findByRole("option", { name: "2 pases" });
    expect(opt2).toHaveAttribute("aria-disabled", "true");

    await user.click(opt1);
    expect(onValueChange).toHaveBeenCalledWith("1");
  });

  it("Carousel real renderiza diapositivas y controles accesibles", () => {
    render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Foto 1</CarouselItem>
          <CarouselItem>Foto 2</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    );

    expect(screen.getByRole("region")).toHaveAttribute("aria-roledescription", "carousel");
    expect(screen.getByText("Foto 1")).toBeInTheDocument();
    expect(screen.getByText("Foto 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /previous slide/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next slide/i })).toBeInTheDocument();
  });

  it("los iconos lucide-react v1 renderizan SVG sin errores", () => {
    const { container } = render(
      <div>
        <Eye data-testid="icon-eye" />
        <EyeClosed data-testid="icon-eye-closed" />
        <Volume2 data-testid="icon-vol" />
        <VolumeOff data-testid="icon-mute" />
        <EllipsisVertical data-testid="icon-dots" />
        <ArrowUpRight data-testid="icon-arrow" />
        <MapPin data-testid="icon-pin" />
        <Clock3 data-testid="icon-clock" />
      </div>
    );

    expect(container.querySelectorAll("svg").length).toBe(8);
  });
});
