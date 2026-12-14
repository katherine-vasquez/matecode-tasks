import { describe, it, expect, vi, afterEach } from "vitest";
import { sendSummaryEmail } from "./emailService";
import type { Task } from "../types/task";

const tasks: Task[] = [
  { id: "1", userId: "u", title: "Una", description: "", completed: false, createdAt: 1 },
];

afterEach(() => vi.unstubAllGlobals());

describe("sendSummaryEmail", () => {
  it("hace POST a /api/send-summary con email y tareas", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    await sendSummaryEmail("a@b.com", tasks);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/send-summary",
      expect.objectContaining({ method: "POST" }),
    );
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toEqual({ toEmail: "a@b.com", tasks });
  });

  it("lanza un error si la función responde con error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    await expect(sendSummaryEmail("a@b.com", tasks)).rejects.toThrow(/500/);
  });

  it("propaga el error si falla la red", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network")));
    await expect(sendSummaryEmail("a@b.com", tasks)).rejects.toThrow("network");
  });
});
