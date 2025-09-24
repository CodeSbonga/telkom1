# Telkom Parental Dashboard

A comprehensive parental control dashboard built with Flask backend and React frontend, designed to look and feel exactly like Telkom's official portal.

## Features

### 🏠 Telkom Dashboard Clone
- Authentic Telkom branding and styling
- Professional blue-and-white color scheme
- Responsive design for desktop and mobile
- Seamless navigation with "myFamily" button

### 👨‍👩‍👧‍👦 Parental Controls
- **Website Whitelist Management**: Add/remove allowed educational domains
- **Study Mode Toggle**: Enable/disable study mode for children
- **Real-time Usage Tracking**: Monitor website access and study time
- **Blocked Site Monitoring**: Track attempts to access restricted content

### 📊 Analytics & Reporting
- **Real Data Charts**: Interactive pie charts and bar graphs using Plotly
- **Usage Statistics**: Study time, allowed sites, blocked attempts
- **Daily/Weekly Reports**: Track usage patterns over time
- **AI-Powered Insights**: Smart recommendations based on usage data

### 🎮 Educational Games
- **Number Puzzle Game**: Sliding puzzle for logical thinking
- **Memory Game**: Animal matching game for memory development
- **Score Tracking**: Save and display game scores
- **Kid-Friendly Interface**: Fun, engaging design for children

### 🔐 Authentication & Security
- **Role-Based Access**: Separate parent and student accounts
- **Secure Login**: Flask-Login authentication system
- **Session Management**: Track user sessions and activity
- **Data Persistence**: SQLite database for all user data

## Technology Stack

### Backend
- **Flask**: Python web framework
- **SQLAlchemy**: Database ORM
- **Flask-Login**: User authentication
- **Plotly**: Interactive charts and graphs
- **SQLite**: Lightweight database

### Frontend
- **React**: Modern JavaScript framework
- **TypeScript**: Type-safe development
- **TailwindCSS**: Utility-first CSS framework
- **Axios**: HTTP client for API calls
- **React-Plotly**: Chart integration

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd telkom-parental-dashboard
   ```

2. **Set up Backend**
   ```bash
   # Create virtual environment
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   
   # Install dependencies
   cd backend
   pip install -r requirements.txt
   ```

3. **Set up Frontend**
   ```bash
   cd frontend
   npm install
   ```

### Running the Application

#### Option 1: Using Startup Scripts
```bash
# Terminal 1 - Start Backend
./start_backend.sh

# Terminal 2 - Start Frontend
./start_frontend.sh
```

#### Option 2: Manual Start
```bash
# Terminal 1 - Start Backend
source venv/bin/activate
cd backend
python app.py

# Terminal 2 - Start Frontend
cd frontend
npm start
```

### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## Demo Credentials

### Parent Account
- **Username**: parent
- **Password**: password123

### Student Account
- **Username**: student
- **Password**: password123

## Project Structure

```
telkom-parental-dashboard/
├── backend/
│   ├── app.py                 # Main Flask application
│   └── requirements.txt       # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── TelkomDashboard.tsx
│   │   │   ├── MyFamilyApp.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── WhitelistManager.tsx
│   │   │   ├── StudyModeToggle.tsx
│   │   │   ├── AnalyticsDashboard.tsx
│   │   │   └── StudentGame.tsx
│   │   ├── App.tsx           # Main React component
│   │   └── index.css         # TailwindCSS styles
│   ├── package.json          # Node.js dependencies
│   └── tailwind.config.js    # TailwindCSS configuration
├── data/
│   └── app.db               # SQLite database
├── start_backend.sh         # Backend startup script
├── start_frontend.sh        # Frontend startup script
└── README.md               # This file
```

## API Endpoints

### Authentication
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `POST /api/register` - User registration

### Parental Controls
- `GET /api/whitelist` - Get whitelist rules
- `POST /api/whitelist` - Add whitelist rule
- `DELETE /api/whitelist/<id>` - Remove whitelist rule
- `GET /api/study-mode` - Get study mode status
- `POST /api/study-mode` - Toggle study mode

### Analytics
- `GET /api/analytics` - Get usage analytics and charts
- `POST /api/usage` - Track website usage

### Games
- `POST /api/game-score` - Save game score
- `GET /api/game-scores` - Get game scores

## Features in Detail

### Telkom Branding
- Authentic Telkom blue (#0057B7) color scheme
- Professional typography and spacing
- Telkom-style buttons and components
- Responsive grid layouts

### Real Data Analytics
- Live usage tracking with real database storage
- Interactive Plotly charts (pie charts, bar graphs)
- Daily and weekly usage trends
- Smart insights and recommendations

### Educational Games
- **Number Puzzle**: 3x3 sliding puzzle game
- **Memory Game**: Animal matching with emoji cards
- Score persistence and leaderboards
- Kid-friendly interface design

### Parental Controls
- Whitelist management for educational sites
- Study mode toggle with real-time activation
- Usage monitoring and blocking
- Comprehensive reporting system

## Development

### Adding New Features
1. Backend: Add new routes in `app.py`
2. Frontend: Create new components in `src/components/`
3. Database: Add new models in `app.py`
4. Styling: Use TailwindCSS classes and Telkom color scheme

### Database Schema
- **users**: Parent and student accounts
- **rules**: Whitelist/blacklist rules
- **sessions**: Website usage tracking
- **game_scores**: Game performance data

## Deployment

### Production Setup
1. Set up production database (PostgreSQL recommended)
2. Configure environment variables
3. Build React frontend: `npm run build`
4. Deploy Flask backend with WSGI server
5. Serve static files with web server (nginx)

### Environment Variables
```bash
FLASK_ENV=production
SECRET_KEY=your-secret-key
DATABASE_URL=postgresql://user:pass@host:port/db
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team.

---

**Built with ❤️ for Telkom's digital family safety initiative**