import { createServer as createHttpServer, type ServerResponse } from "node:http";
import {
  canceledPage,
  notFoundPage,
  paymentFailedPage,
  storePage,
  successPage,
} from "./pages.js";

export type ServerDependencies = {
  createPaymentPage: () => Promise<string>;
};

function sendHtml(response: ServerResponse, status: number, html: string): void {
  response.writeHead(status, { "Content-Type": "text/html; charset=utf-8" });
  response.end(html);
}

function redirect(response: ServerResponse, location: string): void {
  response.writeHead(303, { Location: location });
  response.end();
}

async function startPayment(response: ServerResponse, dependencies: ServerDependencies): Promise<void> {
  try {
    redirect(response, await dependencies.createPaymentPage());
  } catch {
    sendHtml(response, 502, paymentFailedPage());
  }
}

export function createServer(dependencies: ServerDependencies) {
  return createHttpServer(async (request, response) => {
    const route = `${request.method} ${request.url}`;
    if (route === "GET /") return sendHtml(response, 200, storePage());
    if (route === "POST /pagar") return startPayment(response, dependencies);
    if (route === "GET /sucesso") return sendHtml(response, 200, successPage());
    if (route === "GET /cancelado") return sendHtml(response, 200, canceledPage());
    sendHtml(response, 404, notFoundPage());
  });
}
