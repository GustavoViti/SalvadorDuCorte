// js/app/availability.js
export function timeToMin(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function minToTime(min) {
  const h = String(Math.floor(min / 60)).padStart(2, "0");
  const m = String(min % 60).padStart(2, "0");
  return `${h}:${m}`;
}

export function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd; // [start, end)
}

export function buildSlots(open, close, slotMin) {
  const start = timeToMin(open);
  const end = timeToMin(close);
  const slots = [];
  for (let t = start; t + slotMin <= end; t += slotMin) {
    slots.push({ startMin: t, endMin: t + slotMin });
  }
  return slots;
}

export function computeAvailableTimes({
  open, close,
  breakStart, breakEnd,
  slotMin,
  serviceDurationMin,
  takenIntervals,   // [{ startTime, endTime }]
  blockedIntervals, // [{ startTime, endTime }]
}) {
  const slots = buildSlots(open, close, slotMin);
  const needSlots = Math.ceil(serviceDurationMin / slotMin);

  const busy = [...takenIntervals, ...blockedIntervals].map(i => ({
    start: timeToMin(i.startTime),
    end: timeToMin(i.endTime),
  }));

  const breakItv = (breakStart && breakEnd)
    ? { start: timeToMin(breakStart), end: timeToMin(breakEnd) }
    : null;

  const available = [];
  for (let i = 0; i <= slots.length - needSlots; i++) {
    const start = slots[i].startMin;
    const end = slots[i + needSlots - 1].endMin;

    if (breakItv && overlaps(start, end, breakItv.start, breakItv.end)) continue;

    let conflict = false;
    for (const itv of busy) {
      if (overlaps(start, end, itv.start, itv.end)) { conflict = true; break; }
    }
    if (conflict) continue;

    available.push(minToTime(start));
  }

  return available;
}

// Helpers úteis
export function addMinutesToTime(hhmm, addMin) {
  return minToTime(timeToMin(hhmm) + addMin);
}

export function getWeekdayKey(dateStr) {
  // dateStr = YYYY-MM-DD
  const d = new Date(dateStr + "T12:00:00"); // evita bug de timezone
  const map = ["sun","mon","tue","wed","thu","fri","sat"];
  return map[d.getDay()];
}