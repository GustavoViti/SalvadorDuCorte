// js/app/db.js
import { db, BARBERSHOP_ID } from "./firebase.js";
import {
  collection, doc, getDoc, getDocs, query, where, addDoc, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const shopRef = () => doc(db, "barbershops", BARBERSHOP_ID);
const servicesCol = () => collection(db, "barbershops", BARBERSHOP_ID, "services");
const appointmentsCol = () => collection(db, "barbershops", BARBERSHOP_ID, "appointments");
const blocksCol = () => collection(db, "barbershops", BARBERSHOP_ID, "blocks");

export async function getShop() {
  const snap = await getDoc(shopRef());
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getSettings() {
  const ref = doc(db, "barbershops", BARBERSHOP_ID, "settings", "main");
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function listActiveServices() {
  const q = query(servicesCol(), where("active", "==", true), orderBy("name"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getService(serviceId) {
  const ref = doc(db, "barbershops", BARBERSHOP_ID, "services", serviceId);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function listAppointmentsByDate(dateStr) {
  const q = query(
    appointmentsCol(),
    where("date", "==", dateStr),
    where("status", "==", "confirmado")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function listBlocksByDate(dateStr) {
  const q = query(blocksCol(), where("date", "==", dateStr));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function createAppointment(payload) {
  const ref = await addDoc(appointmentsCol(), {
    ...payload,
    status: "confirmado",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}