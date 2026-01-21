# H-BAT Renovation Website

## Overview
A French facade renovation company website with contact forms, testimonials, news, realizations gallery, and an admin dashboard.

## Recent Changes
- **2026-01-21**: Hybrid database architecture
  - **Google Sheets** for contacts (primary storage)
  - **MongoDB** for realizations, news, actualites, and avis
  - Contacts are automatically saved to a Google Sheets spreadsheet in your Drive

## Architecture

### Frontend (React + Vite)
- **Port**: 5000
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, shadcn/ui

### Backend (Express)
- **Port**: 3001 (proxied via Vite)
- **Database**: 
  - **Google Sheets** for contacts
  - **MongoDB** (Atlas) for other data

### API Endpoints
- `GET/POST/DELETE /api/contacts` - Contact submissions (Google Sheets)
- `GET/POST /api/avis` - Customer testimonials/ratings (MongoDB)
- `GET/POST/PUT/DELETE /api/news` - News articles (MongoDB)
- `GET/POST/PUT/DELETE /api/realizations` - Project realizations (MongoDB)
- `GET/POST/PUT/DELETE /api/actualites` - Updates/announcements (MongoDB)
- `POST /api/admin/login` - Admin authentication
- `GET /api/backup/export` - Export all data as JSON
- `POST /api/backup/google-sheets` - Sync MongoDB data to Google Sheets

### Database Collections (MongoDB)
- `avis` - Customer testimonials
- `news` - News articles
- `realizations` - Project portfolio
- `actualites` - Company updates

### Google Sheets
- **Contacts spreadsheet**: Auto-created in your Google Drive, stores all contact form submissions
- **Backup spreadsheet**: Auto-created for MongoDB data backup

## Environment Variables
- `MONGODB_URI` - MongoDB connection string (required)
- Google Sheets uses Replit's built-in connector (no manual API key needed)

## Email Notifications Setup (Optional)
To receive email notifications when a new contact is submitted, add a Google Apps Script to your contacts spreadsheet:

1. Open your contacts spreadsheet in Google Drive
2. Go to Extensions > Apps Script
3. Paste this code:

```javascript
function onEdit(e) {
  var sheet = e.source.getActiveSheet();
  if (sheet.getName() === 'Contacts') {
    var row = e.range.getRow();
    if (row > 1) {
      var data = sheet.getRange(row, 1, 1, 9).getValues()[0];
      var email = Session.getActiveUser().getEmail();
      var subject = 'Nouveau contact H-BAT: ' + data[2];
      var body = 'Nouveau contact reçu:\\n\\n' +
        'Nom: ' + data[2] + '\\n' +
        'Email: ' + data[3] + '\\n' +
        'Téléphone: ' + data[4] + '\\n' +
        'Type: ' + data[5] + '\\n' +
        'Sujet: ' + data[6] + '\\n' +
        'Message: ' + data[7];
      MailApp.sendEmail(email, subject, body);
    }
  }
}
```

4. Save and authorize the script
5. Go to Triggers (clock icon) and add a trigger for "onEdit"

## Backup System
- **Automatic**: Daily backup of MongoDB data runs every 24 hours
- **Manual**: Use the "Sauvegarder maintenant" button in the admin dashboard
- Note: Contacts are stored directly in Google Sheets (no backup needed)

## MongoDB Atlas Setup
To connect MongoDB Atlas from Replit:
1. Go to MongoDB Atlas dashboard
2. Click "Network Access" in the left menu
3. Click "Add IP Address"
4. Click "Allow Access from Anywhere" (adds 0.0.0.0/0)
5. Click "Confirm"

## Running the Project
```bash
npm run dev    # Start both frontend and backend
npm run server # Start only backend
npm run build  # Build for production
```

## Admin Dashboard
- URL: /#habib
- Default credentials: Use email + password (hbatyesserhabib@mehdi)
