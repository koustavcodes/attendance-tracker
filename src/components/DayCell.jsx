import React from 'react';

export default function DayCell({ day, status, isToday, onClick }) {
  if (!day) return <div className="day-cell empty" />;

  const classes = [
    'day-cell',
    'day',
    status || '',
    isToday ? 'today' : ''
  ].filter(Boolean).join(' ');

  const handleClick = (e) => {
    e.preventDefault();
    onClick?.();
  };

  return (
    <div 
      className={classes}
      onClick={handleClick}
      role="button"
      tabIndex={0}
    >
      {day}
    </div>
  );
}