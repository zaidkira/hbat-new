# H-BAT Renovation Website

## Overview
A French facade renovation company website with contact forms, testimonials, news, realizations gallery, and an admin dashboard.

## Recent Changes
- **2026-01-21**: Hybrid database architecture
  - **Google Sheets** for contacts (primary storage) with automatic email notifications
  - **MongoDB** for realizations, news, actualites, and avis
  - Email notification sent to Gmail when new contact is submitted

## Architecture

### Frontend (React + Vite)
- **Port**: 5000
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, shadcn/ui

### Backend (Express)
- **Port**: 3001 (proxied via Vite)
- **Database**: 
  - **Google Sheets** for contacts (with email notifications via Gmail API)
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
- Google Sheets and Gmail use Replit's built-in connector (no manual API key needed)

## Email Notifications
When a new contact is submitted:
1. Contact is saved to Google Sheets
2. Email notification is automatically sent to the Gmail account connected to Google Sheets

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
