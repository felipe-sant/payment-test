const DEFAULT_PORT = 3000;
const TEST_KEY_PREFIX = "sk_test_";

export type Config = {
  stripeSecretKey: string;
  port: number;
};

export function loadConfig(environment: Record<string, string | undefined>): Config {
  const stripeSecretKey = environment.STRIPE_SECRET_KEY;
  if (!stripeSecretKey) {
    throw new Error("Defina STRIPE_SECRET_KEY no arquivo .env");
  }
  if (!stripeSecretKey.startsWith(TEST_KEY_PREFIX)) {
    throw new Error(`STRIPE_SECRET_KEY precisa ser uma chave de teste (${TEST_KEY_PREFIX}...)`);
  }
  return {
    stripeSecretKey,
    port: Number(environment.PORT ?? DEFAULT_PORT),
  };
}
