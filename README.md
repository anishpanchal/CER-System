# College Event Registration System

A full-stack College Event Registration System built with **React** on the frontend and **Django** on the backend.

---

## 🚀 Architecture Overview

- **Frontend**: **React 18** Single Page Application (SPA) powered by **Vite**, **React Router v6**, **Bootstrap 5**, and **Bootstrap Icons**.
- **Backend**: **Django 4.2** with **Django REST Framework** & **django-cors-headers**.
- **Database**: PostgreSQL (`cdgidb`).

---

## 🌟 Frontend Features (React)

1. **Home / Event Calendar (`/`)**:
   - Hero banner with real-time live event search & topic filtering.
   - Student proposal callout banner ("Request an Event We Missed").
   - Responsive event cards featuring event poster, badge date, venue, and "Register" / "Registered (View Pass)" status.

2. **Event Registration (`/events/:id/register`)**:
   - Event summary with details, dates, venue, and participation instructions.
   - Student registration form with automatic pre-fill for logged-in students.
   - Interactive admit pass generator with ticket pass ID, printable ticket, and dashboard shortcut.

3. **Student Authentication**:
   - **Login (`/login`)**: Secure student sign in with session management.
   - **Sign Up (`/signup`)**: Full academic profile registration (Roll Number, Department, Year, Contact, Password verification).
   - Instant authentication state management across all pages via `AuthContext`.

4. **Student Dashboard (`/dashboard`)**:
   - Verified student profile card showing Department, Academic Year, College Email, and Contact Number.
   - Live activity summary cards (total registrations, active status).
   - Registered event tickets with individual admit pass inspection and one-click printing.

5. **Request Missing Event (`/request-missing-event`)**:
   - Proposal submission form with event categorization and justification.
   - **Student Demand Leaderboard**: Live trending leaderboard of student proposals with real-time vote count.
   - Fast suggestion click-to-autofill.

---

## 🛠️ How to Run

### Option 1: Development Mode (Vite Dev Server + Django)

1. **Start the Django Backend**:
   ```bash
   python manage.py runserver
   ```
   Backend runs at: `http://127.0.0.1:8000`

2. **Start the React Frontend** (in another terminal):
   ```bash
   cd frontend
   npm run dev
   ```
   React frontend runs at: `http://localhost:3000` (with automatic proxying to Django backend for `/api`, `/media`, and `/admin`).

---

### Option 2: Production / Unified Mode (Django serves React build)

The React app has already been built into `frontend/dist/`. Django serves the React SPA directly:

1. Build the React frontend (if changes were made):
   ```bash
   npm run build
   # or: cd frontend && npm run build
   ```

2. Start Django:
   ```bash
   python manage.py runserver
   ```

3. Open `http://127.0.0.1:8000/` in your browser. Django serves the React app, all assets, REST APIs, and Django Admin at `/admin/`.
