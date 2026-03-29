from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, ChatMessage

chat_bp = Blueprint('chat', __name__)

def get_identity():
    raw = get_jwt_identity()
    if not raw: return {}
    parts = raw.split('|')
    if len(parts) == 3: return {'id': int(parts[0]), 'role': parts[1], 'type': parts[2]}
    if len(parts) == 2: return {'id': int(parts[0]), 'type': parts[1]}
    return {}

@chat_bp.route('/chat/send', methods=['POST'])
@jwt_required()
def send_message():
    identity = get_identity()
    data     = request.get_json()
    if not data or not data.get('message'):
        return jsonify({'message': 'Message cannot be empty'}), 400
    msg = ChatMessage(consumer_id=identity.get('id'), message=data['message'], sender='consumer')
    db.session.add(msg)
    bot = ChatMessage(consumer_id=identity.get('id'), message='Thank you! Our team will reply shortly.', sender='bot')
    db.session.add(bot)
    db.session.commit()
    return jsonify({'sent': msg.to_dict(), 'reply': bot.to_dict()}), 201

@chat_bp.route('/chat/history', methods=['GET'])
@jwt_required()
def get_history():
    identity = get_identity()
    messages = ChatMessage.query.filter_by(consumer_id=identity['id']).order_by(ChatMessage.created_at.asc()).all()
    return jsonify([m.to_dict() for m in messages]), 200

@chat_bp.route('/admin/chat/<int:consumer_id>/reply', methods=['POST'])
@jwt_required()
def admin_reply(consumer_id):
    identity = get_identity()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    data = request.get_json()
    msg  = ChatMessage(consumer_id=consumer_id, message=data['message'], sender='admin')
    db.session.add(msg)
    db.session.commit()
    return jsonify(msg.to_dict()), 201