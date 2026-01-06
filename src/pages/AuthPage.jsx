import React, { useState } from 'react';
import { auth, db } from '../firebase';
// ★ GoogleAuthProvider, signInWithPopup 추가됨
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

function AuthPage({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true); 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState(""); 

  // 1. 이메일/비밀번호 처리
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isLogin) {
        // 로그인
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) onLogin(docSnap.data());
        else onLogin({ uid: user.uid, email: user.email, nickname: '알수없음', role: 'member' });

      } else {
        // 회원가입
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const finalNickname = nickname || email.split('@')[0];

        const userInfo = {
          uid: user.uid,
          email: user.email,
          nickname: finalNickname,
          role: 'member',
          createdAt: new Date()
        };
        
        await setDoc(doc(db, "users", user.uid), userInfo);
        onLogin(userInfo);
        alert(`환영합니다, ${finalNickname}님!`);
      }
    } catch (error) {
      console.error(error);
      if(error.code === 'auth/email-already-in-use') alert("이미 사용 중인 이메일입니다.");
      else if(error.code === 'auth/invalid-email') alert("이메일 형식이 올바르지 않습니다.");
      else if(error.code === 'auth/weak-password') alert("비밀번호는 6자리 이상이어야 합니다.");
      else alert("오류 발생: " + error.message);
    }
  };

  // 2. ★ 구글 로그인 처리 함수 (새로 추가됨)
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Firestore에서 유저 정보 확인
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        // 이미 가입된 유저 -> 로그인
        onLogin(docSnap.data());
      } else {
        // 신규 유저 -> 자동 회원가입
        const userInfo = {
          uid: user.uid,
          email: user.email,
          nickname: user.displayName || "이름없음",
          role: 'member',
          createdAt: new Date()
        };
        await setDoc(doc(db, "users", user.uid), userInfo);
        onLogin(userInfo);
        alert(`구글 계정으로 환영합니다, ${userInfo.nickname}님!`);
      }
    } catch (error) {
      console.error(error);
      alert("구글 로그인 실패: " + error.message);
    }
  };

  return (
    <div style={{ padding: '40px 20px', maxWidth: '400px', margin: '0 auto', textAlign: 'center' }}>
      <h1 style={{ fontFamily: 'cursive', marginBottom: '30px' }}>TripLink</h1>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input 
          type="email" placeholder="이메일" value={email} onChange={(e)=>setEmail(e.target.value)} required 
          style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ddd' }}
        />
        
        {!isLogin && (
          <input 
            type="text" placeholder="닉네임" value={nickname} onChange={(e)=>setNickname(e.target.value)} required 
            style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ddd' }}
          />
        )}

        <input 
          type="password" placeholder="비밀번호" value={password} onChange={(e)=>setPassword(e.target.value)} required 
          style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ddd' }}
        />

        <button 
          type="submit" 
          style={{ 
            padding: '12px', background: '#0095f6', color: '#fff', 
            border:'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px'
          }}
        >
          {isLogin ? "로그인" : "가입하기"}
        </button>
      </form>

      {/* ------------------------------------------------ */}
      {/* ★ 구글 버튼 위치: 폼(form) 바로 아래에 넣었습니다 */}
      {/* ------------------------------------------------ */}
      <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0' }}>
        <div style={{ flex: 1, height: '1px', background: '#ddd' }}></div>
        <div style={{ padding: '0 10px', color: '#888', fontSize: '13px' }}>또는</div>
        <div style={{ flex: 1, height: '1px', background: '#ddd' }}></div>
      </div>

      <button 
        type="button"
        onClick={handleGoogleLogin} 
        style={{ 
          width: '100%', padding: '12px', background: '#fff', 
          border: '1px solid #ddd', borderRadius: '5px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
          fontWeight: 'bold', color: '#333'
        }}
      >
        {/* 구글 아이콘 (텍스트로 대체) */}
        <span style={{ color: '#4285F4', fontWeight: 'bold' }}>G</span> 
        Google로 계속하기
      </button>
      {/* ------------------------------------------------ */}

      <div style={{ marginTop: '30px', fontSize: '14px' }}>
        {isLogin ? "계정이 없으신가요? " : "계정이 있으신가요? "}
        <span 
          onClick={() => { setIsLogin(!isLogin); setNickname(""); }} 
          style={{ color: '#0095f6', cursor: 'pointer', fontWeight: 'bold' }}
        >
          {isLogin ? "가입하기" : "로그인"}
        </span>
      </div>
    </div>
  );
}

export default AuthPage;