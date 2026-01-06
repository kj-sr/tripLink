import React, { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc } from "firebase/firestore";

const locationsData = {
  '국내': { '서울': ['강남', '홍대'], '강원': ['속초', '강릉'], '제주': ['제주', '서귀포'] },
  '해외': { '아시아': ['일본', '베트남'], '유럽': ['영국', '프랑스'] }
};

const CreateTrip = ({ currentUser, onCompleted }) => {
  const [tripData, setTripData] = useState({
    location: '', date: '', theme: '', people: '', budget: '', detail: ''
  });
  const [activeSheet, setActiveSheet] = useState(null);
  
  // 지역 선택 로직 상태
  const [locStep, setLocStep] = useState(1);
  const [selectedMainLoc, setSelectedMainLoc] = useState('');
  const [selectedSubLoc, setSelectedSubLoc] = useState('');

  // --- 핸들러 및 DB 저장 ---
  const handleSubmit = async () => {
    // 유효성 검사
    if(!tripData.location || !tripData.theme) return alert("최소한 지역과 테마는 선택해주세요!");

    try {
      await addDoc(collection(db, "requests"), {
        ...tripData,
        name: currentUser.username, // 작성자 이름
        uid: currentUser.username,  // 작성자 ID (여기선 username을 id로 사용)
        createdAt: Date.now()
      });
      alert("여행 계획이 등록되었습니다!");
      onCompleted(); // 홈 화면으로 이동
    } catch (e) {
      console.error(e);
      alert("저장 실패");
    }
  };

  const openSheet = (type) => { setActiveSheet(type); setLocStep(1); };
  const closeSheet = () => setActiveSheet(null);
  const handleSelect = (key, value) => {
    setTripData({ ...tripData, [key]: value });
    closeSheet();
  };

  // ... (이전 코드의 renderLocationContent, Card 컴포넌트 등 UI 로직은 동일) ...
  // 지면 관계상 핵심 UI만 유지하고 위쪽 로직을 그대로 사용하세요.
  // 아래는 UI 렌더링 부분입니다.

  const renderLocationContent = () => {
      if (locStep === 1) {
        return <div className="grid-2-col">{['국내', '해외'].map(t => <button key={t} onClick={()=>{setSelectedMainLoc(t);setLocStep(2)}} className="option-btn large">{t}</button>)}</div>;
      } else if (locStep === 2) {
        return <div className="grid-3-col">{Object.keys(locationsData[selectedMainLoc]).map(r => <button key={r} onClick={()=>{setSelectedSubLoc(r);setLocStep(3)}} className="option-btn">{r}</button>)}</div>;
      } else {
        return <div className="grid-2-col">{locationsData[selectedMainLoc][selectedSubLoc].map(c => <button key={c} onClick={()=>handleSelect('location', `${selectedSubLoc} ${c}`)} className="option-btn active-bg">{c}</button>)}</div>;
      }
  };

  return (
    <div className="create-container">
      <h2 className="page-title">새로운 여행 만들기</h2>
      <div className="cards-grid">
        <Card type="location" icon="fa-map-marker-alt" label="지역" value={tripData.location} onClick={() => openSheet('location')} />
        <Card type="date" icon="fa-calendar-alt" label="일정" value={tripData.date} onClick={() => openSheet('date')} />
        <Card type="theme" icon="fa-star" label="테마" value={tripData.theme} onClick={() => openSheet('theme')} />
        <Card type="people" icon="fa-users" label="인원" value={tripData.people} onClick={() => openSheet('people')} />
        <Card type="budget" icon="fa-coins" label="예산" value={tripData.budget} onClick={() => openSheet('budget')} />
      </div>

      <div className="input-group">
        <label>상세 내용</label>
        <textarea className="detail-textarea" placeholder="구체적인 요구사항을 적어주세요." value={tripData.detail} onChange={(e) => setTripData({...tripData, detail: e.target.value})} />
      </div>

      <button className="submit-btn" onClick={handleSubmit}>계획 생성하기</button>

      {activeSheet && (
        <>
          <div className="overlay active" onClick={closeSheet}></div>
          <div className="bottom-sheet active">
            <div className="sheet-handle"></div>
            <h3 className="sheet-title">옵션 선택</h3>
            <div className="sheet-content">
              {activeSheet === 'location' && renderLocationContent()}
              {/* 날짜, 테마, 인원, 예산 UI는 이전 코드와 동일하게 유지 (분량상 생략, 이전 코드 복붙 권장) */}
               {activeSheet === 'theme' && <div className="list-options">{['자유','힐링','맛집탐방','성지순례','액티비티'].map(t=><button key={t} onClick={()=>handleSelect('theme',t)} className="list-btn">{t}</button>)}</div>}
               {activeSheet === 'people' && <div className="grid-4-col">{[1,2,3,4,5,6].map(n=><button key={n} onClick={()=>handleSelect('people',`${n}명`)} className="option-btn">{n}명</button>)}<button onClick={()=>handleSelect('people','7명 이상')} className="option-btn col-span-2">7명 이상</button></div>}
               {activeSheet === 'budget' && <div className="list-options">{[10,20,30,40,50].map(n=><button key={n} onClick={()=>handleSelect('budget',`${n}~${n+10}만원`)} className="list-btn">{n}~{n+10}만원</button>)}</div>}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const Card = ({ icon, label, value, onClick }) => (
  <div className="setting-card" onClick={onClick}>
    <i className={`fas ${icon} card-icon`}></i>
    <span className="card-label">{label}</span>
    <span className="card-value">{value || '선택'}</span>
  </div>
);

export default CreateTrip;