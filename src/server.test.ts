import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { createServer } from "./server.js";

const checkoutUrl = "https://checkout.stripe.com/c/pay/cs_test_1";

let runningServer: ReturnType<typeof createServer> | undefined;

async function startServer(createPaymentPage: () => Promise<string>) {
  runningServer = createServer({ createPaymentPage });
  await new Promise<void>((resolve) => runningServer!.listen(0, resolve));
  const { port } = runningServer.address() as AddressInfo;
  return `http://127.0.0.1:${port}`;
}

afterEach(async () => {
  await new Promise((resolve) => runningServer?.close(resolve));
  runningServer = undefined;
});

describe("servidor de pagamento", () => {
  it("mostra a loja com o botão de pagar", async () => {
    const baseUrl = await startServer(async () => checkoutUrl);
    const response = await fetch(baseUrl);
    const page = await response.text();
    expect(response.status).toBe(200);
    expect(page).toContain("Pagar");
  });

  it("leva para a página de pagamento ao clicar em pagar", async () => {
    const baseUrl = await startServer(async () => checkoutUrl);
    const response = await fetch(`${baseUrl}/pagar`, { method: "POST", redirect: "manual" });
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(checkoutUrl);
  });

  it("avisa de forma simples quando a Stripe recusa criar o pagamento", async () => {
    const baseUrl = await startServer(async () => {
      throw new Error("Invalid API Key provided");
    });
    const response = await fetch(`${baseUrl}/pagar`, { method: "POST" });
    const page = await response.text();
    expect(response.status).toBe(502);
    expect(page).toContain("Não foi possível iniciar o pagamento");
    expect(page).not.toContain("Invalid API Key");
  });

  it("mostra a confirmação depois de pagar", async () => {
    const baseUrl = await startServer(async () => checkoutUrl);
    const page = await (await fetch(`${baseUrl}/sucesso`)).text();
    expect(page).toContain("Pagamento aprovado");
  });

  it("mostra o aviso quando o pagamento é cancelado", async () => {
    const baseUrl = await startServer(async () => checkoutUrl);
    const page = await (await fetch(`${baseUrl}/cancelado`)).text();
    expect(page).toContain("Pagamento cancelado");
  });

  it("responde 404 para endereço desconhecido", async () => {
    const baseUrl = await startServer(async () => checkoutUrl);
    const response = await fetch(`${baseUrl}/nada`);
    expect(response.status).toBe(404);
  });
});
