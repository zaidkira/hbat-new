# H-BAT Renovation Website

## Overview
A French facade renovation company website with contact forms, testimonials, news, realizations gallery, and an admin dashboard.

## Recent Changes
- **2026-01-21**: Migrated database from Google Sheets to MongoDB
  - Created Express backend with REST API on port 3001
  - Added Vite proxy configuration to forward /api requests to backend
  - Google Sheets backup functionality available via /api/backup/google-sheets endpoint
  - Updated all frontend components to use new /api endpoints

## Architecture

### Frontend (React + Vite)
- **Port**: 5000
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, shadcn/ui

### Backend (Express)
- **Port**: 3001 (proxied via Vite)
- **Database**: MongoDB (Atlas)
- **Endpoints**:
  - `GET/POST /api/contacts` - Contact submissions
  - `GET/POST /api/avis` - Customer testimonials/ratings
  - `GET/POST/PUT/DELETE /api/news` - News articles
  - `GET/POST/PUT/DELETE /api/realizations` - Project realizations
  - `GET/POST/PUT/DELETE /api/actualites` - Updates/announcements
  - `POST /api/admin/login` - Admin authentication
  - `GET /api/backup/export` - Export all data as JSON
  - `POST /api/backup/google-sheets` - Sync data to Google Sheets

### Database Collections
- `contacts` - Contact form submissions
- `avis` - Customer testimonials
- `news` - News articles
- `realizations` - Project portfolio
- `actualites` - Company updates

## Environment Variables
- `MONGODB_URI` - MongoDB connection string (required)
- Google Sheets backup uses Replit's built-in Google Sheets connector (no manual API key needed)

## Backup System
- **Automatic**: Daily backup runs automatically every 24 hours (first backup 1 minute after server start)
- **Manual**: Use the "Sauvegarder maintenant" button in the admin dashboard
- **Status**: `/api/backup/status` endpoint shows last backup time and next scheduled backup
- Data is synced to Google Sheets (spreadsheet created automatically in your Google Drive)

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
