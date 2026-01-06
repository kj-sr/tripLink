import React, { useState, useEffect } from 'react';
import './App.css';
import { db } from './firebase'; // firebase.js가 있다고 가정
import { collection, query, onSnapshot, orderBy } from "firebase/firestore";

import MainLayout from './components/MainLayout';
import AuthPage from './pages/AuthPage';
import Home from './pages/Home';
import CreateTrip from './pages/CreateTrip';
import MyPage from './pages/MyPage';

function App() {
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('currentUser')) || null);
  const [currentTab, setCurrentTab] = useState('home');
  const [requests, setRequests] = useState([]); // 게시글 데이터

  // 1. 실시간 데이터 불러오기 (Home 피드용)
  useEffect(() => {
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
      setCurrentUser(null);
    }
  };

  // 4. 로그인 안 되어 있으면 AuthPage 보여주기
  if (!currentUser) {
    return <AuthPage onLogin={(user) => setCurrentUser(user)} />;
  }

  // 5. 탭에 따른 화면 렌더링
  const renderContent = () => {
    switch (currentTab) {
      case 'home':
        // DB에서 가져온 requests 데이터를 Home에 전달
        return <Home feeds={requests} />;
      case 'create':
        // 글 쓸 때 작성자 정보가 필요하므로 currentUser 전달
        return <CreateTrip currentUser={currentUser} onCompleted={() => setCurrentTab('home')} />;
      case 'mypage':
        // 내 글만 보기 위해 currentUser와 전체 데이터 전달
        return <MyPage currentUser={currentUser} allFeeds={requests} />;
      default:
        return <Home feeds={requests} />;
    }
  };

  return (
    <MainLayout currentTab={currentTab} onTabChange={setCurrentTab} onLogout={handleLogout}>
      {renderContent()}
    </MainLayout>
  );
}

export default App;