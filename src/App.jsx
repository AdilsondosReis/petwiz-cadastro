import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "/api"
).replace(/\/$/, "");

function getToken() {
  return new URLSearchParams(window.location.search).get("token") || "";
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.headers || {})
    }
  });

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const text = await response.text();
    throw new Error(
      `O servidor respondeu com conteúdo inválido (${response.status}): ${text.slice(0, 140)}`
    );
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || `Erro HTTP ${response.status}.`);
  }

  return data;
}

export default function App() {
  const token = useMemo(getToken, []);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [context, setContext] = useState(null);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [form, setForm] = useState({
    tutorName: "",
    phone: "5511961990182",
    email: "",
    petName: "",
    petType: "CACHORRO"
  });

  useEffect(() => {
    let cancelled = false;

    async function loadContext() {
      try {
        setLoading(true);
        setError("");

        if (!token) {
          throw new Error("Token não informado no endereço.");
        }

        const data = await requestJson(
          `${API_BASE_URL}/registration/context?token=${encodeURIComponent(token)}`
        );

        if (!data.valid) {
          throw new Error("Link de cadastro inválido.");
        }

        if (!cancelled) {
          setContext(data);
          setForm((current) => ({
            ...current,
            tutorName: data.tutorName || current.tutorName,
            phone: data.phone || current.phone
          }));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Erro ao abrir o cadastro.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadContext();
    return () => { cancelled = true; };
  }, [token]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      const data = await requestJson(`${API_BASE_URL}/registration/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          tutorName: form.tutorName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          pets: [{ name: form.petName.trim(), type: form.petType }]
        })
      });

      if (!data.ok) {
        throw new Error(data.message || "Não foi possível confirmar o cadastro.");
      }

      setConfirmed(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar o formulário.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <main className="page"><section className="card"><h1>PetWIZ</h1><p>Carregando formulário...</p></section></main>;
  }

  if (confirmed) {
    return (
      <main className="page">
        <section className="card success">
          <div className="successIcon">✓</div>
          <h1>Cadastro confirmado</h1>
          <p>As informações foram recebidas para este teste.</p>
          <p>Você já pode voltar ao WhatsApp.</p>
        </section>
      </main>
    );
  }

  if (error && !context) {
    return (
      <main className="page">
        <section className="card errorCard">
          <h1>Não foi possível abrir</h1>
          <p>{error}</p>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="card">
        <header>
          <span className="eyebrow">Teste de mensageria</span>
          <h1>Cadastro rápido</h1>
          <p>Olá{context?.tutorName ? `, ${context.tutorName}` : ""}. Preencha os campos abaixo.</p>
        </header>

        <form onSubmit={handleSubmit}>
          <label>Nome do tutor
            <input name="tutorName" value={form.tutorName} onChange={updateField} required autoComplete="name" />
          </label>
          <label>WhatsApp
            <input name="phone" value={form.phone} onChange={updateField} inputMode="tel" required />
          </label>
          <label>E-mail
            <input name="email" value={form.email} onChange={updateField} type="email" placeholder="nome@exemplo.com" />
          </label>
          <div className="divider" />
          <label>Nome do pet
            <input name="petName" value={form.petName} onChange={updateField} required />
          </label>
          <label>Tipo do pet
            <select name="petType" value={form.petType} onChange={updateField}>
              <option value="CACHORRO">Cachorro</option>
              <option value="GATO">Gato</option>
            </select>
          </label>
          {error && <div className="errorMessage">{error}</div>}
          <button type="submit" disabled={submitting}>{submitting ? "Enviando..." : "Confirmar cadastro"}</button>
        </form>
        <footer>Nenhuma informação será gravada em banco neste teste.</footer>
      </section>
    </main>
  );
}