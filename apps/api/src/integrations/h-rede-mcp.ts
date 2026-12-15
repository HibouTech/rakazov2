// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.
import type { HRedeMcpMessage } from "@rakazo/core";
import { hRedeMcpRpc } from "@rakazo/core";
import type { Hono } from "hono";

/** Simulated MCP. No credentials. Loopback connects only when private endpoints are allowed. */
export function mountHRedeMcp(app: Hono): void {
  app.post("/api/h-rede/mcp/:source", async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    const messages = Array.isArray(body) ? body : [body];
    const replies = messages.flatMap((message) => {
      if (!message || typeof message !== "object") return [];
      const reply = hRedeMcpRpc(c.req.param("source"), message as HRedeMcpMessage);
      return reply === null ? [] : [reply];
    });
    if (!Array.isArray(body) && replies.length === 0) return c.body(null, 202);
    const payload = Array.isArray(body) ? replies : replies[0];
    const encoded = JSON.stringify(payload);
    if ((c.req.header("accept") ?? "").includes("text/event-stream")) {
      return c.text(`event: message\ndata: ${encoded}\n\n`, 200, {
        "content-type": "text/event-stream",
        "cache-control": "no-store",
        "mcp-session-id": "h-rede-exemplo",
      });
    }
    return c.json(payload, 200, { "mcp-session-id": "h-rede-exemplo" });
  });
}
