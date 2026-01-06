import React, { useState, useEffect } from 'react';
import './App.css';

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

  // 1. 실시간 데이터 불러오기 (모든 사용자의 의뢰를 다 가져옵니다)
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

  // 5. 탭 화면 렌더링 (역할 구분 로직 삭제 -> 누구나 모든 탭 접근 가능)
  const renderContent = () => {
    switch (currentTab) {
      case 'home':
        return (
          <>
            <div style={{ padding: '10px', background: '#f0f0f0', marginBottom: '10px', borderRadius: '8px' }}>
              🌍 다른 여행자들의 의뢰를 둘러보고 도와주세요!
            </div>
            {/* 모든 게시글(requests)을 그대로 보여줍니다. */}
            <Home feeds={requests} />
          </>
        );
      
      case 'create':
        // 누구나 글쓰기 가능
        return <CreateTrip currentUser={currentUser} onCompleted={() => setCurrentTab('home')} />;
      
      case 'mypage':
        // 마이페이지에서는 '내 글'만 필터링해서 보여주거나, 내 정보를 보여줌
        return <MyPage currentUser={currentUser} allFeeds={requests} />;
      
      default:
        return <Home feeds={requests} />;
    }
  };

  return (
    <>
      {/* 테스트용 로그아웃 버튼 */}
      <button 
        onClick={handleLogout} 
        style={{
          position: 'fixed', top: '10px', right: '10px', zIndex: 9999, 
          backgroundColor: '#333', color: 'white', padding: '5px 10px', border: 'none', borderRadius: '5px', cursor: 'pointer'
        }}
      >
        🚪 로그아웃
      </button>

      <MainLayout 
        currentTab={currentTab} 
        onTabChange={setCurrentTab} 
        // userRole은 이제 UI 표시용으로만 쓰거나 생략해도 됩니다.
      >
        {renderContent()}
      </MainLayout>
    </>
  );
}

export default App;