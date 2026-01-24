# H-BAT Renovation Website

## Overview
A French facade renovation company website with contact forms, testimonials, news, realizations gallery, and an admin dashboard.

## Recent Changes
- **2026-01-24**: Automatic daily article generation with Gemini AI
  - Generates one article per day about different service niches
  - Articles cover: ravalement, isolation, peinture, étanchéité, maçonnerie, nettoyage, traitement
  - Articles automatically deleted after 7 days
  - Uses Replit AI Integrations (no API key needed, billed to credits)
- **2026-01-22**: Automatic email confirmation for new contacts
  - When a new contact submits the form, they receive a confirmation email
  - Admin also receives notification email with contact details
  - Uses Gmail integration via Replit connector
- **2026-01-21**: MongoDB backend with Google Sheets backup
  - **MongoDB** for all data (contacts, realizations, news, actualites, avis)
  - **Google Sheets** for backup only
  - Contacts are automatically deleted from MongoDB after backup to Google Sheets
  - Realizations, news, and actualites remain in MongoDB after backup

## Architecture

### Frontend (React + Vite)
- **Port**: 5000
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, shadcn/ui

### Backend (Express)
- **Port**: 3001 (proxied via Vite)
- **Database**: MongoDB (Atlas)

### API Endpoints
- `GET/POST/DELETE /api/contacts` - Contact submissions (MongoDB)
- `GET/POST /api/avis` - Customer testimonials/ratings (MongoDB)
- `GET/POST/PUT/DELETE /api/news` - News articles (MongoDB)
- `GET/POST/PUT/DELETE /api/realizations` - Project realizations (MongoDB)
- `GET/POST/PUT/DELETE /api/actualites` - Updates/announcements (MongoDB)
- `GET /api/articles-auto` - Auto-generated articles (Gemini AI)
- `POST /api/articles-auto/generate` - Manually generate an article
- `DELETE /api/articles-auto/:id` - Delete an auto-generated article
- `GET /api/articles-auto/status` - Check article generation status
- `POST /api/admin/login` - Admin authentication
- `GET /api/backup/export` - Export all data as JSON
- `POST /api/backup/google-sheets` - Sync data to Google Sheets

### Database Collections (MongoDB)
- `contacts` - Contact form submissions (deleted after backup)
- `avis` - Customer testimonials
- `news` - News articles (auto-deleted after 7 days)
- `realizations` - Project portfolio
- `actualites` - Company updates
- `articles_auto` - AI-generated articles (auto-deleted after 7 days)

### Google Sheets Backup
- **Contacts**: Appended to sheet, then deleted from MongoDB
- **Avis (Reviews)**: Appended to sheet, then deleted from MongoDB
- **Other data** (news, realizations, actualites): Synced to sheet, remains in MongoDB
- Spreadsheet auto-created in your Google Drive

## Environment Variables
- `MONGODB_URI` - MongoDB connection string (required)
- `GEMINI_API_KEY` - Your personal Gemini API key for article generation
- Google Sheets uses Replit's built-in connector (no manual API key needed)
- Gmail uses Replit's built-in connector for automatic emails

## Automatic Emails
When a new contact submits the form:
1. **Client receives**: Confirmation email thanking them for their request
2. **Admin receives**: Notification email with all contact details
- Email service is in `server/emailService.js`

## Backup System
- **Automatic**: Daily backup runs every 24 hours
- **Manual**: Use the "Sauvegarder maintenant" button in admin dashboard
- **Contacts behavior**: After backup, contacts are moved to Google Sheets and deleted from MongoDB
- **Other data behavior**: Synced to Google Sheets but stays in MongoDB

## AI Article Generation (Gemini)
- **Automatic**: Generates 7 articles per day (one for each service niche)
- **Service niches**: Ravalement, Isolation ITE, Peinture, Étanchéité, Maçonnerie, Nettoyage, Traitement anti-mousse
- **Expiration**: Articles automatically deleted after 7 days
- **Manual generation**: POST to `/api/articles-auto/generate`
- **View articles**: GET `/api/articles-auto`
- Uses your personal Gemini API key (GEMINI_API_KEY)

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
