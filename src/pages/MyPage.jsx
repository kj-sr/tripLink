import React, { useState } from 'react';

const MyPage = ({ currentUser, allFeeds }) => {
  const [activeTab, setActiveTab] = useState('my'); 

  // 내가 쓴 글 필터링
  const myFeeds = allFeeds.filter(feed => feed.name === currentUser.username);
  
  // 스크랩은 아직 DB 구현 전이므로 빈 배열 처리 (추후 구현)
  const savedFeeds = []; 

  const displayFeeds = activeTab === 'my' ? myFeeds : savedFeeds;

  return (
    <div className="mypage-container">
      <div className="profile-section">
        <div className="profile-avatar"></div>
        <h2 className="profile-name">{currentUser.username}</h2>
        <p className="profile-level">여행자 Lv.1</p>
      </div>

      <div className="mypage-tabs">
        <button className={`tab-btn ${activeTab === 'my' ? 'active' : ''}`} onClick={() => setActiveTab('my')}>
          내 여행 ({myFeeds.length})
        </button>
        <button className={`tab-btn ${activeTab === 'saved' ? 'active' : ''}`} onClick={() => setActiveTab('saved')}>
          저장됨 ({savedFeeds.length})
        </button>
      </div>

      <div className="photo-grid">
        {displayFeeds.length === 0 ? (
          <div style={{gridColumn: 'span 3', padding: '20px', textAlign: 'center', color: '#ccc'}}>
            게시물이 없습니다.
          </div>
        ) : (
          displayFeeds.map((feed) => (
            <div key={feed.id} className="grid-item">
              <div className="grid-placeholder">
                {feed.location.split(' ')[0]}<br/>
                <span style={{fontSize:'0.6rem'}}>{feed.theme}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyPage;