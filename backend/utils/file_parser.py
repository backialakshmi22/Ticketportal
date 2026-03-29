import pandas as pd
from utils.ticket_generator import generate_ticket_no, generate_random_date

REQUIRED_COLUMNS = ['category', 'priority', 'subject', 'description']

VALID_CATEGORIES = [
    'Server Issues', 'Login Problems', 'Database Errors',
    'Network Issues', 'UI Bugs', 'Performance', 'Security', 'Other'
]

VALID_PRIORITIES = ['High', 'Medium', 'Low']


def parse_ticket_file(file):
    """
    Parse uploaded CSV or Excel file.
    Returns (list_of_ticket_dicts, error_message)
    """
    filename = file.filename.lower()

    try:
        if filename.endswith('.csv'):
            df = pd.read_csv(file)
        elif filename.endswith(('.xlsx', '.xls')):
            df = pd.read_excel(file)
        else:
            return None, "Only .csv, .xlsx, or .xls files are allowed"

        # Normalize column names
        df.columns = df.columns.str.strip().str.lower()

        # Check required columns
        missing = [col for col in REQUIRED_COLUMNS if col not in df.columns]
        if missing:
            return None, f"Missing required columns: {', '.join(missing)}"

        # Remove empty rows
        df = df.dropna(subset=['subject', 'description'])

        if df.empty:
            return None, "No valid rows found in the file"

        tickets = []
        errors = []

        for idx, row in df.iterrows():
            row_num = idx + 2  # 1-based + header row

            category = str(row.get('category', '')).strip()
            priority = str(row.get('priority', 'Medium')).strip().capitalize()
            subject = str(row.get('subject', '')).strip()
            description = str(row.get('description', '')).strip()
            guidance = str(row.get('guidance', '')).strip() if pd.notna(row.get('guidance')) else ''
            lab_link = str(row.get('lab_link', '')).strip() if pd.notna(row.get('lab_link')) else ''

            # Validate category
            if category not in VALID_CATEGORIES:
                category = 'Other'

            # Validate priority
            if priority not in VALID_PRIORITIES:
                priority = 'Medium'

            if not subject:
                errors.append(f"Row {row_num}: Subject is empty, skipped")
                continue

            if not description:
                errors.append(f"Row {row_num}: Description is empty, skipped")
                continue

            tickets.append({
                'ticket_no':   generate_ticket_no(),
                'category':    category,
                'date':        generate_random_date(),
                'priority':    priority,
                'subject':     subject,
                'description': description,
                'guidance':    guidance,
                'lab_link':    lab_link,
                'status':      'draft'
            })

        return tickets, None if not errors else f"Imported with warnings: {'; '.join(errors)}"

    except Exception as e:
        return None, f"Error reading file: {str(e)}"


def generate_sample_csv():
    """Return sample CSV content for download"""
    return """category,priority,subject,description,guidance,lab_link
Server Issues,High,Main server not responding,The production server stopped responding at 9am. Students cannot access the portal.,Restart the nginx service using: sudo systemctl restart nginx,https://lab.example.com/ticket-1
Login Problems,Medium,Password reset not working,Users are not receiving password reset emails since yesterday.,Check the SMTP configuration in .env file and verify email service is running,
Database Errors,High,DB connection timeout,Database queries are timing out after 30 seconds causing 500 errors.,Increase connection pool size in database config. Check for long-running queries.,https://lab.example.com/ticket-3
Network Issues,Low,Slow page load times,Pages taking more than 10 seconds to load for users in Chennai region.,Check CDN configuration and enable caching for static assets,
"""