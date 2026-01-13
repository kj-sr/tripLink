import React from 'react';

function MyPage({ currentUser, allFeeds }) {
  // 내 글만 필터링
  const myPosts = allFeeds.filter(feed => feed.userId === currentUser.uid);

  // 날짜 예쁘게 변환 (예: 2024.01.01)
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return isNaN(date) ? dateString : `${date.getFullYear()}.${date.getMonth()+1}.${date.getDate()}`;
  };

  return (
    <div className="mypage-container">
      
      {/* 1. 프로필 섹션 */}
      <div className="profile-header">
        <div className="profile-avatar">
          {/* 닉네임 첫 글자만 따서 아바타에 표시 */}
          {currentUser.nickname ? currentUser.nickname[0] : currentUser.email[0].toUpperCase()}
        </div>
        <div className="profile-info">
          <h2 className="profile-name">{currentUser.nickname || "여행자"}</h2>
          <p className="profile-email">{currentUser.email}</p>
          <div className="profile-stats">
            <span>작성한 의뢰 <strong>{myPosts.length}</strong></span>
          </div>
        </div>
      </div>

      <hr className="mypage-divider" />
      
      {/* 2. 내 의뢰 목록 (그리드) */}
      <h3 className="section-label">🛫 나의 여행 기록</h3>
      
      {myPosts.length === 0 ? (
        <div className="empty-state">
          <p>아직 작성한 여행 의뢰가 없습니다.</p>
          <button className="empty-btn" onClick={() => window.location.href='/'}>
            첫 의뢰 하러 가기
          </button>
        </div>
      ) : (
        <div className="mypage-grid">
          {myPosts.map(post => {
            // 최신 데이터 구조인지 확인
            const hasLocation = post.location && post.location.city;
            
            return (
              <div key={post.id} className="mypage-card">
                <div className="card-top">
                  {/* 지역 표시 (예: 제주도 제주시) */}
                  <span className="card-location">
                    {hasLocation ? `${post.location.region} ${post.location.city}` : post.title}
                  </span>
                  {/* D-Day 계산 로직 등 추가 가능, 일단은 테마 표시 */}
                  <span className="card-badge">{post.theme || "여행"}</span>
                </div>

                <div className="card-body">
                  <div className="card-date">
                    📅 {formatDate(post.startDate)} - {formatDate(post.endDate)}
                  </div>
                  <div className="card-details">
                    <span>👥 {post.personnel}</span>
                    <span>💰 {Math.floor(post.budget / 10000)}만원</span>
                  </div>
                </div>

                <div className="card-footer">
                  {/* 상태 표시 (나중에 '제안받음' 등으로 확장 가능) */}
                  <span className="status-text">진행중</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyPage;