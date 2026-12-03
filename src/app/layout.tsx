import type { Metadata } from "next";
import {
  ephesis,
  inter,
  lexend,
  libreCaslonText,
  lobsterTwo,
} from "@/assets/fonts/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Invitaciones Virtuales | Experiencias digitales interactivas",
  description:
    "Diseñamos invitaciones virtuales interactivas con música, galería, cuenta regresiva y confirmación de asistencia en tiempo real.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${lexend.variable} ${libreCaslonText.variable} ${ephesis.variable} ${lobsterTwo.variable}`}
    >
      <head>
        <link rel="icon" href="/assets/Logo-Rabe.svg" />
      </head>
      <body className={`${inter.className} antialiased relative`}>
        {children}
      </body>
    </html>
  );
}
