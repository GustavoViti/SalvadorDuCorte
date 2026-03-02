import { db, BARBERSHOP_ID } from "./app/firebase.js";
import {
  doc, setDoc, collection, addDoc, getDocs, query, where
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const logEl = document.getElementById("log");
const btn = document.getElementById("run");

function log(msg) {
  logEl.textContent += msg + "\n";
}

async function ensureService(name, durationMin, price) {
  const col = collection(db, "barbershops", BARBERSHOP_ID, "services");
  const q = query(col, where("name", "==", name));
  const snap = await getDocs(q);

  if (!snap.empty) {
    log(`✅ Serviço já existe: ${name}`);
    return;
  }

  await addDoc(col, {
    name,
    durationMin,
    price,
    active: true
  });

  log(`➕ Serviço criado: ${name}`);
}

btn.addEventListener("click", async () => {
  btn.disabled = true;
  logEl.textContent = "";

  try {
    log("Iniciando seed...");

    // 1) Barbearia
    await setDoc(doc(db, "barbershops", BARBERSHOP_ID), {
      name: "Salvador Du Corte",
      city: "Vargem Grande do Sul",
      // TROQUE PELO WHATSAPP REAL:
      whatsappNumber: "5519999999999",
      instagramUrl: "" // opcional, preenche depois
    }, { merge: true });

    log("✅ barbershops/salvador-du-corte criado/atualizado");

    // 2) Settings
    await setDoc(doc(db, "barbershops", BARBERSHOP_ID, "settings", "main"), {
      slotMin: 15,
      break: { start: "12:00", end: "13:00" },
      weeklyHours: {
        mon: { enabled: true, open: "09:00", close: "19:00" },
        tue: { enabled: true, open: "09:00", close: "19:00" },
        wed: { enabled: true, open: "09:00", close: "19:00" },
        thu: { enabled: true, open: "09:00", close: "19:00" },
        fri: { enabled: true, open: "09:00", close: "19:00" },
        sat: { enabled: true, open: "09:00", close: "14:00" },
        sun: { enabled: false, open: "09:00", close: "14:00" }
      }
    }, { merge: true });

    log("✅ settings/main criado/atualizado");

    // 3) Services
    await ensureService("Corte", 30, 40);
    await ensureService("Barba", 30, 30);
    await ensureService("Sobrancelha", 15, 15);
    await ensureService("Combo", 60, 60);

    log("🎉 Seed finalizado com sucesso!");
  } catch (e) {
    console.error(e);
    log("❌ Erro no seed: " + (e?.message || e));
  } finally {
    btn.disabled = false;
  }
});