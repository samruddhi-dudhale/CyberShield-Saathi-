import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBsx6sPCiwzg2kkkdOmi_x03-sKJ_ifJOU",
  authDomain: "cybershield-saathi.firebaseapp.com",
  projectId: "cybershield-saathi",
  storageBucket: "cybershield-saathi.firebasestorage.app",
  messagingSenderId: "789503497671",
  appId: "1:789503497671:web:54e862f063f99e002635e2",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);