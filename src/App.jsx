import React, { useState, useEffect } from 'react';
// import './App.css'; // main.jsx에서 import했다면 생략 가능, 아니면 유지

import { db, auth } from './firebase'; 
import { collection, query, onSnapshot, orderBy } from "firebase/firestore";
import { signOut } from "firebase/auth"; 

import MainLayout from './components/MainLayout';
import AuthPage from './pages/AuthPage';
import Home from './pages/Home';
import CreateTrip from './pages/CreateTrip';
import MyPage from './pages/MyPage';

function App() {
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('currentUser')) || null);
  const [currentTab, setCurrentTab] = useState('home');
  const [requests, setRequests] = useState([]);

  // 1. 실시간 데이터 불러오기
  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, "requests"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reqList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRequests(reqList);
    });
    return () => unsubscribe();
  }, []);

  // 2. 로그인 상태 유지
  useEffect(() => {
    if (currentUser) localStorage.setItem('currentUser', JSON.stringify(currentUser));
    else localStorage.removeItem('currentUser');
  }, [currentUser]);

  // 3. 로그아웃 처리
  const handleLogout = () => {
    if (window.confirm("로그아웃 하시겠습니까?")) {
      signOut(auth).then(() => {
        setCurrentUser(null);
        setCurrentTab('home');
      }).catch((error) => {
        console.error(error);
        setCurrentUser(null);
      });
    }
  };

  // 4. 로그인 안 되어 있으면 AuthPage
  if (!currentUser) {
    return <AuthPage onLogin={(user) => setCurrentUser(user)} />;
  }

  // 5. 탭 화면 렌더링
  const renderContent = () => {
    switch (currentTab) {
      case 'home':
        return (
          <>
            {/* 스타일 클래스로 분리됨 */}
            <div className="home-brand-banner">
              🌍 TripLink
            </div>
            <Home feeds={requests} />
          </>
        );
      
      case 'create':
        return <CreateTrip currentUser={currentUser} onCompleted={() => setCurrentTab('home')} />;
      
      case 'mypage':
        return <MyPage currentUser={currentUser} allFeeds={requests} />;
      
      default:
        return <Home feeds={requests} />;
    }
  };

  return (
    <>
      {/* 로그아웃 버튼 클래스 적용 */}
      <button onClick={handleLogout} className="logout-floating-btn">
        🚪 로그아웃
      </button>

      <MainLayout currentTab={currentTab} onTabChange={setCurrentTab}>
        {renderContent()}
      </MainLayout>
    </>
  );
}

export default App;