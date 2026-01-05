import React, { useState, useEffect, useRef } from 'react';
import './App.css'; 

const App = () => {
  // --- 1. State: 데이터 및 사용자 정보 ---
  const [view, setView] = useState('auth'); // auth, traveler, planner, data
  
  // localStorage에서 데이터 불러오기 (없으면 초기값)
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem('users')) || []);
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('currentUser')) || null);
  const [requests, setRequests] = useState(() => JSON.parse(localStorage.getItem('requests')) || []);
  const [proposals, setProposals] = useState(() => JSON.parse(localStorage.getItem('proposals')) || []);
  const [rawTextData, setRawTextData] = useState('');

  // --- 2. 자동 저장 & 스크롤 관리 ---
  useEffect(() => { localStorage.setItem('users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('requests', JSON.stringify(requests)); }, [requests]);
  useEffect(() => { localStorage.setItem('proposals', JSON.stringify(proposals)); }, [proposals]);
  
  // 화면 전환 시 스크롤 맨 위로 리셋
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  
  // 로그인 상태 유지 및 초기 라우팅
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      if (view === 'auth') {
        setView(currentUser.role === 'traveler' ? 'traveler' : 'planner');
      }
    } else {
      localStorage.removeItem('currentUser');
      setView('auth');
    }
  }, [currentUser, view]);

  // --- 3. 인증 및 네비게이션 함수 ---
  const handleSignup = (username, password, role) => {
    if (users.find(u => u.username === username)) {
      alert("이미 존재하는 아이디입니다.");
      return;
    }
    const newUser = { username, password, role };
    setUsers([...users, newUser]);
    alert("회원가입 성공! 로그인해주세요.");
  };

  const handleLogin = (username, password) => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      alert(`${user.username}님 환영합니다! (${user.role === 'traveler' ? '여행자' : '플래너'} 모드)`);
    } else {
      alert("아이디 또는 비밀번호가 일치하지 않습니다.");
    }
  };

  const handleLogout = () => {
    if (window.confirm("정말 로그아웃 하시겠습니까?")) {
      setCurrentUser(null);
      setView('auth');
    }
  };

  // 홈 버튼 로직 (이미 홈이면 새로고침 효과, 아니면 이동)
  const handleGoHome = () => {
    if (!currentUser) {
      setView('auth');
      return;
    }
    const targetView = currentUser.role === 'traveler' ? 'traveler' : 'planner';
    
    if (view === targetView) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      alert("🏠 현재 메인(홈) 화면입니다.");
    } else {
      setView(targetView);
    }
  };

  // --- 4. 데이터 내보내기/가져오기 (백업) ---
  const exportData = () => {
    const dataObj = { users, requests, proposals };
    setRawTextData(JSON.stringify(dataObj, null, 2));
    alert("데이터 탭에서 전체 데이터를 텍스트로 확인할 수 있습니다.");
  };

  const importData = (text) => {
    try {
      const parsed = JSON.parse(text);
      if (parsed.users) setUsers(parsed.users);
      if (parsed.requests) setRequests(parsed.requests);
      if (parsed.proposals) setProposals(parsed.proposals);
      alert("데이터 복원 완료!");
    } catch (e) {
      alert("올바른 JSON 형식이 아닙니다.");
    }
  };

  const downloadTxtFile = () => {
    const element = document.createElement("a");
    const file = new Blob([rawTextData], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "localmate_backup.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // --- 5. 메인 렌더링 ---
  return (
    <div className="app-container">
      {/* ... return ( 내부의 nav 부분 전체 교체 ... */}

      <nav className="navbar">
        <h1 onClick={handleGoHome} style={{cursor: 'pointer'}}>
          ✈️ LocalMate
        </h1>

        <div className="nav-links">
          {currentUser ? (
            <>
              {/* 화면이 넓을 때만 보이는 환영 메시지 */}
              <span className="welcome-msg" style={{marginRight:'5px', fontSize:'0.9rem', color:'#666'}}>
                Hello, <b>{currentUser.username}</b>
              </span>

              {/* 직관적인 아이콘 + 텍스트 버튼 */}
              <button onClick={handleGoHome}>
                🏠 홈
              </button>
              
              <button onClick={() => { exportData(); setView('data'); }} className="btn-db">
                💾 저장/복원
              </button>
              
              <button onClick={handleLogout} className="btn-logout">
                로그아웃
              </button>
            </>
          ) : (
            <button 
              onClick={() => setView('auth')} 
              style={{background:'#0095f6', color:'white', border:'none'}}
            >
              로그인 / 회원가입
            </button>
          )}
        </div>
      </nav>

{/* ... */}

      <main className="content">
        {view === 'auth' && <AuthView onLogin={handleLogin} onSignup={handleSignup} />}
        {view === 'data' && <DataSyncView rawData={rawTextData} importData={importData} downloadTxtFile={downloadTxtFile} />}
        
        {view === 'traveler' && currentUser?.role === 'traveler' && (
          <TravelerView 
            currentUser={currentUser}
            requests={requests} setRequests={setRequests} 
            proposals={proposals} setProposals={setProposals} 
          />
        )}
        
        {view === 'planner' && currentUser?.role === 'planner' && (
          <PlannerView 
            currentUser={currentUser}
            requests={requests} 
            proposals={proposals} setProposals={setProposals} 
          />
        )}
      </main>
    </div>
  );
};

// --- 서브 컴포넌트: 로그인/회원가입 ---
const AuthView = ({ onLogin, onSignup }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [role, setRole] = useState('traveler');

  const handleSubmit = () => {
    if (!id || !pw) return alert("아이디와 비밀번호를 입력하세요.");
    if (isLoginMode) {
      onLogin(id, pw);
    } else {
      onSignup(id, pw, role);
      setIsLoginMode(true);
    }
  };

  return (
    <div className="landing-container">
      <div className="auth-card">
        <h2>{isLoginMode ? '로그인' : '회원가입'}</h2>
        <div className="auth-form">
          <input placeholder="아이디" value={id} onChange={e => setId(e.target.value)} />
          <input type="password" placeholder="비밀번호" value={pw} onChange={e => setPw(e.target.value)} />
          
          {!isLoginMode && (
            <div className="role-selector">
              <label>
                <input type="radio" name="role" value="traveler" checked={role === 'traveler'} onChange={() => setRole('traveler')} />
                여행자 (서비스 이용)
              </label>
              <label>
                <input type="radio" name="role" value="planner" checked={role === 'planner'} onChange={() => setRole('planner')} />
                플래너 (계획 제안)
              </label>
            </div>
          )}

          <button className="btn-primary" onClick={handleSubmit}>
            {isLoginMode ? '로그인하고 시작하기' : '가입하기'}
          </button>
          <p className="toggle-msg" onClick={() => setIsLoginMode(!isLoginMode)}>
            {isLoginMode ? "계정이 없으신가요? 회원가입" : "이미 계정이 있으신가요? 로그인"}
          </p>
        </div>
      </div>
    </div>
  );
};

// --- 서브 컴포넌트: 데이터 관리 ---
const DataSyncView = ({ rawData, importData, downloadTxtFile }) => {
  const [inputText, setInputText] = useState('');
  return (
    <div className="view-container">
      <div className="full-panel">
        <h3>💾 데이터 백업 및 복원 (JSON)</h3>
        <p>평소에는 자동 저장됩니다. 이 기능은 PC 간 데이터 이동 시 사용하세요.</p>
        <div className="sync-section">
          <div className="box">
            <h4>내보내기 (Export)</h4>
            <textarea readOnly value={rawData} className="db-textarea" placeholder="데이터 내보내기 버튼을 누르면 생성됩니다." />
            <button className="btn-primary" onClick={downloadTxtFile}>파일로 저장</button>
          </div>
          <div className="box">
            <h4>불러오기 (Import)</h4>
            <textarea className="db-textarea" placeholder="백업된 JSON 내용을 붙여넣으세요." value={inputText} onChange={(e) => setInputText(e.target.value)} />
            <button className="btn-accent" onClick={() => importData(inputText)}>데이터 복원</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- 서브 컴포넌트: 여행자 ---
const TravelerView = ({ currentUser, requests, setRequests, proposals, setProposals }) => {
  const [form, setForm] = useState({ location: '', theme: '힐링', budget: '', desc: '' });

  const submitRequest = () => {
    // 유효성 검사 (빈칸 방지)
    if (!form.location.trim() || !form.desc.trim()) {
      return alert("지역과 상세 내용을 올바르게 입력해주세요.");
    }
    const newReq = { 
      ...form, 
      id: Date.now() + Math.random(), 
      name: currentUser.username 
    };
    setRequests([...requests, newReq]);
    setForm({ location: '', theme: '힐링', budget: '', desc: '' });
    alert("요청서가 등록되었습니다!");
  };

  const deleteRequest = (id) => {
    if (window.confirm("정말 삭제하시겠습니까? 관련된 제안서도 모두 삭제됩니다.")) {
      setRequests(requests.filter(r => r.id !== id));
      setProposals(proposals.filter(p => p.reqId !== id)); // 연관 데이터 삭제
    }
  };

  const handlePayment = (propId) => {
    if (window.confirm("수수료를 지불하고 전체 계획을 확인하시겠습니까?")) {
      const updatedProps = proposals.map(p => p.id === propId ? { ...p, isPaid: true } : p);
      setProposals(updatedProps);
    }
  };

  const myRequests = requests.filter(r => r.name === currentUser.username);

  return (
    <div className="view-container">
      <div className="left-panel">
        <h3>📝 {currentUser.username}님의 여행 요청</h3>
        <div className="form-group">
          <input placeholder="희망 지역 (예: 제주, 오사카)" value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
          <select value={form.theme} onChange={e => setForm({...form, theme: e.target.value})}>
            <option>힐링</option><option>맛집</option><option>액티비티</option>
          </select>
          <input placeholder="예산 (만원)" type="number" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} />
          <textarea placeholder="상세 요구사항" value={form.desc} onChange={e => setForm({...form, desc: e.target.value})} />
          <button className="btn-primary" onClick={submitRequest}>요청 등록</button>
        </div>
      </div>

      <div className="right-panel">
        <h3>📬 도착한 제안서</h3>
        {myRequests.length === 0 && <p className="empty-msg">등록된 요청이 없습니다.</p>}
        {myRequests.map(req => {
          const reqProposals = proposals.filter(p => p.reqId === req.id);
          return (
            <div key={req.id} className="req-group">
              <div className="req-header" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <span>📍 {req.location} ({req.theme})</span>
                <button onClick={() => deleteRequest(req.id)} style={{background:'transparent', border:'none', cursor:'pointer', color:'#ff4d4f', fontSize:'12px'}}>
                  🗑 삭제
                </button>
              </div>
              
              {reqProposals.length === 0 ? <p className="empty-msg">제안 대기 중...</p> : 
                reqProposals.map(p => (
                  <div key={p.id} className={`proposal-card ${p.isPaid ? 'unlocked' : 'locked'}`}>
                    <div className="prop-header">
                      <span>FROM: {p.plannerName}</span>
                      <span className="price">{p.price}만원</span>
                    </div>
                    <p><strong>요약:</strong> {p.summary}</p>
                    <div className="blind-content">
                      {p.isPaid ? (
                        <div className="full-plan"><pre>{p.fullPlan}</pre></div>
                      ) : (
                        <div className="blur-overlay">
                          <p>🔒 상세 일정은 블라인드 처리됨</p>
                          <button className="btn-pay" onClick={() => handlePayment(p.id)}>결제하고 보기</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              }
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- 서브 컴포넌트: 플래너 ---
// --- 서브 컴포넌트: 플래너 (수정됨: 이미 제안한 요청 숨기기) ---
const PlannerView = ({ currentUser, requests, proposals, setProposals }) => {
  const [selectedReq, setSelectedReq] = useState(null);
  const [planForm, setPlanForm] = useState({ price: '', summary: '', fullPlan: '' });
  const editorRef = useRef(null);

  // [핵심 로직 추가] 내가 이미 제안서를 보낸 요청은 목록에서 제외(필터링)
  const availableRequests = requests.filter(req => {
    // 이 요청(req.id)에 대해 내가(currentUser.username) 쓴 제안서가 있는지 확인
    const hasProposed = proposals.find(p => p.reqId === req.id && p.plannerName === currentUser.username);
    return !hasProposed; // 제안서가 없을 때만 true (목록에 보여줌)
  });

  const handleSelectReq = (req) => {
    setSelectedReq(req);
    setTimeout(() => editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const submitProposal = () => {
    if (!planForm.summary.trim() || !planForm.fullPlan.trim() || !planForm.price) {
      return alert("가격, 요약, 상세 내용을 모두 입력해주세요.");
    }

    const newProp = {
      ...planForm,
      id: Date.now() + Math.random(),
      reqId: selectedReq.id,
      plannerName: currentUser.username,
      isPaid: false
    };
    setProposals([...proposals, newProp]);
    setPlanForm({ price: '', summary: '', fullPlan: '' });
    setSelectedReq(null);
    alert("제안서가 전송되었습니다! 피드에서 해당 요청이 사라집니다.");
  };

  return (
    <div className="view-container">
      <div className="feed-panel">
        <h3>📱 실시간 여행 요청 피드</h3>
        
        {/* requests 대신 availableRequests를 사용 */}
        {availableRequests.length === 0 && (
          <div className="empty-msg">
            <p>현재 제안 가능한 새로운 요청이 없습니다.</p>
            {requests.length > 0 && <p style={{fontSize:'0.8rem'}}>(이미 모든 요청에 제안하셨군요! 👍)</p>}
          </div>
        )}

        {availableRequests.map(req => (
          <div key={req.id} className="feed-card">
             <div className="feed-header">👤 {req.name}님의 여행</div>
             <div className="feed-img-placeholder">{req.location}</div>
             <div className="feed-content">
                <span className="tag">{req.theme}</span>
                <span className="tag">{req.budget}만원</span>
                <p>{req.desc}</p>
             </div>
             <button className="btn-offer" onClick={() => handleSelectReq(req)}>제안하기 ✍️</button>
          </div>
        ))}
      </div>

      <div className="editor-panel" ref={editorRef}>
        {selectedReq ? (
          <div className="proposal-form">
            <div className="target-info">
               <h4>To. {selectedReq.name}님 ({selectedReq.location})</h4>
               <p>요구사항: {selectedReq.desc}</p>
            </div>
            <input placeholder="제안 가격 (만원)" type="number" value={planForm.price} onChange={e => setPlanForm({...planForm, price: e.target.value})} />
            <textarea className="short-area" placeholder="공개 요약글 (여행자가 이 글을 보고 결제합니다)" value={planForm.summary} onChange={e => setPlanForm({...planForm, summary: e.target.value})} />
            <textarea className="long-area" placeholder="비공개 상세계획 (결제 후 공개됩니다)" value={planForm.fullPlan} onChange={e => setPlanForm({...planForm, fullPlan: e.target.value})} />
            <button className="btn-primary" onClick={submitProposal}>보내기</button>
            <button className="btn-cancel" onClick={() => setSelectedReq(null)}>취소</button>
          </div>
        ) : (
          <div className="placeholder-text">
            <p>👈 피드에서 여행자를 선택하면<br/>제안서 작성 폼이 열립니다.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;