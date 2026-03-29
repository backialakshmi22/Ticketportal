from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity


def admin_required(fn):
    """Decorator: only allows admin JWT tokens"""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
            identity = get_jwt_identity()
            if identity.get('type') != 'admin':
                return jsonify({'message': 'Admin access required'}), 403
        except Exception:
            return jsonify({'message': 'Invalid or missing token'}), 401
        return fn(*args, **kwargs)
    return wrapper


def consumer_required(fn):
    """Decorator: only allows consumer JWT tokens"""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
            identity = get_jwt_identity()
            if identity.get('type') != 'consumer':
                return jsonify({'message': 'Consumer access required'}), 403
        except Exception:
            return jsonify({'message': 'Invalid or missing token'}), 401
        return fn(*args, **kwargs)
    return wrapper


def superadmin_required(fn):
    """Decorator: only allows superadmin role"""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
            identity = get_jwt_identity()
            if identity.get('role') != 'superadmin':
                return jsonify({'message': 'Superadmin access required'}), 403
        except Exception:
            return jsonify({'message': 'Invalid or missing token'}), 401
        return fn(*args, **kwargs)
    return wrapper


def any_auth_required(fn):
    """Decorator: allows both admin and consumer tokens"""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
        except Exception:
            return jsonify({'message': 'Authentication required'}), 401
        return fn(*args, **kwargs)
    return wrapper