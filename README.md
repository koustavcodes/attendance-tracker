# Office Attendance Tracker

A simple React application to track office attendance, work from home days, and leaves with a calendar interface.

## Live Demo

🚀 [View Live Demo](https://attendancetrackerbykoustav.netlify.app/)

## Features

- 📅 Interactive calendar interface
- 🏢 Track office visits, WFH days, and leaves
- 📊 Progress tracking towards office attendance goal
- 🔄 Real-time updates with Firebase
- 🔑 Anonymous authentication
- 📱 Responsive design

## Tech Stack

- React + Vite
- Firebase (Authentication & Firestore)
- CSS Modules

## Usage

- Click on any date to cycle through statuses:
  - 🟢 Office (Green)
  - 🔵 Work From Home (Blue)
  - 🔴 Leave (Red)
- Click again on a marked date to remove the status
- View your progress towards office attendance goal
- Calendar automatically tracks current month and today's date

## Acknowledgments

- Built with React and Vite
- Firebase for backend services
- Inspired by the need for simple attendance tracking

## Project Structure

```
attendance-tracker/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── DayCell.jsx        # Individual calendar day component
│   │   ├── LoadingSpinner.jsx # Loading state component
│   │   └── SummaryFooter.jsx  # Stats and progress footer
│   ├── constants/
│   │   └── index.js           # App-wide constants
│   ├── firebase/
│   │   └── init.js            # Firebase configuration
│   ├── styles/
│   │   └── app.css           # Global styles
│   ├── utils/
│   │   └── date.js           # Date handling utilities
│   ├── App.jsx               # Main app component
│   └── main.jsx             # App entry point
├── .env                     # Environment variables
├── .gitignore              # Git ignore rules
├── index.html              # HTML entry point
├── package.json            # Project dependencies
├── README.md              # Project documentation
└── vite.config.js         # Vite configuration
```

## Author

- **Koustav** - [koustavcodes](https://github.com/koustavcodes)