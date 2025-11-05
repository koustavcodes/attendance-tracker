import React from 'react';

export default function DayCell({ day, dateStr, status, isToday, onClick }) {
  if (!day) {
    return <div className="day-cell empty" />;
  }

  let dayClasses = "day-cell day";
  if (status) {
    dayClasses += ` ${status}`;
  } else if (isToday) {
    dayClasses += " today";
  }

  return (
    <div 
      className={dayClasses}
      onClick={() => onClick(day)}
    >
      {day}
    </div>
  );
}