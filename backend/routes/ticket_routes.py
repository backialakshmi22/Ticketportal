from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Ticket, ViewTracking
from utils.ticket_generator import generate_ticket_no, generate_random_date
import pandas as pd

ticket_bp = Blueprint('tickets', __name__)

CATEGORIES = [
    'Server Issues', 'Login Problems', 'Database Errors',
    'Network Issues', 'UI Bugs', 'Performance', 'Security', 'Other'
]

def get_id():
    raw = get_jwt_identity()
    if not raw:
        return {}
    parts = raw.split('|')
    if len(parts) == 3:
        return {'id': int(parts[0]), 'role': parts[1], 'type': parts[2]}
    if len(parts) == 2:
        return {'id': int(parts[0]), 'type': parts[1]}
    return {}

@ticket_bp.route('/categories', methods=['GET'])
def get_categories():
    return jsonify(CATEGORIES), 200

@ticket_bp.route('/tickets', methods=['GET'])
def get_tickets():
    category = request.args.get('category')
    priority = request.args.get('priority')
    search   = request.args.get('search')
    query    = Ticket.query.filter_by(status='published')
    if category:
        query = query.filter_by(category=category)
    if priority:
        query = query.filter_by(priority=priority)
    if search:
        query = query.filter(Ticket.subject.ilike(f'%{search}%'))
    tickets = query.order_by(Ticket.date.desc()).all()
    return jsonify([t.to_dict() for t in tickets]), 200

@ticket_bp.route('/tickets/<int:id>', methods=['GET'])
@jwt_required()
def get_ticket(id):
    identity = get_id()
    ticket   = Ticket.query.get_or_404(id)
    if ticket.status != 'published' and identity.get('type') != 'admin':
        return jsonify({'message': 'Ticket not available'}), 403
    if identity.get('type') == 'consumer':
        exists = ViewTracking.query.filter_by(
            consumer_id=identity['id'], ticket_id=id).first()
        if not exists:
            db.session.add(ViewTracking(consumer_id=identity['id'], ticket_id=id))
            db.session.commit()
    return jsonify(ticket.to_dict()), 200

@ticket_bp.route('/admin/tickets', methods=['GET'])
@jwt_required()
def admin_get_tickets():
    identity = get_id()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    tickets = Ticket.query.order_by(Ticket.created_at.desc()).all()
    return jsonify([t.to_dict() for t in tickets]), 200

@ticket_bp.route('/admin/tickets/<int:id>', methods=['GET'])
@jwt_required()
def admin_get_single_ticket(id):
    identity = get_id()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    ticket = Ticket.query.get_or_404(id)
    return jsonify(ticket.to_dict()), 200

@ticket_bp.route('/admin/tickets', methods=['POST'])
@jwt_required()
def create_ticket():
    identity = get_id()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    data = request.get_json()
    if not data:
        return jsonify({'message': 'No data received'}), 400
    if not data.get('subject') or not data.get('description') or not data.get('category'):
        return jsonify({'message': 'Category, subject and description are required'}), 400
    ticket = Ticket(
        ticket_no   = generate_ticket_no(),
        category    = data['category'],
        date        = generate_random_date(),
        priority    = data.get('priority', 'Medium'),
        subject     = data['subject'],
        description = data['description'],
        guidance    = data.get('guidance', ''),
        lab_link    = data.get('lab_link', ''),
        status      = 'draft',
        created_by  = identity['id']
    )
    db.session.add(ticket)
    db.session.commit()
    return jsonify(ticket.to_dict()), 201

@ticket_bp.route('/admin/tickets/<int:id>', methods=['PUT'])
@jwt_required()
def update_ticket(id):
    identity = get_id()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    ticket = Ticket.query.get_or_404(id)
    data   = request.get_json()
    ticket.category    = data.get('category',    ticket.category)
    ticket.priority    = data.get('priority',    ticket.priority)
    ticket.subject     = data.get('subject',     ticket.subject)
    ticket.description = data.get('description', ticket.description)
    ticket.guidance    = data.get('guidance',    ticket.guidance)
    ticket.lab_link    = data.get('lab_link',    ticket.lab_link)
    db.session.commit()
    return jsonify(ticket.to_dict()), 200

@ticket_bp.route('/admin/tickets/<int:id>/publish', methods=['PATCH'])
@jwt_required()
def publish_ticket(id):
    identity = get_id()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    ticket        = Ticket.query.get_or_404(id)
    ticket.status = 'published'
    db.session.commit()
    return jsonify({'message': 'Ticket published!', 'ticket': ticket.to_dict()}), 200

@ticket_bp.route('/admin/tickets/<int:id>/unpublish', methods=['PATCH'])
@jwt_required()
def unpublish_ticket(id):
    identity = get_id()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    ticket        = Ticket.query.get_or_404(id)
    ticket.status = 'draft'
    db.session.commit()
    return jsonify({'message': 'Moved to draft'}), 200

@ticket_bp.route('/admin/tickets/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_ticket(id):
    identity = get_id()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    ticket = Ticket.query.get_or_404(id)
    db.session.delete(ticket)
    db.session.commit()
    return jsonify({'message': 'Ticket deleted'}), 200

@ticket_bp.route('/admin/tickets/upload', methods=['POST'])
@jwt_required()
def upload_tickets():
    identity = get_id()
    if identity.get('type') != 'admin':
        return jsonify({'message': 'Admin access required'}), 403
    if 'file' not in request.files:
        return jsonify({'message': 'No file uploaded'}), 400
    file     = request.files['file']
    filename = file.filename.lower()
    try:
        if filename.endswith('.csv'):
            df = pd.read_csv(file)
        elif filename.endswith(('.xlsx', '.xls')):
            df = pd.read_excel(file)
        else:
            return jsonify({'message': 'Only .csv or .xlsx files allowed'}), 400
        for col in ['category', 'priority', 'subject', 'description']:
            if col not in df.columns:
                return jsonify({'message': f'Missing column: {col}'}), 400
        added = []
        for _, row in df.dropna(subset=['subject', 'description']).iterrows():
            guidance = str(row.get('guidance', ''))
            lab_link = str(row.get('lab_link', ''))
            t = Ticket(
                ticket_no   = generate_ticket_no(),
                category    = str(row['category']),
                date        = generate_random_date(),
                priority    = str(row.get('priority', 'Medium')),
                subject     = str(row['subject']),
                description = str(row['description']),
                guidance    = '' if guidance == 'nan' else guidance,
                lab_link    = '' if lab_link  == 'nan' else lab_link,
                status      = 'draft',
                created_by  = identity['id']
            )
            db.session.add(t)
            added.append(t)
        db.session.commit()
        return jsonify({'message': f'{len(added)} tickets uploaded as drafts', 'tickets_created': len(added)}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Upload error: {str(e)}'}), 500
