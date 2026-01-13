import React from 'react';
import FeedCard from '../components/FeedCard';

function TripDetail({ trip, currentUser, onBack }) {
  if (!trip) return null;

  return (
    <div className="detail-container">
      <div className="detail-header">
        <button onClick={onBack} className="back-btn">←</button>
        <h2 className="detail-title">여행 상세 정보</h2>
      </div>

      {/* ★ 상세 페이지 모드 ON */}
      <FeedCard 
        feed={trip} 
        currentUser={currentUser} 
        isDetailView={true} 
      />
    </div>
  );
}

export default TripDetail;