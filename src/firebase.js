// 1. 필요한 함수들 불러오기 (getFirestore 추가됨)
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 2. 설정 값 (그대로 유지)
const firebaseConfig = {
  apiKey: "AIzaSyCPpFUmXmxZStZJzfRBWguECJCAb6CuQfE",
  authDomain: "triplinkdb.firebaseapp.com",
  projectId: "triplinkdb",
  storageBucket: "triplinkdb.firebasestorage.app",
  messagingSenderId: "801062288192",
  appId: "1:801062288192:web:a80e0e133de7cc38ef18a5"
};

// 3. 앱 초기화
const app = initializeApp(firebaseConfig);

// 4. [중요] 데이터베이스 초기화 및 내보내기
// App.jsx에서 'db'라는 이름으로 가져다 씁니다.
export const db = getFirestore(app);