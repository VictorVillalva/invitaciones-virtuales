import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import Cookies from "js-cookie";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginForm from "@/components/components-admin/loginForm";
import { UserProvider } from "@/context/UserContext";
import { syntheticUser } from "../fixtures/synthetic-data";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

vi.mock("axios");
const mockedAxios = vi.mocked(axios, true);

const renderLogin = () =>
  render(
    <UserProvider>
      <LoginForm />
    </UserProvider>
  );

describe("LoginForm", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockedAxios.post.mockReset();
    Cookies.remove("token");
  });

  it("renderiza los campos de usuario, contraseña y botón de envío", () => {
    renderLogin();

    expect(screen.getByLabelText("Usuario")).toBeInTheDocument();
    expect(screen.getByLabelText("Contraseña")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Ingresar" })
    ).toBeInTheDocument();
  });

  it("alterna la visibilidad de la contraseña al pulsar el botón ocular", async () => {
    const user = userEvent.setup();
    renderLogin();

    const passwordInput = screen.getByLabelText("Contraseña");
    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(
      screen.getByRole("button", { name: "Mostrar contraseña" })
    );
    expect(passwordInput).toHaveAttribute("type", "text");

    await user.click(
      screen.getByRole("button", { name: "Ocultar contraseña" })
    );
    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("bloquea el envío si los datos no cumplen el esquema Zod", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText("Usuario"), "ab");
    await user.type(screen.getByLabelText("Contraseña"), "123");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(mockedAxios.post).not.toHaveBeenCalled();
  });

  it("autentica, persiste cookie/localStorage y redirige al dashboard con credenciales válidas", async () => {
    const user = userEvent.setup();
    mockedAxios.post.mockResolvedValueOnce({ data: { data: syntheticUser } });

    renderLogin();

    await user.type(screen.getByLabelText("Usuario"), "usuario.prueba");
    await user.type(screen.getByLabelText("Contraseña"), "clave-sintetica-123");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        "http://mock-backend.test/api/invitation/sign-in",
        {
          credentials: {
            username: "usuario.prueba",
            password: "clave-sintetica-123",
          },
        },
        { timeout: 10_000 }
      );
    });

    expect(Cookies.get("token")).toBe(syntheticUser.token);
    expect(JSON.parse(localStorage.getItem("userData") ?? "{}")).toEqual(
      syntheticUser
    );
    expect(mockPush).toHaveBeenCalledWith("administrador/dashboard");
  });

  it("muestra mensaje de error cuando el backend rechaza credenciales o falla la red", async () => {
    const user = userEvent.setup();
    mockedAxios.post.mockRejectedValueOnce(new Error("401 Unauthorized"));

    renderLogin();

    await user.type(screen.getByLabelText("Usuario"), "usuario.invalido");
    await user.type(screen.getByLabelText("Contraseña"), "clave-erronea");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() => {
      expect(
        screen.getByText("Credenciales inválidas. Por favor, inténtalo de nuevo.")
      ).toBeInTheDocument();
    });
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("muestra estado de carga mientras la petición está en curso", async () => {
    const user = userEvent.setup();
    let resolvePost!: (val: unknown) => void;
    mockedAxios.post.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolvePost = resolve;
        })
    );

    renderLogin();

    await user.type(screen.getByLabelText("Usuario"), "usuario.prueba");
    await user.type(screen.getByLabelText("Contraseña"), "clave-sintetica");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(
      screen.getByRole("button", { name: "Ingresando..." })
    ).toBeInTheDocument();

    resolvePost({ data: { data: syntheticUser } });
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("administrador/dashboard");
    });
  });
});
