import React, { useState } from 'react';
import { db } from '../firebase'; 
import { collection, addDoc } from "firebase/firestore";

import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css"; 
import ko from 'date-fns/locale/ko'; 
registerLocale('ko', ko);

const LOCATION_DATA = {
  "국내": {
    "서울": ["강남", "홍대", "명동", "성수", "그 외"],
    "경기도": ["가평", "수원", "용인", "파주", "양평", "그 외"],
    "강원도": ["강릉", "속초", "양양", "춘천", "평창", "그 외"],
    "경상북도": ["경주", "포항", "안동", "울릉도", "문경", "그 외"],
    "경상남도": ["부산", "통영", "거제", "남해", "진주", "그 외"],
    "전라북도": ["전주", "군산", "남원", "부안", "무주", "그 외"],
    "전라남도": ["여수", "순천", "목포", "담양", "보성", "그 외"],
    "충청북도": ["단양", "제천", "충주", "청주", "보은", "그 외"],
    "충청남도": ["태안", "보령", "공주", "부여", "천안", "그 외"],
    "제주도": ["제주시", "서귀포", "우도", "성산/구좌", "애월/한림", "그 외"],
    "광역시": ["부산", "인천", "대구", "광주", "대전", "울산"]
  },
  "해외": {
    "아시아": ["일본", "중국", "태국", "베트남", "인도네시아", "그 외"],
    "유럽": ["프랑스", "영국", "이탈리아", "스위스", "스페인", "그 외"],
    "북아메리카": ["미국", "캐나다", "멕시코", "그 외"],
    "남아메리카": ["페루", "볼리비아", "브라질", "아르헨티나", "칠레", "그 외"],
    "오세아니아": ["호주", "뉴질랜드", "괌/사이판", "그 외"],
    "아프리카": ["이집트", "모로코", "남아공", "케냐", "탄자니아", "그 외"],
  }
};

const THEME_OPTIONS = [
  { value: "힐링", label: "🌿 힐링 (해변/산/공원/호캉스 등)" },
  { value: "맛집", label: "🍽️ 맛집 (미슐랭/지역 특색 등)" },
  { value: "역사", label: "🏯 역사 탐방 (박물관/고궁 등)" },
  { value: "문화", label: "🎭 문화 예술 (미술관/콘서트/체험장 등)" },
  { value: "액티비티", label: "🎢 액티비티 (테마파크/스키/서핑 등)" },
  { value: "쇼핑", label: "🛍️ 쇼핑 (패션/미용 등)" }
];

const PRIORITY_OPTIONS = ["숙소 퀄리티", "숙소 가성비", "맛집/카페", "교통/이동", "관광/사진", "액티비티", "쇼핑", "휴식"];

function CreateTrip({ currentUser, onCompleted }) {
  const [customTitle, setCustomTitle] = useState("");
  const [useDefaultTitle, setUseDefaultTitle] = useState(false);

  const [maleCount, setMaleCount] = useState(1);
  const [femaleCount, setFemaleCount] = useState(1);
  
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;

  const [locStep1, setLocStep1] = useState("국내");
  const [locStep2, setLocStep2] = useState("제주도");
  const [locStep3, setLocStep3] = useState("제주시");

  const [theme, setTheme] = useState("힐링");
  const [budget, setBudget] = useState(30);

  const [rank1, setRank1] = useState("");
  const [rank2, setRank2] = useState("");
  const [rank3, setRank3] = useState("");

  const [positiveReq, setPositiveReq] = useState("");
  const [negativeReq, setNegativeReq] = useState("");

  const totalCount = parseInt(maleCount) + parseInt(femaleCount);
  const getCountOptions = () => Array.from({length: 6}, (_, i) => i);

  const getDefaultTitle = () => `${locStep3} 여행 (${totalCount}명)`;

  const handleStep1Change = (e) => {
    const newVal = e.target.value;
    setLocStep1(newVal);
    const firstRegion = Object.keys(LOCATION_DATA[newVal])[0];
    setLocStep2(firstRegion);
    setLocStep3(LOCATION_DATA[newVal][firstRegion][0]);
  };

  const handleStep2Change = (e) => {
    const newVal = e.target.value;
    setLocStep2(newVal);
    setLocStep3(LOCATION_DATA[locStep1][newVal][0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let finalTitle = customTitle;
    if (useDefaultTitle) {
      finalTitle = getDefaultTitle();
    } else {
      if (!finalTitle.trim()) return alert("여행 제목을 입력해주세요!");
    }

    if (totalCount === 0) return alert("최소 1명 이상의 인원을 선택해주세요.");
    if (!startDate || !endDate) return alert("여행 일정을 선택해주세요!");
    if (!rank1 || !rank2 || !rank3) return alert("우선순위를 모두 선택해주세요.");
    if (rank1 === rank2 || rank1 === rank3 || rank2 === rank3) return alert("우선순위는 서로 달라야 합니다.");

    try {
      const isMixed = (maleCount > 0 && femaleCount > 0);
      const personnelString = `총 ${totalCount}명 (남 ${maleCount}, 여 ${femaleCount})`;

      await addDoc(collection(db, "requests"), {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        nickname: currentUser.nickname || "익명",
        
        title: finalTitle,
        
        personnel: personnelString,
        maleCount: maleCount,
        femaleCount: femaleCount,
        isMixedGender: isMixed,
        startDate: startDate.toLocaleDateString(),
        endDate: endDate.toLocaleDateString(),
        location: { category: locStep1, region: locStep2, city: locStep3 },
        theme: theme,
        budget: budget * 10000,
        priorities: [rank1, rank2, rank3],
        positiveReq: positiveReq,
        negativeReq: negativeReq,
        createdAt: new Date(),
        role: currentUser.role || 'member'
      });
      alert("맞춤 여행 의뢰서가 등록되었습니다!");
      onCompleted(); 
    } catch (error) {
      console.error(error);
      alert("등록 실패: " + error.message);
    }
  };

  return (
    <div className="create-trip-container">
      <div className="create-trip-card">
        <div className="create-trip-header">
          <h2>📝 맞춤 여행 의뢰서</h2>
          <p>상세하게 적어주실수록 딱 맞는 플랜을 받을 수 있어요.</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          
          <div className="section-title" style={{ marginTop: 0 }}>0. 여행 제목</div>
          <div className="input-group" style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="나만의 여행 제목을 입력하세요 (예: 힐링 제주 여행)"
                value={useDefaultTitle ? getDefaultTitle() : customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                disabled={useDefaultTitle}
                style={{ flex: 1, backgroundColor: useDefaultTitle ? '#f0f0f0' : '#fff' }}
              />
              {/* ★ 수정된 부분: style={{ fontWeight: 'bold' }} 제거하고 깔끔하게 */}
              <label className="checkbox-label" style={{ fontSize: '14px', color: '#333' }}>
                <input 
                  type="checkbox" 
                  checked={useDefaultTitle} 
                  onChange={(e) => setUseDefaultTitle(e.target.checked)} 
                /> 
                기본 제목 사용
              </label>
            </div>
          </div>
          
          <div className="section-title">1. 누구와 언제 가시나요?</div>
          
          <div className="input-row input-row-start">
            <div className="input-group">
              <label className="label">인원 구성</label>
              <div className="gender-row">
                <div className="gender-col">
                  <div className="sub-label">남자</div>
                  <select 
                    className="input-field" 
                    value={maleCount} 
                    onChange={(e)=>setMaleCount(parseInt(e.target.value))}
                  >
                    {getCountOptions().map(num => (
                      <option key={`m-${num}`} value={num}>{num}명</option>
                    ))}
                  </select>
                </div>

                <div className="gender-col">
                  <div className="sub-label">여자</div>
                  <select 
                    className="input-field" 
                    value={femaleCount} 
                    onChange={(e)=>setFemaleCount(parseInt(e.target.value))}
                  >
                    {getCountOptions().map(num => (
                      <option key={`f-${num}`} value={num}>{num}명</option>
                    ))}
                  </select>
                </div>

                <div className="gender-col-small">
                  <div className="sub-label">합계</div>
                  <div className="total-display">
                    총 {totalCount}명
                  </div>
                </div>
              </div>
            </div>

            <div className="input-group flex-2">
              <label className="label">여행 일정</label>
              <div className="label-spacer"></div> 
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

          <div className="section-title">2. 어디로 떠나시나요?</div>
          <div className="input-row mobile-col">
            <div className="input-group">
              <label className="label">국내/해외</label>
              <select className="input-field" value={locStep1} onChange={handleStep1Change}>
                <option value="국내">🇰🇷 국내 여행</option>
                <option value="해외">✈️ 해외 여행</option>
              </select>
            </div>
            <div className="input-group">
              <label className="label">대분류</label>
              <select className="input-field" value={locStep2} onChange={handleStep2Change}>
                {Object.keys(LOCATION_DATA[locStep1]).map(reg => (
                  <option key={reg} value={reg}>{reg}</option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label className="label">소분류</label>
              <select className="input-field" value={locStep3} onChange={(e)=>setLocStep3(e.target.value)}>
                {LOCATION_DATA[locStep1][locStep2].map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
          </div>

          <hr className="divider" />

          <div className="section-title">3. 여행 스타일 & 예산</div>
          <div className="input-row">
            <div className="input-group flex-1-5">
              <label className="label">여행 테마</label>
              <select className="input-field" value={theme} onChange={(e)=>setTheme(e.target.value)}>
                {THEME_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="input-group flex-1">
              <label className="label">1인 예산: {budget}만원</label>
              <input 
                type="range" min="10" max="200" step="10" 
                value={budget} onChange={(e)=>setBudget(e.target.value)}
                className="budget-slider"
              />
            </div>
          </div>

          <div className="section-title">4. 여행 우선 순위 (중복 불가)</div>
          <div className="rank-container">
            {[1, 2, 3].map((num) => (
              <div key={num} className="rank-box">
                <span className={`rank-badge rank-${num}`}>{num}순위</span>
                <select 
                  className="input-field"
                  value={num === 1 ? rank1 : num === 2 ? rank2 : rank3}
                  onChange={(e) => {
                    const val = e.target.value;
                    if(num === 1) setRank1(val);
                    else if(num === 2) setRank2(val);
                    else setRank3(val);
                  }}
                >
                  <option value="">선택</option>
                  {PRIORITY_OPTIONS.map(opt => (
                    <option key={opt} value={opt} 
                      disabled={(num !== 1 && rank1 === opt) || (num !== 2 && rank2 === opt) || (num !== 3 && rank3 === opt)}
                    >
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="section-title mt-30">5. 요청사항</div>
          <div className="split-container">
            <div className="split-box like-box">
              <div className="like-title">🙆‍♂️ 이건 꼭 해주세요!</div>
              <textarea placeholder="오션뷰 숙소, 현지 맛집, 여유로운 일정..." value={positiveReq} onChange={(e)=>setPositiveReq(e.target.value)} />
            </div>
            <div className="split-box hate-box">
              <div className="hate-title">🙅‍♂️ 이건 싫어요!</div>
              <textarea placeholder="너무 많이 걷기, 향신료, 게스트하우스..." value={negativeReq} onChange={(e)=>setNegativeReq(e.target.value)} />
            </div>
          </div>

          <button type="submit" className="submit-btn">의뢰서 등록하기</button>

        </form>
      </div>
    </div>
  );
}

export default CreateTrip;