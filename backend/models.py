from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from datetime import datetime
import random

db     = SQLAlchemy()
bcrypt = Bcrypt()

# ══════════════════════════════════════════
# ADMIN
# ══════════════════════════════════════════
class Admin(db.Model):
    __tablename__ = 'admins'
    id            = db.Column(db.Integer, primary_key=True)
    username      = db.Column(db.String(50),  unique=True, nullable=False)
    email         = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    role          = db.Column(db.String(20),  default='admin')
    created_at    = db.Column(db.DateTime,    default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = bcrypt.generate_password_hash(password).decode('utf-8')

    def check_password(self, password):
        return bcrypt.check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id':         self.id,
            'username':   self.username,
            'email':      self.email,
            'role':       self.role,
            'created_at': self.created_at.strftime('%d-%m-%Y')
        }

# ══════════════════════════════════════════
# TICKET
# ══════════════════════════════════════════
class Ticket(db.Model):
    __tablename__ = 'tickets'
    id            = db.Column(db.Integer, primary_key=True)
    ticket_no     = db.Column(db.String(20),  unique=True, nullable=False)
    category      = db.Column(db.String(100), nullable=False)
    date          = db.Column(db.DateTime,    nullable=False, default=datetime.utcnow)
    priority      = db.Column(db.String(20),  default='Medium')
    subject       = db.Column(db.String(200), nullable=False)
    description   = db.Column(db.Text,        nullable=False)
    guidance      = db.Column(db.Text,        nullable=True)
    lab_link      = db.Column(db.String(300), nullable=True)
    status        = db.Column(db.String(20),  default='draft')
    created_by    = db.Column(db.Integer,     db.ForeignKey('admins.id'))
    created_at    = db.Column(db.DateTime,    default=datetime.utcnow)
    updated_at    = db.Column(db.DateTime,    default=datetime.utcnow, onupdate=datetime.utcnow)
    views         = db.relationship('ViewTracking', backref='ticket', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id':          self.id,
            'ticket_no':   self.ticket_no,
            'category':    self.category,
            'date':        self.date.strftime('%d-%m-%Y'),
            'priority':    self.priority,
            'subject':     self.subject,
            'description': self.description,
            'guidance':    self.guidance  or '',
            'lab_link':    self.lab_link  or '',
            'status':      self.status,
            'created_at':  self.created_at.strftime('%d-%m-%Y %H:%M'),
            'view_count':  len(self.views)
        }

# ══════════════════════════════════════════
# COLLEGE GROUP
# ══════════════════════════════════════════
class Group(db.Model):
    __tablename__ = 'groups'
    id            = db.Column(db.Integer, primary_key=True)
    college_name  = db.Column(db.String(200), nullable=False)
    email         = db.Column(db.String(120), unique=True, nullable=False)
    city          = db.Column(db.String(100), nullable=True)
    created_at    = db.Column(db.DateTime,    default=datetime.utcnow)
    consumers     = db.relationship('Consumer', backref='group', lazy=True)

    def to_dict(self):
        return {
            'id':            self.id,
            'college_name':  self.college_name,
            'email':         self.email,
            'city':          self.city or '',
            'student_count': len(self.consumers),
            'created_at':    self.created_at.strftime('%d-%m-%Y')
        }

# ══════════════════════════════════════════
# CONSUMER (Individual or Group student)
# ══════════════════════════════════════════
class Consumer(db.Model):
    __tablename__ = 'consumers'
    id            = db.Column(db.Integer, primary_key=True)
    name          = db.Column(db.String(100), nullable=False)
    email         = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    consumer_type = db.Column(db.String(20),  default='individual')
    group_id      = db.Column(db.Integer,     db.ForeignKey('groups.id'), nullable=True)
    is_active     = db.Column(db.Boolean,     default=True)
    created_at    = db.Column(db.DateTime,    default=datetime.utcnow)
    views         = db.relationship('ViewTracking', backref='consumer', lazy=True, cascade='all, delete-orphan')
    chat_messages = db.relationship('ChatMessage',  backref='consumer', lazy=True, cascade='all, delete-orphan')

    def set_password(self, password):
        self.password_hash = bcrypt.generate_password_hash(password).decode('utf-8')

    def check_password(self, password):
        return bcrypt.check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id':             self.id,
            'name':           self.name,
            'email':          self.email,
            'consumer_type':  self.consumer_type,
            'group_id':       self.group_id,
            'is_active':      self.is_active,
            'tickets_viewed': len(self.views),
            'created_at':     self.created_at.strftime('%d-%m-%Y')
        }

# ══════════════════════════════════════════
# VIEW TRACKING
# ══════════════════════════════════════════
class ViewTracking(db.Model):
    __tablename__ = 'view_tracking'
    id            = db.Column(db.Integer, primary_key=True)
    consumer_id   = db.Column(db.Integer, db.ForeignKey('consumers.id'), nullable=False)
    ticket_id     = db.Column(db.Integer, db.ForeignKey('tickets.id'),   nullable=False)
    viewed_at     = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'consumer_id': self.consumer_id,
            'ticket_id':   self.ticket_id,
            'viewed_at':   self.viewed_at.strftime('%d-%m-%Y %H:%M')
        }

# ══════════════════════════════════════════
# CHAT MESSAGE
# ══════════════════════════════════════════
class ChatMessage(db.Model):
    __tablename__ = 'chat_messages'
    id            = db.Column(db.Integer, primary_key=True)
    consumer_id   = db.Column(db.Integer, db.ForeignKey('consumers.id'), nullable=True)
    message       = db.Column(db.Text,    nullable=False)
    sender        = db.Column(db.String(20), default='consumer')
    created_at    = db.Column(db.DateTime,   default=datetime.utcnow)

    def to_dict(self):
        return {
            'id':          self.id,
            'consumer_id': self.consumer_id,
            'message':     self.message,
            'sender':      self.sender,
            'created_at':  self.created_at.strftime('%d-%m-%Y %H:%M')
        }