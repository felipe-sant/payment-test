import { loadConfig } from "./config.js";
import { PRODUCT } from "./pages.js";
import { createServer } from "./server.js";
import { createCheckoutSession } from "./stripe-checkout.js";

const config = loadConfig(process.env);
const baseUrl = `http://localhost:${config.port}`;

const server = createServer({
  createPaymentPage: () =>
    createCheckoutSession(
      { secretKey: config.stripeSecretKey, fetchStripe: fetch },
      {
        productName: PRODUCT.name,
        amountInCents: PRODUCT.amountInCents,
        currency: PRODUCT.currency,
        successUrl: `${baseUrl}/sucesso`,
        cancelUrl: `${baseUrl}/cancelado`,
      },
    ),
});

server.listen(config.port, () => {
  console.log(`Loja de teste em ${baseUrl}`);
});
