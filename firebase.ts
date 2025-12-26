
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDNa4F6I_DDiKOzYR4nveGS7IbAR2CM1Eo",
  authDomain: "kampus-bakim-sistemi.firebaseapp.com",
  projectId: "kampus-bakim-sistemi",
  storageBucket: "kampus-bakim-sistemi.firebasestorage.app",
  messagingSenderId: "119352240636",
  appId: "1:119352240636:web:07a198cc88d135d92eaa79",
  measurementId: "G-0MQ3JELZFB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
