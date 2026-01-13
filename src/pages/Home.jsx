import React from 'react';

function Home({ feeds }) {
  
  // 날짜 포맷 헬퍼 함수
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    // 날짜 변환이 유효하지 않으면 원래 문자열 반환
    return isNaN(date) ? dateString : `${date.getFullYear()}.${date.getMonth()+1}.${date.getDate()}`;
  };

  return (
    <div className="home-container">
      {feeds.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px', color: '#888' }}>
          <p>아직 등록된 여행 의뢰가 없습니다.</p>
          <p>첫 번째 의뢰를 남겨보세요! ✈️</p>
        </div>
      ) : (
        feeds.map((feed) => {
          // 신규 데이터 구조인지 확인 (location 필드 유무로 판단)
          const isNewFormat = feed.location && feed.priorities;

          return (
            <div key={feed.id} className="feed-card">
              
              {/* --- 상단 헤더: 제목 및 작성자 --- */}
              <div className="feed-header">
                <h3 className="feed-title">{feed.title}</h3>
                <div className="feed-meta">
                  <span className="feed-author">{feed.nickname}님</span>
                  <span className="feed-date">
                    {feed.createdAt?.seconds ? new Date(feed.createdAt.seconds * 1000).toLocaleDateString() : '방금 전'}
                  </span>
                </div>
              </div>

              {/* --- 뱃지 영역 (지역, 인원, 테마, 예산) --- */}
              {isNewFormat && (
                <div className="feed-badges">
                  <span className="badge location-badge">
                    📍 {feed.location.region} {feed.location.city}
                  </span>
                  <span className="badge info-badge">
                    👥 {feed.personnel}
                  </span>
                  <span className="badge theme-badge">
                    🎨 {feed.theme}
                  </span>
                  <span className="badge budget-badge">
                    💰 {Math.floor(feed.budget / 10000)}만원
                  </span>
                </div>
              )}

              <hr className="feed-divider" />

              {/* --- 일정 정보 --- */}
              <div className="feed-section">
                <span className="section-label">📅 여행 일정:</span>
                <span className="section-value">
                  {formatDate(feed.startDate)} ~ {formatDate(feed.endDate)}
                </span>
              </div>

              {/* --- 우선순위 (1,2,3위) --- */}
              {isNewFormat && feed.priorities && (
                <div className="feed-section">
                  <span className="section-label">🏆 중요 포인트:</span>
                  <div className="priority-tags">
                    {feed.priorities.map((item, idx) => (
                      <span key={idx} className={`priority-tag rank-${idx+1}-text`}>
                        {idx+1}위 {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* --- 호불호 요청사항 (박스 형태) --- */}
              {isNewFormat ? (
                <div className="req-container">
                  <div className="req-box like-req">
                    <div className="req-title">🙆‍♂️ Likes</div>
                    <p className="req-text">{feed.positiveReq || "없음"}</p>
                  </div>
                  <div className="req-box hate-req">
                    <div className="req-title">🙅‍♂️ Dislikes</div>
                    <p className="req-text">{feed.negativeReq || "없음"}</p>
                  </div>
                </div>
              ) : (
                /* 옛날 데이터 호환용 (단순 내용 표시) */
                <p className="old-content">{feed.content}</p>
              )}

              {/* --- 하단 액션 버튼 (예시) --- */}
              <div className="feed-footer">
                <button className="action-btn">💬 댓글 달기</button>
                <button className="action-btn primary-btn">📝 제안하기</button>
              </div>

            </div>
          );
        })
      )}
    </div>
  );
}

export default Home;