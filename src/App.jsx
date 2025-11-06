import React, { useState, useEffect, useMemo } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { initFirebase } from './firebase/init';
import { formatLocalYYYYMMDD, getTodayString } from './utils/date';
import LoadingSpinner from './components/LoadingSpinner';
import DayCell from './components/DayCell';
import StatusToolbar from './components/StatusToolbar';
import SummaryFooter from './components/SummaryFooter';

export default function App() {
  // All state declarations
  const [error, setError] = useState(null);
  const [db, setDb] = useState(null);
  const [userId, setUserId] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState();

  const todayString = useMemo(() => getTodayString(), []);
  const attendanceCounts = useMemo(() => {
    let office = 0, wfh = 0, leave = 0;
    for (const v of attendanceData.values()) {
      if (v === 'office') office++;
      else if (v === 'wfh') wfh++;
      else if (v === 'leave') leave++;
    }
    return { office, wfh, leave };
  }, [attendanceData]);

  // Calendar data calculations
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Firebase initialization
  useEffect(() => {
    const initialize = async () => {
      try {
        const { auth, db } = await initFirebase();
        setDb(db);
        setUserId(auth.currentUser?.uid);
        setError(null);
      } catch (err) {
        console.error('Failed to initialize:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, []);

  // Firestore single source of truth
  useEffect(() => {
    if (!db || !userId) return;

    const userRef = doc(db, 'attendance', userId);
    return onSnapshot(
      userRef,
      (doc) => {
        if (!doc.exists()) {
          setAttendanceData(new Map());
          return;
        }
        // Convert Firestore data to Map
        const data = doc.data().records || {};
        setAttendanceData(new Map(Object.entries(data)));
      }
    );
  }, [db, userId]);

  // Event handlers
  const handleDayClick = async (day) => {
    if (!db || !userId || !day || selectedStatus === undefined) return;

    const dateStr = formatLocalYYYYMMDD(new Date(currentYear, currentMonth, day));
    const userRef = doc(db, 'attendance', userId);

    try {
      // Store records in a nested object
      await setDoc(userRef, {
        records: {
          [dateStr]: selectedStatus || null
        }
      }, { merge: true });
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  // Render loading state
  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Render error state
  if (error) {
    return (
      <div className="error-container">
        <h2>Failed to initialize app</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  // Main render
  return (
    <div className="app-container">
      <div className="calendar-widget">
        <StatusToolbar 
          selectedStatus={selectedStatus}
          onStatusSelect={setSelectedStatus}
        />
        
        {/* Calendar header */}
        <div className="calendar-header">
          <button onClick={() => setCurrentDate(new Date(currentYear, currentMonth - 1, 1))}>&lt;</button>
          <h2>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
          <button onClick={() => setCurrentDate(new Date(currentYear, currentMonth + 1, 1))}>&gt;</button>
        </div>

        {/* Calendar grid */}
        <div className="calendar-body">
          <div className="week-days">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => 
              <div key={day}>{day}</div>
            )}
          </div>

          <div className="days-grid">
            {Array(firstDayOfMonth).fill(null).concat(Array.from({ length: daysInMonth }, (_, i) => i + 1))
              .map((day, index) => {
                const dateStr = day ? 
                  formatLocalYYYYMMDD(new Date(currentYear, currentMonth, day)) : 
                  null;
                return (
                  <DayCell 
                    key={index}
                    day={day}
                    status={dateStr ? attendanceData.get(dateStr) : null}
                    isToday={dateStr === todayString}
                    onClick={() => day && handleDayClick(day)}
                  />
                );
              })}
          </div>
        </div>

        <SummaryFooter 
          attendanceCounts={attendanceCounts}
          userId={userId}
        />
      </div>
    </div>
  );
}
