import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from "firebase/firestore";
import FeedCard from '../components/FeedCard';
import ProposalCard from '../components/ProposalCard';

// ★ [설정] 마스터 계정 이메일 적용 완료
const MASTER_EMAIL = "coasterrrrr@gmail.com"; 

// TripDetail은 이미 props로 currentUser를 잘 받고 있습니다.
// 따라서 아래 로직에서 자식 컴포넌트(ProposalCard)에게도 잘 전달해주기만 하면 됩니다.
function TripDetail({ trip, currentUser, onBack, onPropose }) {
  const [proposals, setProposals] = useState([]);

  // 권한 체크
  // currentUser가 없을 때(로그아웃 상태) 오류 방지를 위해 ?. 사용
  const isMyPost = currentUser && trip.userId === currentUser.uid;
  const isMaster = currentUser && currentUser.email === MASTER_EMAIL;
  
  // 제안 가능 여부: (내 글이 아니거나) OR (마스터 계정이면) 가능 + 로그인 필수
  const canPropose = currentUser && (!isMyPost || isMaster);
  
  // 제안서 목록 불러오기 (내 글이거나 마스터일 때만)
  useEffect(() => {
    if (!trip || !trip.id) return;
    
    // 로그인이 되어 있고, (작성자 본인이거나 마스터라면) 제안서 구독 시작
    if (currentUser && (isMyPost || isMaster)) {
      const q = query(collection(db, "proposals"), where("requestId", "==", trip.id));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProposals(list);
      });
      return () => unsubscribe();
    }
  }, [trip, isMyPost, isMaster, currentUser]);

  if (!trip) return null;

  return (
    <div className="detail-container">
      <div className="detail-header">
        <button onClick={onBack} className="back-btn">←</button>
        <h2 className="detail-title">여행 상세 정보</h2>
      </div>

      {/* 여행 요청 카드 */}
      <FeedCard 
        feed={trip} 
        currentUser={currentUser} 
        isDetailView={true} 
      />

      {/* 도착한 제안서 리스트 (권한이 있을 때만 보임) */}
      {(isMyPost || isMaster) && (
        <div className="received-proposals-section">
          <h3 className="section-header">📬 도착한 제안서 ({proposals.length})</h3>
          
          {proposals.length === 0 ? (
            <div className="empty-proposal-msg">
              아직 도착한 제안서가 없습니다.<br/>플래너들의 제안을 기다려보세요!
            </div>
          ) : (
            <div className="proposal-list">
              {proposals.map(proposal => (
                <ProposalCard 
                  key={proposal.id} 
                  proposal={proposal} 
                  
                  // ★ [핵심 수정] 여기서 currentUser를 넘겨줘야 결제 기능이 작동합니다!
                  currentUser={currentUser} 
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 하단 고정 제안하기 버튼 */}
      {canPropose && (
        <div className="fixed-bottom-action">
          <div style={{ width: '100%', textAlign: 'center' }}>
            {/* 마스터 계정 테스트용 알림 문구 */}
            {isMaster && isMyPost && (
              <div style={{ fontSize: '12px', color: '#ff4d4f', marginBottom: '8px', fontWeight: 'bold' }}>
                ※ 관리자(Master) 권한으로 내 글에 제안합니다.
              </div>
            )}
            
            <button className="proposal-btn" onClick={onPropose}>
              📝 이 여행에 제안서 보내기 📝
            </button> 
          </div>
        </div>
      )}
    </div>
  );
}

export default TripDetail;