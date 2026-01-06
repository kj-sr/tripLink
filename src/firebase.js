import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // 인증 기능 가져오기

const firebaseConfig = {
  apiKey: "AIzaSyCPpFUmXmxZStZJzfRBWguECJCAb6CuQfE",
  authDomain: "triplinkdb.firebaseapp.com",
  projectId: "triplinkdb",
  storageBucket: "triplinkdb.firebasestorage.app",
  messagingSenderId: "801062288192",
  appId: "1:801062288192:web:a80e0e133de7cc38ef18a5"
};

// 앱 초기화
const app = initializeApp(firebaseConfig);

// 내보내기 (이 부분이 중요합니다!)
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;