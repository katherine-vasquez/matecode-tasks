import { describe, it, expect, vi, beforeEach } from "vitest";
import type { VercelRequest, VercelResponse } from "@vercel/node";

const send = vi.hoisted(() => vi.fn());
const commandInputs = vi.hoisted(() => [] as unknown[]);

vi.mock("@aws-sdk/client-ses", () => ({
  SESClient: class {
    send = send;
  },
  SendEmailCommand: class {
    constructor(input: unknown) {
      commandInputs.push(input);
    }
  },
}));

import handler from "./send-summary";

function makeRes() {
  const res = {
    statusCode: 0,
    body: undefined as unknown,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(data: unknown) {
      res.body = data;
      return res;
    },
  };
  return res;
}

const call = (method: string, body?: unknown) => {
  const res = makeRes();
  return handler(
    { method, body } as unknown as VercelRequest,
    res as unknown as VercelResponse,
  ).then(() => res);
};

const validBody = {
  toEmail: "user@test.com",
  tasks: [{ title: "Una", completed: true }, { title: "Dos", completed: false }],
};

beforeEach(() => {
  send.mockReset();
  commandInputs.length = 0;
});

describe("api/send-summary", () => {
  it("rechaza métodos distintos de POST con 405", async () => {
    const res = await call("GET");
    expect(res.statusCode).toBe(405);
  });

  it("devuelve 400 si el email es inválido", async () => {
    const res = await call("POST", { ...validBody, toEmail: "no-es-un-email" });
    expect(res.statusCode).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("devuelve 400 si las tareas no son un arreglo", async () => {
    const res = await call("POST", { toEmail: "user@test.com", tasks: "x" });
    expect(res.statusCode).toBe(400);
  });

  it("devuelve 400 si una tarea no tiene la forma esperada", async () => {
    const res = await call("POST", { toEmail: "user@test.com", tasks: [{ foo: 1 }] });
    expect(res.statusCode).toBe(400);
  });

  it("devuelve 400 si no hay body", async () => {
    const res = await call("POST", undefined);
    expect(res.statusCode).toBe(400);
  });

  it("envía el email y responde 200 con un payload válido", async () => {
    send.mockResolvedValue({});
    const res = await call("POST", validBody);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ success: true });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("escapa el HTML de los títulos para evitar inyección", async () => {
    send.mockResolvedValue({});
    await call("POST", {
      toEmail: "user@test.com",
      tasks: [{ title: "<script>alert(1)</script>", completed: false }],
    });
    const html = JSON.stringify(commandInputs[0]);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("responde 500 si AWS SES falla", async () => {
    send.mockRejectedValue(new Error("SES down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await call("POST", validBody);
    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ error: "No se pudo enviar el email" });
  });
});
