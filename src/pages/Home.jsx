import React from 'react';

const Home = ({ feeds }) => {
  // feeds가 없거나 비어있을 때 처리
  if (!feeds || feeds.length === 0) {
    return (
      <div className="home-container" style={{textAlign: 'center', marginTop: '50px', color: '#9ca3af'}}>
        <i className="fas fa-suitcase-rolling" style={{fontSize: '3rem', marginBottom: '10px'}}></i>
        <p>아직 등록된 여행이 없어요.<br/>첫 번째 여행을 만들어보세요!</p>
      </div>
    );
  }

  return (
    <div className="home-container">
      {feeds.map((feed) => (
        <div key={feed.id} className="feed-card">
          <div className="feed-header">
            <div className="user-info">
              <div className="avatar-placeholder"></div>
              <div>
                <p className="username">{feed.name || '익명 사용자'}</p>
                <p className="feed-type">여행자</p>
              </div>
            </div>
            <button className="scrap-btn">
              <i className="far fa-bookmark"></i>
            </button>
          </div>

          <div className="feed-body">
            <h3 className="feed-title">{feed.detail ? feed.detail.substring(0, 20) + "..." : "나만의 여행"}</h3>
            
            <div className="info-box">
              <div className="info-row">
                <span className="info-label">지역</span>
                <span className="info-value">{feed.location}</span>
              </div>
              <div className="info-row">
                <span className="info-label">테마</span>
                <span className="info-value">{feed.theme}</span>
              </div>
              <div className="info-row">
                <span className="info-label">예산</span>
                <span className="info-value">{feed.budget}</span>
              </div>
              <div className="info-row">
                <span className="info-label">인원</span>
                <span className="info-value">{feed.people}</span>
              </div>
            </div>
          </div>

          <div className="feed-footer">
            <button className="social-btn"><i className="far fa-heart"></i> <span>0</span></button>
            <button className="social-btn"><i className="far fa-comment"></i> <span>0</span></button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Home;