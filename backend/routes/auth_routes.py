from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from models import db, Admin, Consumer
from datetime import timedelta

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/admin/login', methods=['POST'])
def admin_login():
    data     = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'message': 'Username and password required'}), 400

    admin = Admin.query.filter_by(username=username).first()

    if not admin:
        return jsonify({'message': 'Username not found'}), 401

    if not admin.check_password(password):
        return jsonify({'message': 'Wrong password'}), 401

    token = create_access_token(
        identity=f"{admin.id}|{admin.role}|admin",
        expires_delta=timedelta(hours=8)
    )
    return jsonify({'token': token, 'admin': admin.to_dict()}), 200


@auth_bp.route('/consumer/login', methods=['POST'])
def consumer_login():
    data     = request.get_json()
    email    = data.get('email', '').strip()
    password = data.get('password', '').strip()

    if not email or not password:
        return jsonify({'message': 'Email and password required'}), 400

    consumer = Consumer.query.filter_by(email=email).first()

    if not consumer:
        return jsonify({'message': 'Email not registered'}), 401

    if not consumer.check_password(password):
        return jsonify({'message': 'Wrong password'}), 401

    if not consumer.is_active:
        return jsonify({'message': 'Account blocked. Contact admin.'}), 403

    token = create_access_token(
        identity=f"{consumer.id}|consumer",
        expires_delta=timedelta(hours=24)
    )
    return jsonify({'token': token, 'consumer': consumer.to_dict()}), 200


@auth_bp.route('/consumer/register', methods=['POST'])
def consumer_register():
    data     = request.get_json()
    name     = data.get('name', '').strip()
    email    = data.get('email', '').strip()
    password = data.get('password', '').strip()

    if not name or not email or not password:
        return jsonify({'message': 'Name, email and password required'}), 400

    if len(password) < 6:
        return jsonify({'message': 'Password must be at least 6 characters'}), 400

    if Consumer.query.filter_by(email=email).first():
        return jsonify({'message': 'Email already registered'}), 400

    consumer = Consumer(
        name          = name,
        email         = email,
        consumer_type = data.get('consumer_type', 'individual'),
        group_id      = None
    )
    consumer.set_password(password)
    db.session.add(consumer)
    db.session.commit()

    return jsonify({
        'message':  'Account created successfully!',
        'consumer': consumer.to_dict()
    }), 201