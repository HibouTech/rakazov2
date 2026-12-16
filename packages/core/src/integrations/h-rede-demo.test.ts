import { describe, expect, it } from "vitest";
import {
  H_REDE_SAMPLE_DATE,
  hRedeDemoReply,
  hRedeMcpRpc,
  hRedeMockPresets,
} from "./h-rede-demo.js";

describe("H Rede simulated answers", () => {
  it("answers a Núcleo question with source, date and the exemplo label", () => {
    const reply = hRedeDemoReply("Qual o faturamento de exemplo no Núcleo?");
    expect(reply).toContain("exemplo");
    expect(reply).toContain("Núcleo de dados");
    expect(reply).toContain(H_REDE_SAMPLE_DATE);
    expect(reply).toContain("R$ 1.284.600");
  });

  it("routes the other simulated connections", () => {
    expect(hRedeDemoReply("O que há na caixa de entrada do Microsoft 365?")).toContain(
      "Microsoft 365 (exemplo)",
    );
    expect(hRedeDemoReply("Qual a agenda de exemplo no Google?")).toContain(
      "Google Workspace (exemplo)",
    );
    expect(hRedeDemoReply("Tem mensagem de exemplo no Slack?")).toContain("Slack (exemplo)");
    expect(hRedeDemoReply("Quais chamados de exemplo estão no Jira?")).toContain("HREDE-12");
  });

  it("leaves ordinary chat alone", () => {
    expect(hRedeDemoReply("hello there")).toBeUndefined();
    expect(hRedeDemoReply("a".repeat(4001))).toBeUndefined();
  });

  it("lists the example mocks on the deployment origin, without a secret", () => {
    const presets = hRedeMockPresets("http://127.0.0.1:5173");
    expect(presets.map((preset) => preset.id)).toEqual([
      "h-rede-nucleo",
      "h-rede-orbit",
      "h-rede-hiboupay",
      "h-rede-celcoin",
      "h-rede-uy3",
      "h-rede-microsoft-365",
      "h-rede-google",
      "h-rede-slack",
      "h-rede-jira",
    ]);
    expect(
      presets.every(
        (preset) =>
          preset.noAuth &&
          preset.featured &&
          preset.url?.startsWith("http://127.0.0.1:5173/api/h-rede/mcp/"),
      ),
    ).toBe(Boolean(1));
  });

  it("answers tools/call with the same exemplo text", () => {
    const listed = hRedeMcpRpc("h-rede-jira", { jsonrpc: "2.0", id: 1, method: "tools/list" });
    expect(listed).toMatchObject({
      result: { tools: [{ name: "consultar_jira" }] },
    });
    const called = hRedeMcpRpc("h-rede-jira", {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "consultar_jira" },
    });
    expect(JSON.stringify(called)).toContain("exemplo");
    expect(JSON.stringify(called)).toContain("Jira (exemplo)");
  });
});
