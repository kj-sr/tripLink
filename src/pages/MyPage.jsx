import React, { useState, useEffect } from 'react';
import { db } from '../firebase'; 
import { doc, deleteDoc, collection, query, where, onSnapshot } from "firebase/firestore";

// ★ onTripClick prop 추가됨
function MyPage({ currentUser, allFeeds, onTripClick }) {
  const [activeTab, setActiveTab] = useState('requests');
  const [myProposals, setMyProposals] = useState([]); 

  const myRequests = allFeeds.filter(feed => feed.userId === currentUser.uid);
  const mySaved = allFeeds.filter(feed => feed.bookmarkedBy?.includes(currentUser.uid));

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, "proposals"), where("proposerId", "==", currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      list.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
      setMyProposals(list);
    });
    return () => unsubscribe();
  }, [currentUser]);

  const getCurrentList = () => {
    switch (activeTab) {
      case 'requests': return myRequests;
      case 'proposals': return myProposals; 
      case 'saved': return mySaved;
      default: return [];
    }
  };

  const currentList = getCurrentList();

  const handleDeleteRequest = async (e, id) => {
    e.stopPropagation(); // 카드 클릭 방지
    if (!window.confirm("정말로 이 의뢰를 삭제하시겠습니까?\n삭제된 데이터는 복구할 수 없습니다.")) return;
    try {
      await deleteDoc(doc(db, "requests", id));
      alert("삭제되었습니다.");
    } catch (error) { console.error(error); }
  };

  const handleDeleteProposal = async (e, id) => {
    e.stopPropagation(); // 카드 클릭 방지
    if (!window.confirm("보낸 제안서를 취소하시겠습니까?")) return;
    try {
      await deleteDoc(doc(db, "proposals", id));
      alert("제안서가 취소되었습니다.");
    } catch (error) { console.error(error); }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return isNaN(date) ? dateString : `${date.getFullYear()}.${date.getMonth()+1}.${date.getDate()}`;
  };

  return (
    <div className="mypage-container">
      {/* 프로필 섹션 */}
      <div className="profile-header">
        <div className="profile-avatar">
          {currentUser.nickname ? currentUser.nickname[0] : currentUser.email[0].toUpperCase()}
        </div>
        <div className="profile-info">
          <h2 className="profile-name">{currentUser.nickname || "여행자"}</h2>
          <p className="profile-email">{currentUser.email}</p>
          <div className="profile-stats">
            {activeTab === 'requests' && <span>작성한 의뢰 <strong>{myRequests.length}</strong></span>}
            {activeTab === 'proposals' && <span>보낸 제안서 <strong>{myProposals.length}</strong></span>}
            {activeTab === 'saved' && <span>저장한 여행 <strong>{mySaved.length}</strong></span>}
          </div>
        </div>
      </div>

      {/* 탭 메뉴 */}
      <div className="mypage-tabs">
        <button className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>
          📝 나의 의뢰
        </button>
        <button className={`tab-btn ${activeTab === 'proposals' ? 'active' : ''}`} onClick={() => setActiveTab('proposals')}>
          🙋‍♂️ 제안한 여행
        </button>
        <button className={`tab-btn ${activeTab === 'saved' ? 'active' : ''}`} onClick={() => setActiveTab('saved')}>
          🔖 저장됨
        </button>
      </div>
      
      {/* 리스트 영역 */}
      <div className="mypage-content">
        {currentList.length === 0 ? (
          <div className="empty-state">
            {activeTab === 'requests' && <p>아직 작성한 의뢰가 없습니다.</p>}
            {activeTab === 'proposals' && <p>제안한 여행 내역이 없습니다.</p>}
            {activeTab === 'saved' && <p>저장한 여행이 없습니다.</p>}
          </div>
        ) : (
          <div className="mypage-grid">
            {currentList.map(item => {
              
              const isProposal = activeTab === 'proposals';

              if (isProposal) {
                // 제안서 카드는 아직 클릭 시 이동할 곳이 없으므로 onClick 없음 (추후 원본 여행글로 이동 가능)
                return (
                  <div key={item.id} className="mypage-card proposal-type">
                    <div className="card-top">
                      <span className="card-location" style={{color:'#333'}}>
                        {item.title}
                      </span>
                      <span className="card-badge proposal-badge">제안서</span>
                    </div>
                    <div className="card-body">
                      <div className="card-details-row">
                        <span className="detail-label">To.</span>
                        <span className="detail-val">{item.requestTitle}</span>
                      </div>
                      <div className="card-details-row">
                        <span className="detail-label">가격</span>
                        <span className="detail-val price">{item.price.toLocaleString()}원</span>
                      </div>
                      <div className="card-date">
                         보낸 날짜: {new Date(item.createdAt?.seconds * 1000).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="card-footer">
                       <button className="card-delete-btn" onClick={(e) => handleDeleteProposal(e, item.id)}>
                        🗑️ 취소
                      </button>
                      <span className="status-text">{item.status === 'sent' ? '전송됨' : item.status}</span>
                    </div>
                  </div>
                );

              } else {
                // ★ [나의 의뢰 / 저장됨] 카드
                const hasLocation = item.location && item.location.city;
                return (
                  <div 
                    key={item.id} 
                    className="mypage-card clickable-card" // 스타일 클래스 추가
                    onClick={() => onTripClick(item)} // ★ 클릭 시 상세페이지 이동!
                  >
                    <div className="card-top">
                      <span className="card-location">
                        {hasLocation ? `${item.location.region} ${item.location.city}` : item.title}
                      </span>
                      <span className="card-badge">{item.theme || "여행"}</span>
                    </div>

                    <div className="card-body">
                      <div className="card-date">
                        📅 {formatDate(item.startDate)} - {formatDate(item.endDate)}
                      </div>
                      <div className="card-details">
                        <span>👥 {item.personnel}</span>
                        <span>💰 {Math.floor(item.budget / 10000)}만원</span>
                      </div>
                    </div>

                    <div className="card-footer">
                      {activeTab === 'requests' && (
                        <button className="card-delete-btn" onClick={(e) => handleDeleteRequest(e, item.id)}>
                          🗑️ 삭제
                        </button>
                      )}
                      <span className="status-text">
                        {activeTab === 'saved' ? '저장됨' : '진행중'}
                      </span>
                    </div>
                  </div>
                );
              }
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyPage;