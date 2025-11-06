import React from 'react';
import { ATTENDANCE_TARGET, STATUSES } from '../constants/index.js';

export default function SummaryFooter({ attendanceCounts, userId }) {
  const progressPercent = Math.min((attendanceCounts.office / ATTENDANCE_TARGET) * 100, 100);

  return (
    <div className="summary-footer">
      <h2 className="summary-title">Attendance Goal</h2>
      <p className="summary-goal">Your goal: {ATTENDANCE_TARGET} days</p>

      <div className="summary-progress">
        <span className="summary-total">{attendanceCounts.office}</span>
        <span className="summary-target">/ {ATTENDANCE_TARGET}</span>
      </div>
      
      <div className="progress-bar-container">
        <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
      </div>
      
      <div className="summary-details">
        <h3 className="summary-title" style={{fontSize: '1.125rem', marginBottom: '0.5rem'}}>
          Total Days Tracked
        </h3>
        
        {Object.entries(STATUSES).map(([key, { name, color }]) => (
          <div className="summary-item" key={key}>
            <div className="summary-item-label">
              <span className="summary-color-dot" style={{backgroundColor: color}}></span>
              {name}
            </div>
            <span className="summary-item-count">{attendanceCounts[key] || 0}</span>
          </div>
        ))}
      </div>

      <p className="user-id-display">
        User ID: {userId || 'Authenticating...'}
      </p>

      <div className="copyright-footer">
        <p>© {new Date().getFullYear()} <a href="https://github.com/koustavcodes" target="_blank" rel="noopener noreferrer">koustavcodes</a>. All rights reserved.</p>
      </div>
    </div>
  );
}