import React from 'react';

function MyPage({ currentUser, allFeeds }) {
  // ★ 내 글만 필터링하기
  const myPosts = allFeeds.filter(feed => feed.userId === currentUser.uid);

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#ddd', marginRight: '15px' }}></div>
        <div>
          <h3>{currentUser.email.split('@')[0]}</h3>
          <p>내 여행 기록 보관함</p>
        </div>
      </div>

      <hr />
      
      <h4>내 게시물 ({myPosts.length})</h4>
      
      {/* 인스타그램 그리드 같은 느낌으로 배치 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px', marginTop: '10px' }}>
        {myPosts.map(post => (
          <div key={post.id} style={{ aspectRatio: '1/1', background: '#eee', position: 'relative', overflow: 'hidden' }}>
            {/* 이미지가 있으면 이미지 표시, 없으면 텍스트 */}
            {post.imageUrl ? (
               <img src={post.imageUrl} alt="trip" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
               <div style={{ padding: '5px', fontSize: '12px' }}>{post.title}</div>
            )}
          </div>
        ))}
      </div>
      
      {myPosts.length === 0 && <p style={{ textAlign: 'center', color: '#999', marginTop: '20px' }}>작성한 게시물이 없습니다.</p>}
    </div>
  );
}

export default MyPage;