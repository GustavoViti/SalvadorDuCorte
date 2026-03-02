import { getService, getSettings, listAppointmentsByDate, listBlocksByDate, createAppointment } from "../app/db.js";
import { computeAvailableTimes, addMinutesToTime, getWeekdayKey } from "../app/availability.js";

const $ = (id) => document.getElementById(id);

const params = new URLSearchParams(location.search);
const serviceId = params.get("service");

const serviceInfo = $("serviceInfo");
const dateInput = $("date");
const timesEl = $("times");
const confirmBtn = $("confirmBtn");
const statusEl = $("status");

const clientNameEl = $("clientName");
const clientPhoneEl = $("clientPhone");

let service = null;
let settings = null;
let selectedTime = null;

function setStatus(msg) {
  statusEl.textContent = msg || "";
}

function renderTimes(times) {
  selectedTime = null;
  confirmBtn.disabled = true;

  if (!times.length) {
    timesEl.innerHTML = "<p>Sem horários disponíveis nesse dia.</p>";
    return;
  }

  timesEl.innerHTML = `
    <h3>Horários disponíveis</h3>
    <div id="chips" style="display:flex;flex-wrap:wrap;gap:10px;"></div>
  `;

  const chips = document.getElementById("chips");
  times.forEach(t => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = t;
    btn.style.padding = "10px 12px";
    btn.style.borderRadius = "10px";
    btn.style.border = "1px solid #ccc";
    btn.style.cursor = "pointer";

    btn.addEventListener("click", () => {
      // reset
      [...chips.children].forEach(b => (b.style.background = "", b.style.color = ""));
      btn.style.background = "#111";
      btn.style.color = "#fff";
      selectedTime = t;

      // só habilita quando tiver dados mínimos
      confirmBtn.disabled = !(clientNameEl.value.trim() && clientPhoneEl.value.trim());
    });

    chips.appendChild(btn);
  });
}

function validateInputs() {
  // Habilita o botão apenas se selecionou horário e preencheu nome/telefone
  confirmBtn.disabled = !(selectedTime && clientNameEl.value.trim() && clientPhoneEl.value.trim());
}

clientNameEl.addEventListener("input", validateInputs);
clientPhoneEl.addEventListener("input", validateInputs);

async function load() {
  if (!serviceId) {
    serviceInfo.innerHTML = "<p>Serviço inválido.</p>";
    return;
  }

  serviceInfo.textContent = "Carregando serviço...";
  service = await getService(serviceId);
  settings = await getSettings();

  if (!service) {
    serviceInfo.innerHTML = "<p>Serviço não encontrado.</p>";
    return;
  }
  if (!settings) {
    serviceInfo.innerHTML = "<p>Configuração de agenda não encontrada (settings/main).</p>";
    return;
  }

  serviceInfo.innerHTML = `
    <h2>${service.name}</h2>
    <p>Duração: ${service.durationMin} min • R$ ${Number(service.price).toFixed(2)}</p>
  `;

  // data mínima: hoje
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  dateInput.min = `${yyyy}-${mm}-${dd}`;
}

async function refreshTimes() {
  setStatus("");
  timesEl.innerHTML = "";
  confirmBtn.disabled = true;

  const dateStr = dateInput.value;
  if (!dateStr) return;

  const weekdayKey = getWeekdayKey(dateStr);
  const dayCfg = settings.weeklyHours?.[weekdayKey];

  if (!dayCfg || !dayCfg.enabled) {
    renderTimes([]);
    return;
  }

  const [appointments, blocks] = await Promise.all([
    listAppointmentsByDate(dateStr),
    listBlocksByDate(dateStr),
  ]);

  const takenIntervals = appointments.map(a => ({ startTime: a.startTime, endTime: a.endTime }));
  const blockedIntervals = blocks.map(b => ({ startTime: b.startTime, endTime: b.endTime }));

  const available = computeAvailableTimes({
    open: dayCfg.open,
    close: dayCfg.close,
    breakStart: settings.break?.start || null,
    breakEnd: settings.break?.end || null,
    slotMin: settings.slotMin || 15,
    serviceDurationMin: service.durationMin,
    takenIntervals,
    blockedIntervals,
  });

  // opcional: remover horários passados se for hoje
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  if (dateStr === todayStr) {
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const safe = available.filter(t => {
      // não deixa agendar com menos de 10 min de antecedência
      const startMin = (Number(t.slice(0,2)) * 60) + Number(t.slice(3,5));
      return startMin >= nowMin + 10;
    });
    renderTimes(safe);
  } else {
    renderTimes(available);
  }
}

dateInput.addEventListener("change", refreshTimes);

confirmBtn.addEventListener("click", async () => {
  try {
    setStatus("Salvando agendamento...");
    confirmBtn.disabled = true;

    const dateStr = dateInput.value;
    if (!dateStr || !selectedTime) {
      setStatus("Selecione a data e o horário.");
      return;
    }

    const clientName = clientNameEl.value.trim();
    const clientPhone = clientPhoneEl.value.trim();

    const endTime = addMinutesToTime(selectedTime, service.durationMin);

    const payload = {
      serviceId: service.id,
      serviceSnapshot: {
        name: service.name,
        durationMin: service.durationMin,
        price: service.price,
      },
      clientName,
      clientPhone,
      date: dateStr,
      startTime: selectedTime,
      endTime,
    };

    const id = await createAppointment(payload);

    // redirect
    location.href = `sucesso.html?id=${encodeURIComponent(id)}`;
  } catch (e) {
    console.error(e);
    setStatus("Erro ao salvar. Tente novamente.");
    validateInputs();
  }
});

await load();