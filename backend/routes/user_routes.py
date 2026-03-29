from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Consumer, Group, ViewTracking, Ticket

user_bp = Blueprint('users', __name__)

def get_identity():
    raw = get_jwt_identity()
    if not raw: return {}
    parts = raw.split('|')
    if len(parts) == 3: return {'id': int(parts[0]), 'role': parts[1], 'type': parts[2]}
    if len(parts) == 2: return {'id': int(parts[0]), 'type': parts[1]}
    return {}

@user_bp.route('/admin/users', methods=['GET'])
@jwt_required()
def get_all_users():
    identity = get_identity()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    return jsonify([c.to_dict() for c in Consumer.query.order_by(Consumer.created_at.desc()).all()]), 200

@user_bp.route('/admin/groups', methods=['GET'])
@jwt_required()
def get_all_groups():
    identity = get_identity()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    return jsonify([g.to_dict() for g in Group.query.all()]), 200

@user_bp.route('/admin/groups', methods=['POST'])
@jwt_required()
def create_group():
    identity = get_identity()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    data  = request.get_json()
    group = Group(college_name=data['college_name'], email=data['email'], city=data.get('city', ''))
    db.session.add(group)
    db.session.commit()
    return jsonify(group.to_dict()), 201

@user_bp.route('/admin/users/<int:id>/toggle', methods=['PATCH'])
@jwt_required()
def toggle_user(id):
    identity = get_identity()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    consumer           = Consumer.query.get_or_404(id)
    consumer.is_active = not consumer.is_active
    db.session.commit()
    return jsonify({'message': 'activated' if consumer.is_active else 'blocked', 'is_active': consumer.is_active}), 200

@user_bp.route('/admin/users/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_user(id):
    identity = get_identity()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    consumer = Consumer.query.get_or_404(id)
    db.session.delete(consumer)
    db.session.commit()
    return jsonify({'message': 'User deleted'}), 200

@user_bp.route('/consumer/progress', methods=['GET'])
@jwt_required()
def get_progress():
    identity = get_identity()
    if identity.get('type') != 'consumer':
        return jsonify({'message': 'Consumer access required'}), 403
    consumer_id   = identity['id']
    total         = Ticket.query.filter_by(status='published').count()
    viewed        = ViewTracking.query.filter_by(consumer_id=consumer_id).count()
    return jsonify({
        'total':       total,
        'viewed':      viewed,
        'not_viewed':  max(0, total - viewed),
        'by_priority': {
            'High':   Ticket.query.filter_by(status='published', priority='High').count(),
            'Medium': Ticket.query.filter_by(status='published', priority='Medium').count(),
            'Low':    Ticket.query.filter_by(status='published', priority='Low').count(),
        }
    }), 200
