import { describe, expect, it } from "vitest";
import { loadConfig } from "./config.js";

describe("loadConfig", () => {
  it("aceita uma chave secreta de teste", () => {
    const config = loadConfig({ STRIPE_SECRET_KEY: "sk_test_abc" });
    expect(config.stripeSecretKey).toBe("sk_test_abc");
  });

  it("usa a porta 3000 quando nenhuma é informada", () => {
    const config = loadConfig({ STRIPE_SECRET_KEY: "sk_test_abc" });
    expect(config.port).toBe(3000);
  });

  it("usa a porta informada", () => {
    const config = loadConfig({ STRIPE_SECRET_KEY: "sk_test_abc", PORT: "4100" });
    expect(config.port).toBe(4100);
  });

  it("recusa quando a chave não foi informada", () => {
    expect(() => loadConfig({})).toThrow("STRIPE_SECRET_KEY");
  });

  it("recusa uma chave de produção", () => {
    expect(() => loadConfig({ STRIPE_SECRET_KEY: "sk_live_abc" })).toThrow("sk_test_");
  });
});
