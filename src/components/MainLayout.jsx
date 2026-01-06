import React from 'react';

function MainLayout({ children, currentTab, onTabChange }) {
  // 하단 탭바 스타일
  const navStyle = {
    position: 'fixed', bottom: 0, left: 0, right: 0,
    height: '60px', background: '#fff', borderTop: '1px solid #ddd',
    display: 'flex', justifyContent: 'space-around', alignItems: 'center',
    zIndex: 1000
  };

  const btnStyle = (tabName) => ({
    border: 'none', background: 'none', fontSize: '24px', cursor: 'pointer',
    color: currentTab === tabName ? '#000' : '#ccc'
  });

  return (
    <div style={{ paddingBottom: '70px' }}>
      {/* 메인 콘텐츠 영역 */}
      {children}

      {/* 하단 내비게이션 바 */}
      <nav style={navStyle}>
        <button style={btnStyle('home')} onClick={() => onTabChange('home')}>
          🏠 {/* 홈 */}
        </button>
        
        {/* ★ 조건문 없이 무조건 보여줍니다 ★ */}
        <button style={btnStyle('create')} onClick={() => onTabChange('create')}>
          ➕ {/* 글쓰기 */}
        </button>

        <button style={btnStyle('mypage')} onClick={() => onTabChange('mypage')}>
          👤 {/* 마이페이지 */}
        </button>
      </nav>
    </div>
  );
}

export default MainLayout;