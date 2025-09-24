# 🚀 Quick Start - Telkom Parental Dashboard

## One-Line Launch Command

Copy and paste this command in your terminal:

```bash
cd /workspace/telkom-parental-dashboard && ./launch.sh
```

## Alternative: Manual Launch

If the script doesn't work, try these commands one by one:

### Terminal 1 (Backend):
```bash
cd /workspace/telkom-parental-dashboard
source venv/bin/activate
cd backend
python app.py
```

### Terminal 2 (Frontend):
```bash
cd /workspace/telkom-parental-dashboard/frontend
npm start
```

## Access the App

Once running, open your browser and go to:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## Demo Login Credentials

- **Parent Account**: username=`parent`, password=`password123`
- **Student Account**: username=`student`, password=`password123`

## Features Available

✅ **Telkom Dashboard** - Authentic Telkom branding and styling
✅ **myFamily App** - Parental controls and monitoring
✅ **Website Whitelist** - Manage allowed educational sites
✅ **Study Mode** - Toggle study mode for children
✅ **Analytics** - Real data charts and usage reports
✅ **Educational Games** - Number puzzle and memory games

## Troubleshooting

If you encounter issues:

1. **Check if ports are free**:
   ```bash
   lsof -i :3000
   lsof -i :5000
   ```

2. **Kill existing processes**:
   ```bash
   pkill -f "python.*app.py"
   pkill -f "npm.*start"
   ```

3. **Check logs**:
   ```bash
   cat backend.log
   cat frontend.log
   ```

## Project Structure

```
/workspace/telkom-parental-dashboard/
├── launch.sh          # Main launcher script
├── backend/           # Flask API server
├── frontend/          # React application
├── data/             # SQLite database
└── venv/             # Python virtual environment
```

The app is ready to run! 🎉