import React, { useState } from 'react';
import { db } from '../firebase'; 
import { collection, addDoc } from "firebase/firestore";

// 달력
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css"; 
import ko from 'date-fns/locale/ko'; 
registerLocale('ko', ko);

function CreateTrip({ currentUser, onCompleted }) {
  // --- 1. 기본 정보 (인원, 일정, 지역) ---
  const [personnel, setPersonnel] = useState(1);
  const [isMixedGender, setIsMixedGender] = useState(false);
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  
  // 지역 데이터 (예시)
  const locations = {
    "대한민국": ["서울", "제주", "부산", "강릉", "여수"],
    "일본": ["도쿄", "오사카", "후쿠오카", "삿포로"],
    "동남아": ["방콕", "다낭", "세부", "발리"],
    "유럽": ["파리", "런던", "로마", "바르셀로나"]
  };
  const [country, setCountry] = useState("대한민국");
  const [city, setCity] = useState("서울");

  // --- 2. 상세 조건 (테마, 예산, 우선순위) ---
  const [theme, setTheme] = useState("");
  const [budget, setBudget] = useState(10); // 단위: 만원
  const [priorities, setPriorities] = useState({
    accommodation: false,
    food: false,
    transport: false
  });

  // --- 3. 긍정/부정 요구사항 (화면 양분할) ---
  const [positiveReq, setPositiveReq] = useState("");
  const [negativeReq, setNegativeReq] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      alert("여행 일정을 선택해주세요!");
      return;
    }

    try {
      // 우선순위 선택된 것만 배열로 변환
      const selectedPriorities = Object.keys(priorities).filter(key => priorities[key]);

      await addDoc(collection(db, "requests"), {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        nickname: currentUser.nickname || "익명",
        
        // 새로 추가된 필드들
        title: `${city} 여행 (${personnel}명)`, // 제목 자동 생성
        personnel: personnel,
        isMixedGender: isMixedGender,
        startDate: startDate.toLocaleDateString(),
        endDate: endDate.toLocaleDateString(),
        country: country,
        city: city,
        theme: theme,
        budget: budget * 10000, // 원 단위 저장
        priorities: selectedPriorities,
        positiveReq: positiveReq,
        negativeReq: negativeReq,
        
        createdAt: new Date(),
        role: currentUser.role || 'member'
      });

      alert("꼼꼼한 의뢰서가 등록되었습니다! 플래너들이 곧 확인합니다.");
      onCompleted(); 
    } catch (error) {
      console.error(error);
      alert("등록 실패: " + error.message);
    }
  };

  // 우선순위 체크박스 핸들러
  const handlePriorityChange = (e) => {
    setPriorities({ ...priorities, [e.target.name]: e.target.checked });
  };

  return (
    <div className="create-trip-container">
      <div className="create-trip-card">
        <div className="create-trip-header">
          <h2>📝 맞춤 여행 의뢰서</h2>
          <p style={{color: '#888', fontSize: '14px', marginTop: '5px'}}>플래너에게 당신의 취향을 자세히 알려주세요.</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          
          {/* Section 1: 최상단 기본 정보 */}
          <div className="section-title">1. 기본 여행 정보</div>
          
          <div className="input-row">
            {/* 1. 인원 & 혼성여부 */}
            <div className="input-group">
              <label className="label">인원 (명)</label>
              <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                <input 
                  type="number" min="1" max="50" 
                  value={personnel} onChange={(e)=>setPersonnel(e.target.value)}
                  className="input-field" style={{width: '60px'}}
                />
                <label style={{fontSize: '13px', display:'flex', alignItems:'center'}}>
                  <input 
                    type="checkbox" 
                    checked={isMixedGender} onChange={(e)=>setIsMixedGender(e.target.checked)} 
                  /> 혼성
                </label>
              </div>
            </div>

            {/* 2. 일정 (캘린더) */}
            <div className="input-group" style={{flex: 2}}>
              <label className="label">여행 일정</label>
              <DatePicker
                selectsRange={true}
                startDate={startDate}
                endDate={endDate}
                onChange={(update) => setDateRange(update)}
                dateFormat="yyyy.MM.dd"
                locale="ko"
                placeholderText="날짜를 선택하세요"
                className="input-field date-picker-custom"
              />
            </div>
          </div>

          {/* 3. 지역 (국가 -> 도시) */}
          <div className="input-row">
            <div className="input-group">
              <label className="label">국가</label>
              <select 
                value={country} 
                onChange={(e) => { setCountry(e.target.value); setCity(locations[e.target.value][0]); }} 
                className="input-field"
              >
                {Object.keys(locations).map(nation => (
                  <option key={nation} value={nation}>{nation}</option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label className="label">도시</label>
              <select 
                value={city} 
                onChange={(e) => setCity(e.target.value)} 
                className="input-field"
              >
                {locations[country].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <hr style={{margin: '30px 0', border: 'none', borderTop: '1px dashed #ddd'}} />

          {/* Section 2: 상세 조건 */}
          <div className="section-title">2. 상세 조건</div>

          <div className="input-row">
            {/* 4. 여행 테마 */}
            <div className="input-group">
              <label className="label">여행 테마</label>
              <input 
                type="text" placeholder="예: 힐링, 먹방, 액티비티" 
                value={theme} onChange={(e)=>setTheme(e.target.value)}
                className="input-field"
              />
            </div>

            {/* 5. 예산 (10만원 단위) */}
            <div className="input-group">
              <label className="label">1인당 예산: {budget}만원</label>
              <input 
                type="range" min="10" max="100" step="10" 
                value={budget} onChange={(e)=>setBudget(e.target.value)}
                style={{width: '100%', cursor: 'pointer'}}
              />
              <div style={{display:'flex', justifyContent:'space-between', fontSize:'12px', color:'#999'}}>
                <span>10만</span><span>50만</span><span>100만+</span>
              </div>
            </div>
          </div>

          {/* 6. 우선순위 */}
          <div className="input-group" style={{marginBottom: '20px'}}>
            <label className="label">가장 신경 쓰는 요소 (중복 가능)</label>
            <div className="priority-group">
              <label className="priority-label">
                <input type="checkbox" name="accommodation" checked={priorities.accommodation} onChange={handlePriorityChange} /> 
                🏨 숙소
              </label>
              <label className="priority-label">
                <input type="checkbox" name="food" checked={priorities.food} onChange={handlePriorityChange} /> 
                🍽️ 음식
              </label>
              <label className="priority-label">
                <input type="checkbox" name="transport" checked={priorities.transport} onChange={handlePriorityChange} /> 
                🚌 교통/이동
              </label>
            </div>
          </div>

          {/* Section 3: 호불호 분할 화면 */}
          <div className="section-title">3. 요청사항 (호불호)</div>
          
          <div className="split-container">
            {/* 긍정적 요구사항 */}
            <div className="split-box like-box">
              <div className="like-title">🙆‍♂️ 이건 꼭 해주세요! (Likes)</div>
              <textarea 
                placeholder="예: 오션뷰 숙소 필수, 하루 한 끼는 현지식, 아침엔 여유롭게..."
                value={positiveReq} onChange={(e)=>setPositiveReq(e.target.value)}
              />
            </div>

            {/* 부정적 요구사항 */}
            <div className="split-box hate-box">
              <div className="hate-title">🙅‍♂️ 이건 싫어요! (Dislikes)</div>
              <textarea 
                placeholder="예: 너무 많이 걷는 일정 X, 향신료 강한 음식 불호, 게스트하우스 X..."
                value={negativeReq} onChange={(e)=>setNegativeReq(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="submit-btn">
            의뢰서 등록하기
          </button>

        </form>
      </div>
    </div>
  );
}

export default CreateTrip;