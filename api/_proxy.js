export async function proxyToN8n(req, res, endpoint) {
  const baseUrl = (process.env.N8N_API_BASE_URL || "").replace(/\/$/, "");

  if (!baseUrl) {
    return res.status(500).json({
      ok: false,
      message: "N8N_API_BASE_URL não foi configurada na Vercel."
    });
  }

  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(req.query || {})) {
    if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
    else if (value !== undefined) query.append(key, value);
  }

  const queryString = query.toString();
  const targetUrl = `${baseUrl}${endpoint}${queryString ? `?${queryString}` : ""}`;

  const headers = {
    Accept: "application/json",
    "ngrok-skip-browser-warning": "true"
  };

  let body;
  if (req.method !== "GET" && req.method !== "HEAD") {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(req.body || {});
  }

  try {
    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body
    });

    const text = await response.text();
    const contentType = response.headers.get("content-type") || "application/json";
    res.status(response.status);
    res.setHeader("Content-Type", contentType);
    return res.send(text);
  } catch (error) {
    return res.status(502).json({
      ok: false,
      message: "Não foi possível acessar o n8n.",
      detail: error instanceof Error ? error.message : String(error)
    });
  }
}
