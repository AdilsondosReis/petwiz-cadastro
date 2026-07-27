import { proxyToN8n } from "../_proxy.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, message: "Método não permitido." });
  }
  return proxyToN8n(req, res, "/registration/context");
}
