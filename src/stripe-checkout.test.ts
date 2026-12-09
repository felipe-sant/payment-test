import { describe, expect, it, vi } from "vitest";
import { createCheckoutSession } from "./stripe-checkout.js";

const order = {
  productName: "Camiseta",
  amountInCents: 4990,
  currency: "brl",
  successUrl: "http://localhost:3000/sucesso",
  cancelUrl: "http://localhost:3000/cancelado",
};

function respondWith(status: number, body: unknown) {
  return vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }),
  );
}

describe("createCheckoutSession", () => {
  it("devolve o endereço da página de pagamento", async () => {
    const fetchStripe = respondWith(200, { url: "https://checkout.stripe.com/c/pay/cs_test_1" });
    const url = await createCheckoutSession({ secretKey: "sk_test_abc", fetchStripe }, order);
    expect(url).toBe("https://checkout.stripe.com/c/pay/cs_test_1");
  });

  it("envia o pedido para a Stripe autenticado com a chave secreta", async () => {
    const fetchStripe = respondWith(200, { url: "https://checkout.stripe.com/c/pay/cs_test_1" });
    await createCheckoutSession({ secretKey: "sk_test_abc", fetchStripe }, order);

    const [address, request] = fetchStripe.mock.calls[0]!;
    const sentForm = new URLSearchParams(request.body as string);
    expect(address).toBe("https://api.stripe.com/v1/checkout/sessions");
    expect(request.method).toBe("POST");
    expect(request.headers.Authorization).toBe("Bearer sk_test_abc");
    expect(sentForm.get("mode")).toBe("payment");
    expect(sentForm.get("line_items[0][price_data][currency]")).toBe("brl");
    expect(sentForm.get("line_items[0][price_data][unit_amount]")).toBe("4990");
    expect(sentForm.get("line_items[0][price_data][product_data][name]")).toBe("Camiseta");
    expect(sentForm.get("line_items[0][quantity]")).toBe("1");
    expect(sentForm.get("success_url")).toBe(order.successUrl);
    expect(sentForm.get("cancel_url")).toBe(order.cancelUrl);
  });

  it("repassa a mensagem de erro da Stripe", async () => {
    const fetchStripe = respondWith(401, { error: { message: "Invalid API Key provided" } });
    await expect(
      createCheckoutSession({ secretKey: "sk_test_errada", fetchStripe }, order),
    ).rejects.toThrow("Invalid API Key provided");
  });
});
