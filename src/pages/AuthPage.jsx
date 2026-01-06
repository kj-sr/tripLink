import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, onSnapshot, query } from "firebase/firestore";

const AuthPage = ({ onLogin }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [users, setUsers] = useState([]);

  // 유저 목록 실시간 동기화
  useEffect(() => {
    const q = query(collection(db, "users"));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map(d => d.data()));
    });
    return () => unsub();
  }, []);

  const handleSubmit = async () => {
    if (!username || !password) return alert("정보를 입력하세요.");

    if (isLoginMode) {
      // 로그인 로직
      const user = users.find(u => u.username === username && u.password === password);
      if (user) {
        alert(`${user.username}님 환영합니다!`);
        onLogin(user);
      } else {
        alert("아이디 또는 비밀번호가 틀렸습니다.");
      }
    } else {
      // 회원가입 로직
      if (users.find(u => u.username === username)) return alert("이미 존재하는 아이디입니다.");
      try {
        await addDoc(collection(db, "users"), {
          username,
          password,
          role: 'traveler', // 기본값 여행자
          joinedAt: Date.now()
        });
        alert("가입 성공! 로그인해주세요.");
        setIsLoginMode(true);
      } catch (e) {
        console.error(e);
        alert("오류 발생");
      }
    }
  };

  return (
    <div className="app-container" style={{justifyContent: 'center', padding: '20px'}}>
      <h1 className="brand-logo" style={{fontSize: '2rem', textAlign: 'center', marginBottom: '40px'}}>TripLink</h1>
      
      <div className="input-group">
        <label>아이디</label>
        <input 
          className="date-input" 
          value={username} 
          onChange={e => setUsername(e.target.value)} 
          placeholder="아이디를 입력하세요"
        />
      </div>
      <div className="input-group">
        <label>비밀번호</label>
        <input 
          type="password"
          className="date-input" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
          placeholder="비밀번호를 입력하세요"
        />
      </div>

      <button className="submit-btn" onClick={handleSubmit}>
        {isLoginMode ? '로그인' : '회원가입'}
      </button>

      <p 
        style={{textAlign: 'center', marginTop: '20px', color: '#6b7280', cursor: 'pointer'}}
        onClick={() => setIsLoginMode(!isLoginMode)}
      >
        {isLoginMode ? "계정이 없으신가요? 회원가입" : "이미 계정이 있으신가요? 로그인"}
      </p>
    </div>
  );
};

export default AuthPage;