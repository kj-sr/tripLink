import React from 'react';

// props에 onLogout이 추가되었습니다.
const MainLayout = ({ children, currentTab, onTabChange, onLogout }) => {
  return (
    <div className="app-container">
      {/* 1. 상단 헤더 */}
      <header className="app-header">
        <div className="brand-logo">TripLink</div>
        <div className="header-icons">
          {/* 로그아웃 버튼에 기능 연결 */}
          <button onClick={onLogout} className="icon-btn">
            <i className="fas fa-sign-out-alt"></i>
          </button>
          
          <button onClick={() => alert('웹앱 설정 모달 (준비중)')} className="icon-btn">
            <i className="fas fa-cog"></i>
          </button>
        </div>
      </header>

      {/* 메인 콘텐츠 영역 */}
      <main className="app-content">
        {children}
      </main>

      {/* 2. 하단 내비게이션 */}
      <nav className="bottom-nav">
        <button 
          className={`nav-item ${currentTab === 'home' ? 'active' : ''}`} 
          onClick={() => onTabChange('home')}
        >
          <i className="fas fa-home"></i>
        </button>
        
        <button 
          className={`nav-item ${currentTab === 'create' ? 'active' : ''}`} 
          onClick={() => onTabChange('create')}
        >
          <i className="fas fa-plus-circle plus-icon"></i>
        </button>
        
        <button 
          className={`nav-item ${currentTab === 'mypage' ? 'active' : ''}`} 
          onClick={() => onTabChange('mypage')}
        >
          <i className="fas fa-user"></i>
        </button>
      </nav>
    </div>
  );
};

export default MainLayout;