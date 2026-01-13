import React from 'react';
import FeedCard from '../components/FeedCard';

function Home({ feeds, currentUser, onTripClick }) {
  return (
    <div className="home-container">
      {feeds.length === 0 ? (
        <div className="empty-feed">
          <p>등록된 여행 의뢰가 없습니다.</p>
        </div>
      ) : (
        feeds.map((feed) => (
          <FeedCard 
            key={feed.id} 
            feed={feed} 
            currentUser={currentUser} 
            onClickTitle={() => onTripClick(feed)}
            isDetailView={false} // ★ 홈에서는 요약본만!
          />
        ))
      )}
    </div>
  );
}

export default Home;