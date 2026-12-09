const CHECKOUT_SESSIONS_URL = "https://api.stripe.com/v1/checkout/sessions";

export type Order = {
  productName: string;
  amountInCents: number;
  currency: string;
  successUrl: string;
  cancelUrl: string;
};

export type StripeClient = {
  secretKey: string;
  fetchStripe: typeof fetch;
};

function buildCheckoutForm(order: Order): URLSearchParams {
  return new URLSearchParams({
    mode: "payment",
    "line_items[0][price_data][currency]": order.currency,
    "line_items[0][price_data][unit_amount]": String(order.amountInCents),
    "line_items[0][price_data][product_data][name]": order.productName,
    "line_items[0][quantity]": "1",
    success_url: order.successUrl,
    cancel_url: order.cancelUrl,
  });
}

export async function createCheckoutSession(client: StripeClient, order: Order): Promise<string> {
  const response = await client.fetchStripe(CHECKOUT_SESSIONS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${client.secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: buildCheckoutForm(order).toString(),
  });
  const body = (await response.json()) as { url?: string; error?: { message?: string } };
  if (!response.ok || !body.url) {
    throw new Error(body.error?.message ?? "A Stripe não devolveu a página de pagamento");
  }
  return body.url;
}
