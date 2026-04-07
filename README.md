# Mission 1 - Project L5

Welcome to Mission 1! This project is part of the Level 5 advanced track.

## 📋 Overview

This mission brings together **Cloud Backend Services** and **Cloud Vision AI** technologies. The project demonstrates integration of backend services with AI-powered vision capabilities for intelligent image processing and analysis.

## 📁 Project Structure

```
mission-1/
├── cloud-backend/           # Backend server
│   ├── server.js            # Express server
│   ├── package.json         # Backend dependencies
│   └── package-lock.json
└── cloud-vision-ai/         # Frontend with AI integration
    ├── src/
    │   ├── App.jsx          # Main application
    │   ├── config.js        # Configuration
    │   ├── main.jsx         # Entry point
    │   └── index.css        # Styles
    ├── public/              # Static assets
    ├── index.html           # HTML template
    ├── package.json         # Frontend dependencies
    ├── vite.config.js       # Vite configuration
    └── eslint.config.js     # ESLint configuration
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Backend Setup

```bash
cd cloud-backend
npm install
node server.js
```

The backend server will start on the configured port.

### Frontend Setup

```bash
cd cloud-vision-ai
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`

### Build for Production

```bash
# Backend
cd cloud-backend
npm start

# Frontend
cd cloud-vision-ai
npm run build
npm run preview
```

## 🛠️ Technologies Used

- **Node.js/Express** - Backend server framework
- **React** - Frontend library
- **Vite** - Build tool
- **Google Cloud Vision API** - AI image analysis (or similar)
- **ESLint** - Code quality

## ✨ Features

- Backend API for image processing
- Cloud Vision AI integration
- Real-time image analysis
- Responsive frontend interface
- Configuration management

## 📝 Environment Configuration

Create a `.env` file in the `cloud-vision-ai` directory with your API keys and configuration:

```
VITE_API_URL=http://localhost:3000
VITE_VISION_API_KEY=your_api_key_here
```

## 📄 License

This project is part of the Mission Ready Level 5 Advanced track.
