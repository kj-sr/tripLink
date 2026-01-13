import React, { useState, useEffect } from 'react';
import { db } from '../firebase'; 
import { collection, addDoc } from "firebase/firestore";

function CreateProposal({ targetTrip, currentUser, onCompleted, onCancel }) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState(0);
  
  const [bookings, setBookings] = useState({
    accommodation: "", transport: "", activity: "", etc: ""
  });

  // 변경점: dailyPlans는 이제 '하루' 안에 '여러 시간대 일정'을 가집니다.
  // 구조: [ [ {time: '10:00', content: ''}, ... ], [ ... ] ]
  const [dailyPlans, setDailyPlans] = useState([]);
  const [currentDayIndex, setCurrentDayIndex] = useState(0);

  // 30분 단위 시간 옵션 생성 함수
  const generateTimeOptions = () => {
    const times = [];
    for (let i = 0; i < 24; i++) {
      const hour = i.toString().padStart(2, '0');
      times.push(`${hour}:00`);
      times.push(`${hour}:30`);
    }
    return times;
  };
  const timeOptions = generateTimeOptions();

  useEffect(() => {
    if (targetTrip) {
      const start = new Date(targetTrip.startDate);
      const end = new Date(targetTrip.endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      // 초기값: 날짜 수만큼 배열 생성, 각 날짜에는 기본 일정 1개 포함
      if (dailyPlans.length === 0) {
        setDailyPlans(
          Array(diffDays).fill(null).map(() => [{ time: '09:00', content: '' }])
        );
      }
    }
  }, [targetTrip]);

  const handleBookingChange = (field, value) => {
    setBookings(prev => ({ ...prev, [field]: value }));
  };

  // 상세 일정 변경 핸들러 (시간 또는 내용 수정)
  const handleScheduleChange = (dayIndex, scheduleIndex, field, value) => {
    const newPlans = [...dailyPlans];
    newPlans[dayIndex][scheduleIndex][field] = value;
    setDailyPlans(newPlans);
  };

  // 일정 추가 핸들러
  const addScheduleItem = (dayIndex) => {
    const newPlans = [...dailyPlans];
    newPlans[dayIndex].push({ time: '12:00', content: '' });
    setDailyPlans(newPlans);
  };

  // 일정 삭제 핸들러
  const removeScheduleItem = (dayIndex, scheduleIndex) => {
    const newPlans = [...dailyPlans];
    if (newPlans[dayIndex].length > 1) {
      newPlans[dayIndex].splice(scheduleIndex, 1);
      setDailyPlans(newPlans);
    }
  };

  const handlePrevDay = () => setCurrentDayIndex(prev => Math.max(0, prev - 1));
  const handleNextDay = () => setCurrentDayIndex(prev => Math.min(dailyPlans.length - 1, prev + 1));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return alert("제안 제목을 입력해주세요.");
    
    // 유효성 검사 로직 수정 (구조 변경 반영)
    const hasBookings = Object.values(bookings).some(val => val.trim() !== "");
    const hasPlans = dailyPlans.some(day => day.some(item => item.content.trim() !== ""));
    
    if (!hasBookings && !hasPlans) return alert("내용을 최소 하나 이상 작성해주세요.");

    if (!window.confirm("이대로 제안서를 보내시겠습니까?")) return;

    try {
      await addDoc(collection(db, "proposals"), {
        requestId: targetTrip.id, 
        requestTitle: targetTrip.title,
        travelerId: targetTrip.userId, 
        proposerId: currentUser.uid,
        proposerNickname: currentUser.nickname || "익명 플래너",
        title: title,
        price: parseInt(price),
        bookings: bookings,
        dailyPlans: dailyPlans, // 객체 배열 형태로 저장됨
        status: 'sent', 
        createdAt: new Date()
      });
      alert("제안서를 성공적으로 보냈습니다! 🚀");
      onCompleted(); 
    } catch (error) {
      console.error(error);
      alert("전송 실패: " + error.message);
    }
  };

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
  };

  return (
    <div className="proposal-container">
      {/* 여행자 요청 요약 */}
      <div className="request-summary-card">
        <h3>💁‍♂️ 여행자 요청 정보</h3>
        <div className="summary-list">
          <div className="summary-row">
            <span className="label-inline">기본 정보</span>
            <div className="value-inline">
              <span className="highlight">📍 {targetTrip.location.city}</span>
              <span className="divider">|</span>
              <span>👥 남{targetTrip.maleCount}, 여{targetTrip.femaleCount}</span>
              <span className="divider">|</span>
              <span>📅 {formatDate(targetTrip.startDate)} ~ {formatDate(targetTrip.endDate)}</span>
            </div>
          </div>
          <div className="summary-row">
            <span className="label-inline">스타일 & 예산</span>
            <div className="value-inline">
              <span>🎨 {targetTrip.theme} <small style={{color:'#888'}}>({targetTrip.priorities.join(', ')})</small></span>
              <span className="divider">|</span>
              <span className="highlight">💰 {Math.floor(targetTrip.budget / 10000)}만원</span>
            </div>
          </div>
        </div>
      </div>

      <hr className="divider" />

      <h2 className="section-title">✨ 나의 제안서 작성</h2>
      
      {/* 1. 수정 요청 반영: Tip 문구 간소화 */}
      <div className="tip-box">
        💡 <strong>Tip:</strong> 숨기고 싶은 업체명이나 정보는 <strong>|구분자|</strong>로 감싸주세요. (예: | 신라호텔 |)
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="input-row">
          <div className="input-group flex-2">
            <label className="label">제안 제목</label>
            <input 
              type="text" className="input-field" 
              placeholder="예: 20대 커플을 위한 감성 힐링 코스" 
              value={title} onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="input-group flex-1">
            <label className="label">제안서 가격 (열람료)</label>
            <input 
              type="number" className="input-field" 
              placeholder="0" 
              value={price} onChange={(e) => setPrice(e.target.value)}
            />
          </div>
        </div>

        <div className="section-subtitle">📌 필수 예약 제안</div>
        <div className="booking-grid">
          {/* 예약 항목들 (기존 유지) */}
          <div className="booking-item">
            <label>🏨 숙소 추천</label>
            <input 
              type="text" className="input-field" placeholder="예: OO호텔 오션뷰"
              value={bookings.accommodation} 
              onChange={(e) => handleBookingChange('accommodation', e.target.value)}
            />
          </div>
          <div className="booking-item">
            <label>✈️ 항공/교통</label>
            <input 
              type="text" className="input-field" placeholder="예: OO항공 10:00 출발"
              value={bookings.transport} 
              onChange={(e) => handleBookingChange('transport', e.target.value)}
            />
          </div>
          <div className="booking-item">
            <label>🎟️ 입장권/투어</label>
            <input 
              type="text" className="input-field" placeholder="예: OOOO 투어"
              value={bookings.activity} 
              onChange={(e) => handleBookingChange('activity', e.target.value)}
            />
          </div>
          <div className="booking-item">
            <label>🎸 기타 준비물</label>
            <input 
              type="text" className="input-field" placeholder="예: 수영복, eSim"
              value={bookings.etc} 
              onChange={(e) => handleBookingChange('etc', e.target.value)}
            />
          </div>
        </div>

        {/* 3. 수정 요청 반영: 상세 일정 (시간 선택 기능) */}
        <div className="section-subtitle" style={{marginTop:'30px'}}>🗓️ 상세 일정 ({dailyPlans.length}일)</div>
        
        <div className="daily-plan-slider">
          <button type="button" className="slider-btn prev" onClick={handlePrevDay} disabled={currentDayIndex === 0}>‹</button>

          <div className="day-card">
            <div className="day-card-header">
              <span className="day-badge">Day {currentDayIndex + 1}</span>
              <span className="day-date">
                {(() => {
                  const d = new Date(targetTrip.startDate);
                  d.setDate(d.getDate() + currentDayIndex);
                  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
                })()}
              </span>
            </div>
            
            {/* 일정 리스트 영역 */}
            <div className="schedule-list">
              {dailyPlans[currentDayIndex] && dailyPlans[currentDayIndex].map((plan, idx) => (
                <div key={idx} className="schedule-row">
                  <select 
                    className="time-select"
                    value={plan.time}
                    onChange={(e) => handleScheduleChange(currentDayIndex, idx, 'time', e.target.value)}
                  >
                    {timeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <input 
                    type="text" 
                    className="input-field schedule-input"
                    placeholder="예: 00맛집 점심 식사"
                    value={plan.content}
                    onChange={(e) => handleScheduleChange(currentDayIndex, idx, 'content', e.target.value)}
                  />
                  <button 
                    type="button" 
                    className="remove-row-btn"
                    onClick={() => removeScheduleItem(currentDayIndex, idx)}
                    title="삭제"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button 
                type="button" 
                className="add-row-btn"
                onClick={() => addScheduleItem(currentDayIndex)}
              >
                + 일정 추가
              </button>
            </div>
            
            <div className="day-card-footer">
              {currentDayIndex + 1} / {dailyPlans.length}
            </div>
          </div>

          <button type="button" className="slider-btn next" onClick={handleNextDay} disabled={currentDayIndex === dailyPlans.length - 1}>›</button>
        </div>

        {/* 2. 수정 요청 반영: 버튼 세로 길이 통일 */}
        <div className="btn-group-equal">
          <button type="button" className="btn-equal cancel" onClick={onCancel}>취소</button>
          <button type="submit" className="btn-equal submit">제안서 보내기</button>
        </div>
      </form>
    </div>
  );
}

export default CreateProposal;