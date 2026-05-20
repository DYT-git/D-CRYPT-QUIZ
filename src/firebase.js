// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// TODO: Replace with your Firebase configuration
// 1. Go to Firebase Console (https://console.firebase.google.com/)
// 2. Create a new project or open an existing one
// 3. Go to Project Settings -> General -> Your apps -> Web app
// 4. Copy the config object below
const firebaseConfig = {
  apiKey: "AIzaSyBgp4I7rCpINUyaty507daUH1ROfl4ZgqM",
  authDomain: "d-crypt-quiz.firebaseapp.com",
  databaseURL: "https://d-crypt-quiz-default-rtdb.firebaseio.com",
  projectId: "d-crypt-quiz",
  storageBucket: "d-crypt-quiz.firebasestorage.app",
  messagingSenderId: "134512122201",
  appId: "1:134512122201:web:ec26eca433d7b5866f1448",
  measurementId: "G-N5932KLQPF"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
