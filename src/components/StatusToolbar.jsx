import React from 'react';
import { STATUSES } from '../constants/index.js';

export default function StatusToolbar({ selectedStatus, onStatusSelect }) {
  return (
    <div className="status-toolbar">
      {Object.entries(STATUSES).map(([status, { name, color }]) => (
        <button
          key={status}
          className={`status-btn${selectedStatus === status ? ' active' : ''}`}
          style={{ '--status-color': color }}
          onClick={() => onStatusSelect(status)}
          title={name}
        >
          {name}
        </button>
      ))}
      <button
        className={`status-btn${selectedStatus === null ? ' active' : ''}`}
        onClick={() => onStatusSelect(null)}
        title="Clear"
      >
        Clear
      </button>
    </div>
  );
}