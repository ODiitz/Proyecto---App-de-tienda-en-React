// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getDatabase } from "firebase/database";
import { initializeAuth, getAuth, getReactNativePersistence } from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

// Config de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDPYGwDi1cGi8tEEAsVJ2bo-emrqR_4wQ0",
  authDomain: "gu-shop.firebaseapp.com",
  databaseURL: "https://gu-shop-default-rtdb.firebaseio.com",
  projectId: "gu-shop",
  storageBucket: "gu-shop.firebasestorage.app",
  messagingSenderId: "571499219592",
  appId: "1:571499219592:web:269a1f2f1c6214ce992d3d"
};

// Inicializa Firebase si no existe
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

// Inicializa Auth solo si no está inicializado
export const auth = getAuth(app) || initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

// Inicializa Realtime Database
export const database = getDatabase(app);
