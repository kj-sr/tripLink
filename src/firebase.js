// src/firebase.js

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; 
import { getStorage } from "firebase/storage"; // ★ 1. 스토리지 모듈 가져오기

const firebaseConfig = {
  apiKey: "AIzaSyCPpFUmXmxZStZJzfRBWguECJCAb6CuQfE", 
  authDomain: "triplinkdb.firebaseapp.com",
  projectId: "triplinkdb",
  storageBucket: "triplinkdb.firebasestorage.app",
  messagingSenderId: "801062288192",
  appId: "1:801062288192:web:a80e0e133de7cc38ef18a5"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app); 
export const storage = getStorage(app); // ★ 2. 스토리지 만들어서 내보내기 (이게 없어서 에러남)
export default app;