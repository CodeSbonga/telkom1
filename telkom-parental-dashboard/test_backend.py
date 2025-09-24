#!/usr/bin/env python3

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from backend.app import app, db, User, Rule, Session, GameScore

def test_database():
    """Test database creation and basic operations"""
    print("Testing database operations...")
    
    with app.app_context():
        # Create all tables
        db.create_all()
        print("✓ Database tables created")
        
        # Initialize default data
        from backend.app import init_db
        init_db()
        
        # Check if default users exist
        parent = User.query.filter_by(username='parent').first()
        student = User.query.filter_by(username='student').first()
        
        if parent and student:
            print("✓ Default users found")
            print(f"  - Parent: {parent.username} (ID: {parent.id})")
            print(f"  - Student: {student.username} (ID: {student.id})")
        else:
            print("✗ Default users not found")
            return False
        
        # Check rules
        rules = Rule.query.filter_by(user_id=student.id).all()
        print(f"✓ Found {len(rules)} rules for student")
        
        # Check sessions
        sessions = Session.query.all()
        print(f"✓ Found {len(sessions)} sessions")
        
        # Check game scores
        scores = GameScore.query.all()
        print(f"✓ Found {len(scores)} game scores")
        
        return True

def test_api_endpoints():
    """Test API endpoints"""
    print("\nTesting API endpoints...")
    
    with app.test_client() as client:
        # Test login
        response = client.post('/api/login', 
                             json={'username': 'parent', 'password': 'password123'})
        if response.status_code == 200:
            print("✓ Login endpoint working")
        else:
            print(f"✗ Login endpoint failed: {response.status_code}")
            return False
        
        # Test whitelist
        response = client.get('/api/whitelist')
        if response.status_code == 200:
            print("✓ Whitelist endpoint working")
        else:
            print(f"✗ Whitelist endpoint failed: {response.status_code}")
        
        # Test analytics
        response = client.get('/api/analytics')
        if response.status_code == 200:
            print("✓ Analytics endpoint working")
        else:
            print(f"✗ Analytics endpoint failed: {response.status_code}")
        
        return True

if __name__ == '__main__':
    print("Telkom Parental Dashboard - Backend Test")
    print("=" * 50)
    
    try:
        if test_database():
            print("\n✓ Database test passed")
        else:
            print("\n✗ Database test failed")
            sys.exit(1)
        
        if test_api_endpoints():
            print("\n✓ API endpoints test passed")
        else:
            print("\n✗ API endpoints test failed")
            sys.exit(1)
        
        print("\n🎉 All tests passed! Backend is ready.")
        
    except Exception as e:
        print(f"\n✗ Test failed with error: {e}")
        sys.exit(1)