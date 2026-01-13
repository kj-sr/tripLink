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
import TripDetail from './pages/TripDetail';
import CreateProposal from './pages/CreateProposal'; // ★ 추가됨

function App() {
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('currentUser')) || null);
  const [currentTab, setCurrentTab] = useState('home');
  const [requests, setRequests] = useState([]);
  
  // 선택된 여행 정보
  const [selectedTrip, setSelectedTrip] = useState(null);

  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, "requests"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRequests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (currentUser) localStorage.setItem('currentUser', JSON.stringify(currentUser));
    else localStorage.removeItem('currentUser');
  }, [currentUser]);

  const handleLogout = () => {
    if (window.confirm("로그아웃 하시겠습니까?")) {
      signOut(auth).then(() => {
        setCurrentUser(null);
        setCurrentTab('home');
      }).catch((error) => console.error(error));
    }
  };

  const handleTripClick = (trip) => {
    setSelectedTrip(trip);
    setCurrentTab('detail');
  };

  if (!currentUser) return <AuthPage onLogin={(user) => setCurrentUser(user)} />;

  const renderContent = () => {
    switch (currentTab) {
      case 'home':
        return (
          <>
            <div className="home-brand-banner">🌍 TripLink</div>
            <Home feeds={requests} currentUser={currentUser} onTripClick={handleTripClick} />
          </>
        );
      case 'create':
        return <CreateTrip currentUser={currentUser} onCompleted={() => setCurrentTab('home')} />;
      case 'mypage':
        return (
          <MyPage 
            currentUser={currentUser} 
            allFeeds={requests} 
            onTripClick={handleTripClick}
          />
        );
      
      case 'detail':
        return (
          <TripDetail 
            trip={selectedTrip} 
            currentUser={currentUser} 
            onBack={() => setCurrentTab('home')}
            // ★ 제안하기 버튼 누르면 제안서 작성 페이지로 이동
            onPropose={() => setCurrentTab('createProposal')}
          />
        );

      // ★ 제안서 작성 페이지 케이스 추가
      case 'createProposal':
        return (
          <CreateProposal 
            targetTrip={selectedTrip} // 어떤 여행에 대한 제안인지 전달
            currentUser={currentUser}
            onCompleted={() => {
              alert("제안이 완료되었습니다!");
              setCurrentTab('home'); // 완료 후 홈으로 (또는 마이페이지)
            }}
            onCancel={() => setCurrentTab('detail')} // 취소하면 다시 상세페이지로
          />
        );

      default:
        return <Home feeds={requests} currentUser={currentUser} onTripClick={handleTripClick} />;
    }
  };

  return (
    <>
      <button onClick={handleLogout} className="logout-floating-btn">🚪 로그아웃</button>
      <MainLayout currentTab={currentTab} onTabChange={setCurrentTab}>
        {renderContent()}
      </MainLayout>
    </>
  );
}

export default App;