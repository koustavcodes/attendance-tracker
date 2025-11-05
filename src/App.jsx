import React, { useState, useEffect, useMemo } from 'react';
import { doc, collection, query, onSnapshot, setDoc, deleteDoc } from 'firebase/firestore';
import { initFirebase } from './firebase/init';
import { toISOString, getTodayString } from './utils/date';
import LoadingSpinner from './components/LoadingSpinner';
import DayCell from './components/DayCell';
import SummaryFooter from './components/SummaryFooter';
import { STATUS_CYCLE } from './constants';

export default function App() {
  const [db, setDb] = useState(null);
  const [userId, setUserId] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState(new Map());
  const [pendingUpdates, setPendingUpdates] = useState(new Map()); // Added missing state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const todayString = useMemo(() => getTodayString(), []);

  // Firebase initialization
  useEffect(() => {
    const initialize = async () => {
      try {
        const { db, user } = await initFirebase();
        setDb(db);
        setUserId(user.uid);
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

  // Load attendance data
  useEffect(() => {
    if (!db || !userId) return;

    try {
      const q = query(collection(db, `attendance/${userId}/records`));
      return onSnapshot(q, (snapshot) => {
        const data = new Map();
        snapshot.forEach(doc => {
          // Only update if there's no pending update
          if (!pendingUpdates.has(doc.id)) {
            data.set(doc.id, doc.data().status);
          }
        });
        
        // Merge pending updates
        pendingUpdates.forEach((status, date) => {
          if (status === null) {
            data.delete(date);
          } else {
            data.set(date, status);
          }
        });
        
        setAttendanceData(data);
      }, (err) => {
        console.error('Snapshot error:', err);
        setError(err.message);
      });
    } catch (err) {
      console.error('Query setup error:', err);
      setError(err.message);
    }
  }, [db, userId, pendingUpdates]); // Added pendingUpdates dependency

  // Calendar data calculations
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const calendarDays = useMemo(() => {
    const blanks = Array(firstDayOfMonth).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    return [...blanks, ...days];
  }, [firstDayOfMonth, daysInMonth]);

  // Event handlers
  const handlePrevMonth = () => 
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));

  const handleNextMonth = () => 
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));

  const handleDayClick = async (day) => {
    if (!day || !db || !userId) return;

    const dateStr = toISOString(new Date(currentYear, currentMonth, day));
    const currentStatus = attendanceData.get(dateStr);
    
    let newStatus = null;
    if (!currentStatus) {
      newStatus = STATUS_CYCLE[0];
    } else {
      const idx = STATUS_CYCLE.indexOf(currentStatus);
      newStatus = idx === -1 || idx === STATUS_CYCLE.length - 1 ? null : STATUS_CYCLE[idx + 1];
    }

    // Optimistic update
    setPendingUpdates(prev => {
      const next = new Map(prev);
      next.set(dateStr, newStatus);
      return next;
    });

    try {
      const docRef = doc(db, `attendance/${userId}/records/${dateStr}`);
      if (newStatus) {
        await setDoc(docRef, { status: newStatus, markedAt: new Date() });
      } else {
        await deleteDoc(docRef);
      }
      
      // Clear pending update after success
      setPendingUpdates(prev => {
        const next = new Map(prev);
        next.delete(dateStr);
        return next;
      });
    } catch (error) {
      console.error('Update failed:', error);
      // Remove pending update on error
      setPendingUpdates(prev => {
        const next = new Map(prev);
        next.delete(dateStr);
        return next;
      });
    }
  };

  // Calculate attendance counts
  const attendanceCounts = useMemo(() => {
    let office = 0, wfh = 0, leave = 0;
    for (const status of attendanceData.values()) {
      if (status === 'office') office++;
      else if (status === 'wfh') wfh++;
      else if (status === 'leave') leave++;
    }
    return { office, wfh, leave };
  }, [attendanceData]);

  if (isLoading) return <LoadingSpinner />;
  
  if (error) {
    return (
      <div className="error-container">
        <h2>Failed to initialize app</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="calendar-widget">
        <div className="calendar-header">
          <button onClick={handlePrevMonth} className="nav-button">&lt;</button>
          <h2 className="month-title">
            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h2>
          <button onClick={handleNextMonth} className="nav-button">&gt;</button>
        </div>

        <div className="calendar-body">
          <div className="week-days">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => 
              <div key={day}>{day}</div>
            )}
          </div>

          <div className="days-grid">
            {calendarDays.map((day, index) => {
              const dateStr = day ? toISOString(new Date(currentYear, currentMonth, day)) : null;
              return (
                <DayCell 
                  key={index}
                  day={day}
                  dateStr={dateStr}
                  status={dateStr ? attendanceData.get(dateStr) : null}
                  isToday={dateStr === todayString}
                  onClick={handleDayClick}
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
