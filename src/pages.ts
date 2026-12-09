export const PRODUCT = {
  name: "Camiseta Teste",
  amountInCents: 4990,
  currency: "brl",
};

function formatPrice(amountInCents: number): string {
  return (amountInCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function layout(content: string): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Loja de teste</title>
<style>
body { font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 100vh; margin: 0; background: #f4f5f7; }
main { background: #fff; padding: 2rem 2.5rem; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,.08); text-align: center; max-width: 24rem; }
button, a.button { background: #635bff; color: #fff; border: 0; padding: .8rem 1.6rem; border-radius: 8px; font-size: 1rem; cursor: pointer; text-decoration: none; display: inline-block; }
small { color: #666; display: block; margin-top: 1rem; }
</style>
</head>
<body><main>${content}</main></body>
</html>`;
}

export function storePage(): string {
  return layout(`
<h1>${PRODUCT.name}</h1>
<p>${formatPrice(PRODUCT.amountInCents)}</p>
<form method="post" action="/pagar"><button type="submit">Pagar</button></form>
<small>Modo de teste. Use o cartão 4242 4242 4242 4242, qualquer data futura e qualquer CVC.</small>`);
}

export function successPage(): string {
  return layout(`<h1>Pagamento aprovado</h1><p>Obrigado pela compra de teste.</p><a class="button" href="/">Voltar à loja</a>`);
}

export function canceledPage(): string {
  return layout(`<h1>Pagamento cancelado</h1><p>Nada foi cobrado.</p><a class="button" href="/">Voltar à loja</a>`);
}

export function paymentFailedPage(): string {
  return layout(`<h1>Não foi possível iniciar o pagamento</h1><p>Tente novamente em instantes.</p><a class="button" href="/">Voltar à loja</a>`);
}

export function notFoundPage(): string {
  return layout(`<h1>Página não encontrada</h1><a class="button" href="/">Voltar à loja</a>`);
}
