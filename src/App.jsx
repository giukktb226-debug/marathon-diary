import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc } from 'firebase/firestore';

// =========================================================================
// 🚨 여기에 아까 복사해둔 본인의 firebaseConfig를 덮어쓰세요! 🚨
// =========================================================================
const firebaseConfig = {
  apiKey: "AIzaSyBWJ1xS7spDnZkpKZ-6HoI2f9g1TpidxKk",
  authDomain: "marathon-diary.firebaseapp.com",
  projectId: "marathon-diary",
  storageBucket: "marathon-diary.firebasestorage.app",
  messagingSenderId: "152474023952",
  appId: "1:152474023952:web:22fa6379bd6e927a87f295"
};

// 파이어베이스 초기화
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
// =========================================================================

// --- 아이콘들 ---
const Trophy = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>);
const ChevronLeft = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m15 18-6-6 6-6"/></svg>);
const ChevronRight = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m9 18 6-6-6-6"/></svg>);
const Flame = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>);
const Activity = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>);
const Footprints = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/></svg>);
const BarChart3 = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>);
// ----------------------------------------------------

const TARGET_DATE = new Date('2026-10-04');
const MONTHS = [6, 7, 8, 9, 10];
const YEAR = 2026;
const DAYS_OF_WEEK = ['월', '화', '수', '목', '금', '토', '일'];

const HOLIDAYS_2026 = {
  '2026-06-03': '지방선거',
  '2026-06-06': '현충일',
  '2026-08-15': '광복절',
  '2026-08-17': '대체휴일',
  '2026-09-24': '추석 연휴',
  '2026-09-25': '추석',
  '2026-09-26': '추석 연휴',
  '2026-09-28': '대체휴일',
  '2026-10-03': '개천절',
  '2026-10-05': '대체휴일',
  '2026-10-09': '한글날'
};

export default function App() {
  const [currentMonth, setCurrentMonth] = useState(6);
  const [records, setRecords] = useState({});
  const [dDay, setDDay] = useState(0);
  const [activeTab, setActiveTab] = useState('progress');

  useEffect(() => {
    // 1. Tailwind CSS 세팅
    if (!document.getElementById('tailwind-cdn')) {
      const script = document.createElement('script');
      script.id = 'tailwind-cdn';
      script.src = "https://cdn.tailwindcss.com";
      document.head.appendChild(script);
    }

    // 2. 파이어베이스 실시간 데이터 연동
    const unsub = onSnapshot(doc(db, 'marathon', 'records'), (docSnap) => {
      if (docSnap.exists()) {
        setRecords(docSnap.data()); 
      } else {
        setRecords({});
      }
    }, (error) => {
      console.error("실시간 연동 에러:", error);
    });

    // 3. D-Day 계산
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = TARGET_DATE.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    setDDay(diffDays);

    return () => unsub(); 
  }, []);

  const toggleRecord = async (dateStr, person) => {
    const currentDay = records[dateStr] || { dad: false, son: false };
    const newRecords = {
      ...records,
      [dateStr]: {
        ...currentDay,
        [person]: !currentDay[person],
      },
    };
    
    // 화면 즉시 업데이트
    setRecords(newRecords);

    // 파이어베이스 클라우드 저장
    try {
      await setDoc(doc(db, 'marathon', 'records'), newRecords);
    } catch (e) {
      console.error("데이터 저장 실패:", e);
    }
  };

  const getDaysInMonth = (year, month) => {
    return new Date(year, month, 0).getDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    let day = new Date(year, month - 1, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const generateCalendarDays = () => {
    const daysInMonth = getDaysInMonth(YEAR, currentMonth);
    const firstDay = getFirstDayOfMonth(YEAR, currentMonth);
    const days = [];
    for (let i = 0; i < firstDay; i++) { days.push(null); }
    for (let i = 1; i <= daysInMonth; i++) { days.push(i); }
    return days;
  };

  const days = generateCalendarDays();
  const daysInMonthCount = getDaysInMonth(YEAR, currentMonth);
  const currentMonthPrefix = `${YEAR}-${String(currentMonth).padStart(2, '0')}`;

  let redDaysCount = 0;
  let weekdayCount = 0;

  const stats = Object.entries(records).reduce(
    (acc, [date, data]) => {
      if (date.startsWith(currentMonthPrefix)) {
        if (data.dad) acc.dad++;
        if (data.son) acc.son++;
        
        const dateObj = new Date(date);
        const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
        const isRedDay = isWeekend || HOLIDAYS_2026[date];
        
        if (isRedDay) {
          if (data.dad) acc.dadRunning++;
          if (data.son) acc.sonRunning++;
        } else {
          if (data.dad) acc.dadWorkout++;
          if (data.son) acc.sonWorkout++;
        }
      }
      return acc;
    },
    { dad: 0, son: 0, dadRunning: 0, sonRunning: 0, dadWorkout: 0, sonWorkout: 0 }
  );

  for (let i = 1; i <= daysInMonthCount; i++) {
    const dateStr = `${YEAR}-${String(currentMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    const dateObj = new Date(dateStr);
    const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
    if (isWeekend || HOLIDAYS_2026[dateStr]) { redDaysCount++; } else { weekdayCount++; }
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen border-x border-gray-100 pb-10 shadow-lg" style={{ fontFamily: "'Noto Sans KR', sans-serif" }}>
      <style>
        {`@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap');`}
      </style>

      {/* Top Nav */}
      <div className="flex items-center justify-between px-4 pt-12 pb-4 border-b border-gray-200">
        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden shadow-inner">
          <span className="text-xl">👨‍👦</span>
        </div>
        <h1 className="text-lg font-bold text-gray-900">우리들의 기록</h1>
        <div className="w-8 h-8 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-gray-800 rounded-full flex items-center justify-center">
            <div className="w-3 h-3 bg-gray-800 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('progress')}
          className={`flex-1 py-3 text-center transition-colors ${activeTab === 'progress' ? 'border-b-2 border-[#fc4c02] text-gray-900 font-bold' : 'text-gray-400 font-medium hover:bg-gray-50'}`}
        >
          진행 상황
        </button>
        <button 
          onClick={() => setActiveTab('activities')}
          className={`flex-1 py-3 text-center transition-colors ${activeTab === 'activities' ? 'border-b-2 border-[#fc4c02] text-gray-900 font-bold' : 'text-gray-400 font-medium hover:bg-gray-50'}`}
        >
          활동 (통계)
        </button>
      </div>

      {/* D-Day Card */}
      <div className="p-4 bg-orange-50 mb-2 rounded-b-2xl shadow-sm mx-2 mt-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-orange-800 font-bold text-lg tracking-tight">파주북시티아트마라톤</h2>
            <p className="text-orange-600 text-sm flex items-center gap-1 mt-1 font-medium">
              <Trophy size={14} /> 2026년 10월 4일
            </p>
          </div>
          <div className="bg-[#fc4c02] text-white px-4 py-2 rounded-xl shadow font-bold text-lg">
            D-{dDay > 0 ? dDay : 'Day'}
          </div>
        </div>
      </div>

      {/* Month Selector */}
      <div className="flex items-center justify-between px-4 py-4">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{currentMonth}월 2026</h2>
        <div className="flex gap-2">
          <button onClick={() => setCurrentMonth(prev => Math.max(MONTHS[0], prev - 1))} disabled={currentMonth === MONTHS[0]} className="p-2 border border-gray-200 rounded-full disabled:opacity-30 hover:bg-gray-50 transition-colors"><ChevronLeft size={20} /></button>
          <button onClick={() => setCurrentMonth(prev => Math.min(MONTHS[MONTHS.length - 1], prev + 1))} disabled={currentMonth === MONTHS[MONTHS.length - 1]} className="p-2 border border-gray-200 rounded-full disabled:opacity-30 hover:bg-gray-50 transition-colors"><ChevronRight size={20} /></button>
        </div>
      </div>

      {/* Main Content */}
      {activeTab === 'progress' ? (
        <div className="animate-in fade-in duration-300">
          <div className="flex px-4 mb-6 gap-8">
            <div>
              <p className="text-xs text-gray-500 mb-1 font-medium">아빠 운동 횟수</p>
              <p className="text-xl font-bold text-gray-900 flex items-center gap-1">{stats.dad} <span className="text-sm font-normal text-gray-500">/ {daysInMonthCount}일</span></p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1 font-medium">아들 운동 횟수</p>
              <p className="text-xl font-bold text-gray-900 flex items-center gap-1">{stats.son} <span className="text-sm font-normal text-gray-500">/ {daysInMonthCount}일</span></p>
            </div>
          </div>

          <div className="px-3">
            {/* 요일 헤더 */}
            <div className="grid grid-cols-7 mb-2 gap-1.5">
              {DAYS_OF_WEEK.map((day, idx) => (<div key={day} className={`text-center text-xs font-bold ${idx >= 5 ? 'text-red-400' : 'text-gray-400'}`}>{day}</div>))}
            </div>
            
            {/* 달력 날짜 블록들 */}
            <div className="grid grid-cols-7 gap-y-2 gap-x-1.5">
              {days.map((day, index) => {
                if (!day) return <div key={`empty-${index}`} />;
                const dateStr = `${YEAR}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const record = records[dateStr] || { dad: false, son: false };
                const isWeekend = (index % 7) >= 5;
                const isTargetDate = currentMonth === 10 && day === 4;
                const holidayName = HOLIDAYS_2026[dateStr];
                const isRedDay = isWeekend || holidayName;

                return (
                  <div key={dateStr} className={`flex flex-col items-center justify-start p-1.5 rounded-xl border shadow-sm transition-colors ${isTargetDate ? 'bg-orange-50 border-orange-400 ring-1 ring-orange-400' : isRedDay ? 'bg-red-50/20 border-red-100' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
                    
                    {/* 날짜 및 휴일 텍스트 */}
                    <div className="flex flex-col items-center w-full mb-1">
                      <span className={`text-sm font-bold ${isTargetDate ? 'text-orange-600' : isRedDay ? 'text-red-500' : 'text-gray-700'}`}>{day}</span>
                      {holidayName ? (
                        <span className="text-[9px] text-red-500 leading-tight font-medium truncate w-full text-center mt-0.5">{holidayName}</span>
                      ) : (
                        <span className="h-[13.5px] mt-0.5"></span> // 줄 맞춤용 빈 공간
                      )}
                    </div>
                    
                    {/* 아빠, 아들 체크 버튼 (구별 명확하게 변경) */}
                    <div className="flex flex-col w-full gap-1 mt-auto">
                      <button 
                        onClick={() => toggleRecord(dateStr, 'dad')} 
                        className={`flex items-center justify-center w-full py-[3px] border text-[11px] font-bold transition-all shadow-sm ${record.dad ? 'bg-[#fc4c02] text-white border-[#fc4c02] rounded-md transform scale-105' : 'bg-gray-50 text-gray-400 border-gray-200 rounded-md hover:bg-gray-100'}`}
                        title="아빠 체크"
                      >
                        아빠
                      </button>
                      <button 
                        onClick={() => toggleRecord(dateStr, 'son')} 
                        className={`flex items-center justify-center w-full py-[3px] border text-[11px] font-bold transition-all shadow-sm ${record.son ? 'bg-blue-500 text-white border-blue-500 rounded-full transform scale-105' : 'bg-gray-50 text-gray-400 border-gray-200 rounded-full hover:bg-gray-100'}`}
                        title="아들 체크"
                      >
                        아들
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

          {/* 이용 안내 레전드 업데이트 */}
          <div className="mx-4 mt-8 bg-gray-50 rounded-2xl p-4 border border-gray-100 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2"><Flame size={16} className="text-[#fc4c02]" /> 이용 안내</h3>
            <ul className="text-xs text-gray-600 space-y-3">
              <li className="flex items-start gap-2"><Activity size={14} className="text-gray-400 mt-0.5" /> <div><strong className="text-gray-800">평일:</strong> <p className="mt-1 text-gray-500">👨 아빠: 러닝, 스트레칭</p><p className="mt-0.5 text-gray-500">👦 아들: 유도, 스트레칭</p></div></li>
              <li className="flex items-center gap-2"><Footprints size={14} className="text-gray-400" /><span><strong className="text-gray-800">주말 및 공휴일:</strong> 실전 러닝 (공원, 트랙)</span></li>
              <li className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-200">
                <div className="px-2 py-0.5 rounded-md bg-[#fc4c02] text-white font-bold text-[10px]">아빠</div>
                <span><strong className="text-gray-800">주황색 네모:</strong> 아빠 완료!</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="px-2 py-0.5 rounded-full bg-blue-500 text-white font-bold text-[10px]">아들</div>
                <span><strong className="text-gray-800">파란색 둥근 테두리:</strong> 아들 완료!</span>
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="animate-in fade-in duration-300 px-4">
          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><BarChart3 size={20} className="text-gray-700" />{currentMonth}월 달성률</h3>
            <div className="mb-5">
              <div className="flex justify-between text-sm mb-1"><span className="font-bold text-gray-800">아빠 👨</span><span className="font-bold text-[#fc4c02]">{Math.round((stats.dad / daysInMonthCount) * 100)}%</span></div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner"><div className="bg-[#fc4c02] h-3 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(stats.dad / daysInMonthCount) * 100}%` }}></div></div>
            </div>
            <div className="mb-2">
              <div className="flex justify-between text-sm mb-1"><span className="font-bold text-gray-800">아들 👦</span><span className="font-bold text-blue-500">{Math.round((stats.son / daysInMonthCount) * 100)}%</span></div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner"><div className="bg-blue-500 h-3 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(stats.son / daysInMonthCount) * 100}%` }}></div></div>
            </div>
          </div>

          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-4 text-center border-b border-gray-100 pb-3">운동 유형별 분석</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-orange-50 rounded-xl p-3 text-center">
                <div className="flex justify-center mb-1"><Footprints size={16} className="text-orange-500" /></div>
                <h4 className="text-xs font-bold text-gray-700 mb-2">러닝 (휴일)</h4>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between items-center bg-white px-2 py-1 rounded-md shadow-sm"><span className="text-gray-500 text-xs">아빠</span><span className="font-bold text-orange-600">{stats.dadRunning}<span className="text-[10px] text-gray-400 font-normal"> /{redDaysCount}</span></span></div>
                  <div className="flex justify-between items-center bg-white px-2 py-1 rounded-md shadow-sm"><span className="text-gray-500 text-xs">아들</span><span className="font-bold text-orange-600">{stats.sonRunning}<span className="text-[10px] text-gray-400 font-normal"> /{redDaysCount}</span></span></div>
                </div>
              </div>
              <div className="bg-blue-50 rounded-xl p-3 text-center">
                <div className="flex justify-center mb-1"><Activity size={16} className="text-blue-500" /></div>
                <h4 className="text-xs font-bold text-gray-700 mb-2">보강 운동 (평일)</h4>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between items-center bg-white px-2 py-1 rounded-md shadow-sm"><span className="text-gray-500 text-xs">아빠</span><span className="font-bold text-blue-600">{stats.dadWorkout}<span className="text-[10px] text-gray-400 font-normal"> /{weekdayCount}</span></span></div>
                  <div className="flex justify-between items-center bg-white px-2 py-1 rounded-md shadow-sm"><span className="text-gray-500 text-xs">아들</span><span className="font-bold text-blue-600">{stats.sonWorkout}<span className="text-[10px] text-gray-400 font-normal"> /{weekdayCount}</span></span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}