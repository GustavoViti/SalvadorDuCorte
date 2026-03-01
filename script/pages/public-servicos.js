import { listActiveServices } from "../app/db.js";

const el = document.getElementById("services");
el.innerHTML = "Carregando...";

try {
  const services = await listActiveServices();

  if (!services.length) {
    el.innerHTML = "<p>Nenhum serviço disponível no momento.</p>";
  } else {
    el.innerHTML = services.map(s => `
      <div style="border:1px solid #ddd;padding:12px;margin:10px 0;border-radius:8px;">
        <strong>${s.name}</strong><br/>
        <small>Duração: ${s.durationMin} min • R$ ${Number(s.price).toFixed(2)}</small><br/>
        <a href="agendar.html?service=${encodeURIComponent(s.id)}">Agendar</a>
      </div>
    `).join("");
  }
} catch (e) {
  console.error(e);
  el.innerHTML = "<p>Erro ao carregar serviços.</p>";
}