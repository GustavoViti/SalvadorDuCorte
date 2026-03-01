// js/app/firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBNNQckWDIKiU04gvm4Il7AScoULQVol5U",
  authDomain: "salvador-641b9.firebaseapp.com",
  projectId: "salvador-641b9",
  storageBucket: "salvador-641b9.firebasestorage.app",
  messagingSenderId: "951110738441",
  appId: "1:951110738441:web:ec8ec9b7538f4b5340ced8",
  measurementId: "G-NMZTK9XDWB"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// ID fixo da barbearia (você pode manter assim)
export const BARBERSHOP_ID = "salvador-du-corte";