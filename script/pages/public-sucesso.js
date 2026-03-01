import { getShop } from "../app/db.js";
import { db, BARBERSHOP_ID } from "../app/firebase.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const params = new URLSearchParams(location.search);
const id = params.get("id");

const info = document.getElementById("info");
const wa = document.getElementById("wa");

if (!id) {
  info.innerHTML = "<p>ID inválido.</p>";
} else {
  const shop = await getShop();
  const apRef = doc(db, "barbershops", BARBERSHOP_ID, "appointments", id);
  const apSnap = await getDoc(apRef);

  if (!apSnap.exists()) {
    info.innerHTML = "<p>Agendamento não encontrado.</p>";
  } else {
    const ap = apSnap.data();
    info.innerHTML = `
      <p><strong>${ap.serviceSnapshot?.name || "Serviço"}</strong></p>
      <p>${ap.date} às ${ap.startTime}</p>
      <p>Cliente: ${ap.clientName}</p>
    `;

    const phone = shop?.whatsappNumber || "";
    const msg = `Olá! Acabei de agendar ${ap.serviceSnapshot?.name || "um horário"} para ${ap.date} às ${ap.startTime}. Meu nome é ${ap.clientName}.`;
    wa.href = `https://wa.me/${encodeURIComponent(phone)}?text=${encodeURIComponent(msg)}`;
  }
}