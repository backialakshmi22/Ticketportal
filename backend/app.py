from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO
from models import db, bcrypt, Admin
from routes.auth_routes import auth_bp
from routes.ticket_routes import ticket_bp
from routes.user_routes import user_bp
from routes.chat_routes import chat_bp

app = Flask(__name__)

app.config['SQLALCHEMY_DATABASE_URI']        = 'sqlite:///tickettrack.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY']                 = 'tickettrack-jwt-secret-2026'
app.config['SECRET_KEY']                     = 'tickettrack-super-secret-2026'
app.config['JWT_TOKEN_LOCATION']             = ['headers']
app.config['JWT_HEADER_NAME']                = 'Authorization'
app.config['JWT_HEADER_TYPE']                = 'Bearer'

# Allow ALL origins - simplest CORS fix
CORS(app, supports_credentials=True)

db.init_app(app)
bcrypt.init_app(app)
jwt = JWTManager(app)
socketio = SocketIO(app, cors_allowed_origins='*')

app.register_blueprint(auth_bp,   url_prefix='/api')
app.register_blueprint(ticket_bp, url_prefix='/api')
app.register_blueprint(user_bp,   url_prefix='/api')
app.register_blueprint(chat_bp,   url_prefix='/api')

@jwt.invalid_token_loader
def invalid_token(e):
    return jsonify({'message': 'Invalid token'}), 401

@jwt.expired_token_loader
def expired_token(h, p):
    return jsonify({'message': 'Token expired'}), 401

@jwt.unauthorized_loader
def missing_token(e):
    return jsonify({'message': 'Missing token'}), 401

@app.route('/api/health')
def health():
    return jsonify({'status': 'ok'}), 200

def seed_admins():
    data = [
        {'username': 'superadmin', 'email': 'super@tickettrack.com',  'password': 'Admin@123', 'role': 'superadmin'},
        {'username': 'admin2',     'email': 'admin2@tickettrack.com', 'password': 'Admin@456', 'role': 'admin'},
        {'username': 'admin3',     'email': 'admin3@tickettrack.com', 'password': 'Admin@789', 'role': 'admin'},
    ]
    created = 0
    for a in data:
        if not Admin.query.filter_by(username=a['username']).first():
            admin = Admin(username=a['username'], email=a['email'], role=a['role'])
            admin.set_password(a['password'])
            db.session.add(admin)
            created += 1
    db.session.commit()
    print(f'Admins ready ({created} new created)')

@socketio.on('connect')
def on_connect():
    print('Client connected')

@socketio.on('ticket_updated')
def on_ticket_updated(data):
    socketio.emit('refresh_tickets', data)

with app.app_context():
    db.create_all()
    seed_admins()

if __name__ == '__main__':
    print('Backend running on http://localhost:5000')
    socketio.run(app, host='0.0.0.0', port=5000, debug=True)

