from flask import Flask, request, jsonify, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import os
import json
import plotly.graph_objs as go
import plotly.utils

app = Flask(__name__)
app.config['SECRET_KEY'] = 'telkom-parental-dashboard-secret-key-2024'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///../data/app.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'
CORS(app)

# Database Models
class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(120), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # 'parent' or 'student'
    parent_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    children = db.relationship('User', backref='parent', remote_side=[id])
    rules = db.relationship('Rule', backref='user', lazy=True)
    sessions = db.relationship('Session', backref='user', lazy=True)
    game_scores = db.relationship('GameScore', backref='user', lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class Rule(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    rule_type = db.Column(db.String(20), nullable=False)  # 'whitelist' or 'blacklist'
    domain = db.Column(db.String(255), nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Session(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    domain = db.Column(db.String(255), nullable=False)
    start_time = db.Column(db.DateTime, nullable=False)
    end_time = db.Column(db.DateTime, nullable=True)
    duration_minutes = db.Column(db.Integer, default=0)
    is_study_mode = db.Column(db.Boolean, default=False)
    is_allowed = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class GameScore(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    game_type = db.Column(db.String(50), nullable=False)  # 'puzzle', 'snake', etc.
    score = db.Column(db.Integer, nullable=False)
    level = db.Column(db.Integer, default=1)
    completed_at = db.Column(db.DateTime, default=datetime.utcnow)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(username=data['username']).first()
    
    if user and user.check_password(data['password']):
        login_user(user)
        return jsonify({
            'success': True,
            'user': {
                'id': user.id,
                'username': user.username,
                'role': user.role,
                'parent_id': user.parent_id
            }
        })
    
    return jsonify({'success': False, 'message': 'Invalid credentials'})

@app.route('/api/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({'success': True})

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'success': False, 'message': 'Username already exists'})
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'success': False, 'message': 'Email already exists'})
    
    user = User(
        username=data['username'],
        email=data['email'],
        role=data['role']
    )
    user.set_password(data['password'])
    
    if data['role'] == 'student' and 'parent_id' in data:
        user.parent_id = data['parent_id']
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'success': True, 'message': 'User created successfully'})

@app.route('/api/whitelist', methods=['GET', 'POST'])
@login_required
def whitelist():
    if request.method == 'GET':
        rules = Rule.query.filter_by(user_id=current_user.id, rule_type='whitelist').all()
        return jsonify([{
            'id': rule.id,
            'domain': rule.domain,
            'is_active': rule.is_active,
            'created_at': rule.created_at.isoformat()
        } for rule in rules])
    
    elif request.method == 'POST':
        data = request.get_json()
        rule = Rule(
            user_id=current_user.id,
            rule_type='whitelist',
            domain=data['domain']
        )
        db.session.add(rule)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Domain added to whitelist'})

@app.route('/api/whitelist/<int:rule_id>', methods=['DELETE'])
@login_required
def delete_whitelist_rule(rule_id):
    rule = Rule.query.filter_by(id=rule_id, user_id=current_user.id).first()
    if rule:
        db.session.delete(rule)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Rule deleted'})
    return jsonify({'success': False, 'message': 'Rule not found'})

@app.route('/api/study-mode', methods=['GET', 'POST'])
@login_required
def study_mode():
    if request.method == 'GET':
        # Get study mode status for user's children
        if current_user.role == 'parent':
            children = User.query.filter_by(parent_id=current_user.id).all()
            return jsonify([{
                'child_id': child.id,
                'child_name': child.username,
                'study_mode_active': any(s.is_study_mode for s in child.sessions if s.end_time is None)
            } for child in children])
        else:
            # Student checking their own study mode
            active_session = Session.query.filter_by(
                user_id=current_user.id, 
                end_time=None
            ).first()
            return jsonify({
                'study_mode_active': active_session.is_study_mode if active_session else False
            })
    
    elif request.method == 'POST':
        data = request.get_json()
        if current_user.role == 'parent':
            # Parent toggling study mode for child
            child = User.query.filter_by(id=data['child_id'], parent_id=current_user.id).first()
            if child:
                # End current session if exists
                active_session = Session.query.filter_by(user_id=child.id, end_time=None).first()
                if active_session:
                    active_session.end_time = datetime.utcnow()
                    active_session.duration_minutes = int((active_session.end_time - active_session.start_time).total_seconds() / 60)
                
                # Start new session with study mode
                new_session = Session(
                    user_id=child.id,
                    domain='study_mode',
                    start_time=datetime.utcnow(),
                    is_study_mode=data['enabled']
                )
                db.session.add(new_session)
                db.session.commit()
                return jsonify({'success': True, 'message': 'Study mode updated'})
        
        return jsonify({'success': False, 'message': 'Invalid request'})

@app.route('/api/usage', methods=['POST'])
@login_required
def track_usage():
    data = request.get_json()
    
    # End current session if exists
    active_session = Session.query.filter_by(user_id=current_user.id, end_time=None).first()
    if active_session:
        active_session.end_time = datetime.utcnow()
        active_session.duration_minutes = int((active_session.end_time - active_session.start_time).total_seconds() / 60)
    
    # Check if domain is allowed
    is_allowed = True
    if current_user.role == 'student':
        whitelist_rules = Rule.query.filter_by(user_id=current_user.id, rule_type='whitelist', is_active=True).all()
        blacklist_rules = Rule.query.filter_by(user_id=current_user.id, rule_type='blacklist', is_active=True).all()
        
        # Check whitelist (if any whitelist rules exist, domain must be in whitelist)
        if whitelist_rules:
            is_allowed = any(rule.domain in data['domain'] for rule in whitelist_rules)
        
        # Check blacklist
        if any(rule.domain in data['domain'] for rule in blacklist_rules):
            is_allowed = False
    
    # Start new session
    new_session = Session(
        user_id=current_user.id,
        domain=data['domain'],
        start_time=datetime.utcnow(),
        is_allowed=is_allowed
    )
    db.session.add(new_session)
    db.session.commit()
    
    return jsonify({'success': True, 'is_allowed': is_allowed})

@app.route('/api/analytics', methods=['GET'])
@login_required
def analytics():
    if current_user.role == 'parent':
        # Get data for all children
        children = User.query.filter_by(parent_id=current_user.id).all()
        child_ids = [child.id for child in children]
    else:
        # Student viewing their own data
        child_ids = [current_user.id]
    
    # Get sessions from last 7 days
    week_ago = datetime.utcnow() - timedelta(days=7)
    sessions = Session.query.filter(
        Session.user_id.in_(child_ids),
        Session.created_at >= week_ago,
        Session.end_time.isnot(None)
    ).all()
    
    # Process data for charts
    study_time = sum(s.duration_minutes for s in sessions if s.is_study_mode)
    allowed_time = sum(s.duration_minutes for s in sessions if s.is_allowed and not s.is_study_mode)
    blocked_time = sum(s.duration_minutes for s in sessions if not s.is_allowed)
    
    # Daily usage chart
    daily_data = {}
    for session in sessions:
        date = session.start_time.date()
        if date not in daily_data:
            daily_data[date] = {'study': 0, 'allowed': 0, 'blocked': 0}
        
        if session.is_study_mode:
            daily_data[date]['study'] += session.duration_minutes
        elif session.is_allowed:
            daily_data[date]['allowed'] += session.duration_minutes
        else:
            daily_data[date]['blocked'] += session.duration_minutes
    
    # Create charts
    pie_chart = go.Figure(data=[go.Pie(
        labels=['Study Time', 'Allowed Sites', 'Blocked Sites'],
        values=[study_time, allowed_time, blocked_time],
        marker_colors=['#0057B7', '#28a745', '#dc3545']
    )])
    pie_chart.update_layout(
        title="Weekly Usage Breakdown",
        font=dict(family="Arial, sans-serif", size=12)
    )
    
    dates = sorted(daily_data.keys())
    daily_chart = go.Figure()
    daily_chart.add_trace(go.Bar(name='Study', x=dates, y=[daily_data[d]['study'] for d in dates], marker_color='#0057B7'))
    daily_chart.add_trace(go.Bar(name='Allowed', x=dates, y=[daily_data[d]['allowed'] for d in dates], marker_color='#28a745'))
    daily_chart.add_trace(go.Bar(name='Blocked', x=dates, y=[daily_data[d]['blocked'] for d in dates], marker_color='#dc3545'))
    daily_chart.update_layout(
        title="Daily Usage (Last 7 Days)",
        xaxis_title="Date",
        yaxis_title="Minutes",
        barmode='stack',
        font=dict(family="Arial, sans-serif", size=12)
    )
    
    return jsonify({
        'pie_chart': json.dumps(pie_chart, cls=plotly.utils.PlotlyJSONEncoder),
        'daily_chart': json.dumps(daily_chart, cls=plotly.utils.PlotlyJSONEncoder),
        'summary': {
            'study_time': study_time,
            'allowed_time': allowed_time,
            'blocked_time': blocked_time,
            'total_time': study_time + allowed_time + blocked_time
        }
    })

@app.route('/api/game-score', methods=['POST'])
@login_required
def save_game_score():
    data = request.get_json()
    score = GameScore(
        user_id=current_user.id,
        game_type=data['game_type'],
        score=data['score'],
        level=data.get('level', 1)
    )
    db.session.add(score)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Score saved'})

@app.route('/api/game-scores', methods=['GET'])
@login_required
def get_game_scores():
    if current_user.role == 'parent':
        children = User.query.filter_by(parent_id=current_user.id).all()
        child_ids = [child.id for child in children]
    else:
        child_ids = [current_user.id]
    
    scores = GameScore.query.filter(GameScore.user_id.in_(child_ids)).order_by(GameScore.completed_at.desc()).limit(20).all()
    
    return jsonify([{
        'id': score.id,
        'username': score.user.username,
        'game_type': score.game_type,
        'score': score.score,
        'level': score.level,
        'completed_at': score.completed_at.isoformat()
    } for score in scores])

def init_db():
    """Initialize database with default data"""
    with app.app_context():
        db.create_all()
        
        # Create default users if they don't exist
        if not User.query.filter_by(username='parent').first():
            parent = User(username='parent', email='parent@telkom.co.za', role='parent')
            parent.set_password('password123')
            db.session.add(parent)
            db.session.commit()
            
            # Create a child user
            child = User(username='student', email='student@telkom.co.za', role='student', parent_id=parent.id)
            child.set_password('password123')
            db.session.add(child)
            db.session.commit()
            
            # Add some default whitelist rules
            default_rules = [
                Rule(user_id=child.id, rule_type='whitelist', domain='khanacademy.org'),
                Rule(user_id=child.id, rule_type='whitelist', domain='youtube.com/education'),
                Rule(user_id=child.id, rule_type='whitelist', domain='wikipedia.org'),
                Rule(user_id=child.id, rule_type='blacklist', domain='tiktok.com'),
                Rule(user_id=child.id, rule_type='blacklist', domain='instagram.com'),
            ]
            for rule in default_rules:
                db.session.add(rule)
            db.session.commit()
            print("Database initialized with default data")

if __name__ == '__main__':
    init_db()
    app.run(host='0.0.0.0', port=5000, debug=True)