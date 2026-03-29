import random
from datetime import datetime, timedelta


def generate_ticket_no():
    """Generate a random ticket number like TKT-4821"""
    number = random.randint(1000, 9999)
    return f"TKT-{number}"


def generate_unique_ticket_no(existing_nos):
    """Keep generating until we get a unique one"""
    while True:
        no = generate_ticket_no()
        if no not in existing_nos:
            return no


def generate_random_date():
    """Generate random date between today and 2 months ago"""
    today = datetime.utcnow()
    days_back = random.randint(0, 60)
    return today - timedelta(days=days_back)


def format_date(dt):
    """Format datetime to dd-mm-yyyy"""
    return dt.strftime('%d-%m-%Y')


def format_datetime(dt):
    """Format datetime to dd-mm-yyyy HH:MM"""
    return dt.strftime('%d-%m-%Y %H:%M')