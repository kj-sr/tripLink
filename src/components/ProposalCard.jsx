import React, { useState } from 'react';
import { db } from '../firebase'; 
import { doc, updateDoc, arrayUnion } from "firebase/firestore";

function ProposalCard({ proposal, currentUser }) {
  const [currentDayIndex, setCurrentDayIndex] = useState(0);

  // 1. 결제 여부 확인 (작성자 본인 or 구매자 명단에 포함됨)
  const isPaid = 
    currentUser && (
      proposal.proposerId === currentUser.uid || 
      proposal.paidUsers?.includes(currentUser.uid)
    );

  const dayCount = proposal.dailyPlans ? proposal.dailyPlans.length : 0;

  // 2. 결제 처리 핸들러
  const handlePayment = async () => {
    if (!currentUser) return alert("로그인이 필요합니다.");

    if (window.confirm(`${proposal.price.toLocaleString()}원을 결제하고 숨겨진 정보를 확인하시겠습니까?`)) {
      try {
        const proposalRef = doc(db, "proposals", proposal.id);
        
        // DB에 구매자 기록 (영구 저장)
        await updateDoc(proposalRef, {
          paidUsers: arrayUnion(currentUser.uid)
        });
        
        alert("결제 성공! 모든 정보를 확인하세요 🎉");
        // 필요 시: window.location.reload();
      } catch (error) {
        console.error("결제 에러:", error);
        alert("결제 처리에 실패했습니다.");
      }
    }
  };

  const handlePrevDay = () => setCurrentDayIndex(prev => Math.max(0, prev - 1));
  const handleNextDay = () => setCurrentDayIndex(prev => Math.min(dayCount - 1, prev + 1));

  // 3. 텍스트 블라인드 처리 렌더러
  const renderBlindText = (text) => {
    if (!text) return <span className="empty-text">-</span>;
    const parts = text.split('|'); 

    return parts.map((part, index) => {
      // 홀수 인덱스 = | | 사이의 텍스트 (숨김 대상)
      if (index % 2 === 1) {
        return (
          <span key={index} className={isPaid ? "unblind-text" : "blind-text"}>
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="proposal-read-card">
      <div className="proposal-header">
        <div className="planner-info">
          <span className="planner-badge">Planner</span>
          <span className="planner-name">{proposal.proposerNickname}님의 제안</span>
        </div>
        <div className="proposal-date">
          {proposal.createdAt?.seconds 
            ? new Date(proposal.createdAt.seconds * 1000).toLocaleDateString()
            : "날짜 미상"}
        </div>
      </div>

      <h3 className="proposal-title">{proposal.title}</h3>
      <div className="proposal-price-tag">
        열람료: <strong>{proposal.price.toLocaleString()}원</strong>
      </div>

      <hr className="divider" />
      
      <div className="proposal-content-body">
        
        {/* 섹션 A: 예약 정보 */}
        <div className="section-subtitle">📌 필수 예약 제안</div>
        <div className="booking-grid-view">
          <div className="booking-view-item">
            <span className="view-label">🏨 숙소</span>
            <span className="view-value">{renderBlindText(proposal.bookings?.accommodation)}</span>
          </div>
          <div className="booking-view-item">
            <span className="view-label">✈️ 교통</span>
            <span className="view-value">{renderBlindText(proposal.bookings?.transport)}</span>
          </div>
          <div className="booking-view-item">
            <span className="view-label">🎟️ 액티비티</span>
            <span className="view-value">{renderBlindText(proposal.bookings?.activity)}</span>
          </div>
          <div className="booking-view-item">
            <span className="view-label">🎸 기타</span>
            <span className="view-value">{renderBlindText(proposal.bookings?.etc)}</span>
          </div>
        </div>

        {/* 섹션 B: 상세 일정 */}
        <div className="section-subtitle with-margin">🗓️ 상세 일정 ({dayCount}일)</div>
        <div className="daily-plan-slider view-mode">
          <button className="slider-btn prev" onClick={handlePrevDay} disabled={currentDayIndex === 0}>‹</button>
          
          <div className="day-card view-card">
            <div className="day-card-header">
              <span className="day-badge">Day {currentDayIndex + 1}</span>
            </div>
            
            <div className="day-content-text">
              <div className="schedule-list-view">
                {proposal.dailyPlans && proposal.dailyPlans[currentDayIndex] ? (
                  proposal.dailyPlans[currentDayIndex].map((plan, idx) => (
                    <div key={idx} className="schedule-row-view">
                      <span className="time-badge">{plan.time}</span>
                      <span className="schedule-content">
                        {renderBlindText(plan.content)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="empty-msg">일정 정보가 없습니다.</p>
                )}
              </div>
            </div>

            <div className="day-card-footer">{currentDayIndex + 1} / {dayCount}</div>
          </div>

          <button className="slider-btn next" onClick={handleNextDay} disabled={currentDayIndex === dayCount - 1}>›</button>
        </div>

        {/* 결제 버튼 영역 */}
        {!isPaid && proposal.price > 0 && (
          <div className="unlock-action-area">
            <p className="unlock-msg">🔒 핵심 정보는 숨겨져 있습니다.</p>
            <button className="unlock-btn-wide" onClick={handlePayment}>
              {proposal.price.toLocaleString()}원 결제하고 전체 보기
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default ProposalCard;