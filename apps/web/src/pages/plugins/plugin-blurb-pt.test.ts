import { expect, it } from "vitest";
import { pluginBlurbPt } from "./plugin-blurb-pt";

it("uses the mapped line for a known plugin and the first sentence otherwise", () => {
  expect(
    pluginBlurbPt({
      id: "reg:stripe",
      name: "stripe",
      description: "Stripe development plugin for Grok Build: best practices, API.",
    }),
  ).toBe("Pagamentos, clientes e assinaturas.");
  expect(
    pluginBlurbPt({
      id: "reg:other",
      name: "other",
      description:
        "Reads the board. Official plugin for Grok Build with extra setup. Second sentence stays out.",
    }),
  ).toBe("Reads the board.");
});
