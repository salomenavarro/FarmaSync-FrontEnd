import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";

import { getLoginErrorMessage } from "./useLogin";

function createLoginError(message: string): AxiosError {
  const headers = new AxiosHeaders();

  return new AxiosError(
    "Request failed",
    "ERR_BAD_REQUEST",
    { headers },
    undefined,
    {
      data: { message },
      status: 401,
      statusText: "Unauthorized",
      headers,
      config: { headers },
    },
  );
}

describe("getLoginErrorMessage", () => {
  it("shows neutral guidance for invalid credentials without revealing account existence", () => {
    const message = getLoginErrorMessage(
      createLoginError("Documento o contraseña incorrectos."),
    );

    expect(message).toContain("Verifica tu documento y contraseña");
    expect(message).toContain("regístrate si aún no tienes una cuenta");
    expect(message).not.toContain("no se encuentra una cuenta");
  });

  it("preserves other backend authentication errors", () => {
    expect(
      getLoginErrorMessage(createLoginError("Cuenta bloqueada temporalmente.")),
    ).toBe("Cuenta bloqueada temporalmente.");
  });
});
