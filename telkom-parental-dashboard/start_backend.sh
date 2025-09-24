#!/bin/bash

echo "Starting Telkom Parental Dashboard Backend..."

# Activate virtual environment
source venv/bin/activate

# Navigate to backend directory
cd backend

# Start Flask application
echo "Starting Flask server on http://localhost:5000"
python app.py