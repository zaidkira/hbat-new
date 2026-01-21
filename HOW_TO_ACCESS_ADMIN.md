# 🚀 How to Access the Admin Dashboard

## Quick Start Guide

### Step 1: Start the Development Server

Open your terminal in the project folder and run:

```bash
npm run dev
```

You should see something like:
```
  VITE v6.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 2: Access the Admin Page

Once the server is running, open your browser and go to:

**http://localhost:3000/#habib**

(Or `http://localhost:5173/#habib` if Vite uses the default port)

Or if you're on production:
**https://your-website.com/#habib**

### Step 3: Login

When you access the admin page, you'll see a login screen.

**Default Password:** `H-BAT-Admin-2025`

Enter the password and click "Se connecter" (Login).

---

## 📋 Complete Steps

1. **Open Terminal/PowerShell** in your project folder:
   ```
   cd "C:\Users\Mehdi_mokkdes\Desktop\hbat yesser"
   ```

2. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:3000/#habib
   ```
   (Or check the terminal output - it will show the correct port like `http://localhost:5173`)

5. **Enter the password**: `H-BAT-Admin-2025`

6. **You're in!** You can now:
   - Manage News Articles
   - Manage Actualités
   - View Contact Submissions

---

## 🔑 Important Notes

- The admin page is **completely hidden** from the public website
- No one can find it unless they know the exact URL with `#habib`
- The password is stored in: `src/utils/adminAuth.ts` (line 7)
- **Change the default password** before going to production!

---

## 🛠️ Troubleshooting

**Problem:** Page shows "home" instead of admin login
- **Solution:** Make sure you include `#habib` in the URL (with the hash `#`)

**Problem:** Can't see the login form
- **Solution:** Check browser console for errors, make sure all dependencies are installed

**Problem:** Password doesn't work
- **Solution:** Check `src/utils/adminAuth.ts` - the password is case-sensitive

---

## 📱 Alternative: Direct URL Method

You can also access it by typing in the browser address bar:
```
http://localhost:5173/#habib
```

The `#habib` part is important - it tells the app to show the admin page!

