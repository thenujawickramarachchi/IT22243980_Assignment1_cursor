## Project Documentation – JWT Auth Demo

This document describes the architecture, behavior, and usage of the full-stack authentication system implemented in this project.

---

### 1. High-Level Overview

- **Goal**: Provide a simple but production-style authentication system with a clean separation between backend (API) and frontend (UI).
- **Tech stack**:
  - **Backend**: Node.js, Express.js, JWT, bcrypt, dotenv, CORS.
  - **Frontend**: HTML, CSS, Vanilla JavaScript.
- **Auth model**:
  - Users register with `username`, `email`, and `password`.
  - Passwords are hashed using `bcrypt` and never returned by the API.
  - On login, the backend returns a signed JWT that encodes basic user info.
  - A protected `/profile` endpoint requires a valid JWT via `Authorization: Bearer <token>`.

---

### 2. Project Structure

At the root, the project is divided into two main folders:

- `backend/` – Node.js/Express API.
- `frontend/` – Static HTML/CSS/JS client.

Additional helpful files:

- `README.md` – Quick start and usage instructions.
- `DEBUG_REPORT.md` – Notes on bugs/updates and resolutions.
- `AIdocumentaion.md` – This document.

#### 2.1 Backend Structure (`backend/`)

- `server.js`
  - Loads environment variables via `dotenv`.
  - Validates that `JWT_SECRET` is configured; exits if missing.
  - Sets up Express app with:
    - `cors` configured (permissive for development).
    - `express.json()` for JSON body parsing.
    - `app.use('/api/auth', authRoutes)` for authentication endpoints.
    - `/health` GET route for basic health checks.
    - A `404` fallback for unknown routes.
    - A centralized error handler for uncaught errors.
- `routes/authRoutes.js`
  - Defines authentication-related API routes:
    - `POST /api/auth/register`
    - `POST /api/auth/login`
    - `GET /api/auth/profile`
  - Uses an in-memory `users` array to store user objects:
    - `{ id, username, email, passwordHash }`.
  - Implements input validation and error handling for each route.
  - Uses `bcrypt` for password hashing and `jsonwebtoken` for token creation.
- `middleware/authMiddleware.js`
  - Implements a JWT-based route guard:
    - Reads `Authorization` header.
    - Validates presence and `Bearer <token>` format.
    - Verifies the token with `JWT_SECRET`.
    - On success, attaches decoded payload to `req.user`.
    - On failure, returns `401 Unauthorized` with a clear error message.
- `.env`
  - Example environment configuration:
    - `PORT=5000`
    - `JWT_SECRET=change_this_to_a_long_random_secret`
  - This file should not be committed to version control in real projects.
- `package.json`
  - Defines metadata, scripts, and dependencies:
    - Scripts:
      - `start` – Runs `node server.js`.
      - `dev` – Runs `nodemon server.js` for auto-reload during development.
    - Dependencies:
      - `express`, `cors`, `dotenv`, `bcrypt`, `jsonwebtoken`.
    - Dev dependencies:
      - `nodemon`.

#### 2.2 Frontend Structure (`frontend/`)

- `index.html`
  - Single-page UI that includes:
    - Card-based layout centered on the screen.
    - Header with title and subtitle.
    - Tab toggle between **Login** and **Register** forms.
    - Inline error spans for each input.
    - A global animated message banner for success/error messages.
    - A profile section that displays user information and the JWT token after login.
- `style.css`
  - Provides a modern, minimal look:
    - Dark gradient background and glass-like card.
    - Rounded corners, shadows, hover/focus effects.
    - Styled buttons, inputs, error text, and message banners.
    - Responsive tweaks for small screens.
- `script.js`
  - Handles all client-side behavior:
    - Toggling between Login and Register tabs.
    - Client-side form validation.
    - Making `fetch` calls to the backend.
    - Managing loading states, success/error messages, and profile display.
    - Storing and using JWT tokens via `localStorage`.

---

### 3. Backend Behavior in Detail

#### 3.1 Environment and App Initialization (`server.js`)

1. `dotenv` loads environment variables from `.env`.
2. The server checks `process.env.JWT_SECRET`:
   - If not set, logs a clear fatal message and exits.
3. Express is configured with:
   - `cors` (all origins allowed for development).
   - `express.json()` to parse JSON request bodies.
4. Authentication routes are mounted under `/api/auth`.
5. A `/health` endpoint returns `{ success: true, message: 'OK' }`.
6. Any unknown path returns a JSON `404` response.
7. A global error handler catches unhandled errors and returns a `500` JSON response without leaking stack traces to clients.

#### 3.2 In-Memory User Store (`routes/authRoutes.js`)

- The project uses an in-memory array `users`:
  - This simplifies the example and avoids database setup.
  - Each newly registered user is assigned:
    - `id`: `users.length + 1`
    - `username`: from request body.
    - `email`: from request body.
    - `passwordHash`: result of `bcrypt.hash(password, saltRounds)`.
- **Important**: In production, this must be replaced with a persistent DB.

#### 3.3 Input Validation Rules

Common helpers:

- `isValidEmail(email)`:
  - Uses a simple regex to ensure basic `something@domain.tld` format.

**Registration (`POST /api/auth/register`)**:

- Validates:
  - `username`, `email`, and `password` must all be present.
  - `email` must pass `isValidEmail`.
  - `password` length must be at least 6 characters.
- Prevents duplicates:
  - Checks if any existing user has the same `username` or `email`.
  - Returns `409 Conflict` with a message describing which field is duplicated.
- On success:
  - Hashes the password with `bcrypt`.
  - Adds user to the `users` array.
  - Returns `201 Created` with:
    - `success: true`
    - A success message.
    - A `user` object containing `id`, `username`, and `email` only.

**Login (`POST /api/auth/login`)**:

- Validates:
  - `email` and `password` must be present.
  - `email` must be in valid format.
- Credential checks:
  - Finds user by `email`.
  - Compares provided `password` with stored `passwordHash` using `bcrypt.compare`.
  - If user not found or password mismatch, returns `401 Unauthorized`.
- On success:
  - Creates a JWT with payload `{ id, username, email }`.
  - Uses `JWT_SECRET` and a 1-hour expiration (`expiresIn: '1h'`).
  - Returns:
    - `success: true`
    - Success message.
    - `username`
    - `token` (JWT string).

**Profile (`GET /api/auth/profile`)**:

- Protected by `authMiddleware`.
- Expects `Authorization: Bearer <token>` header.
- If token is valid:
  - Accesses `req.user` (set by middleware).
  - Returns `{ id, username, email }` in a `profile` object.
- If token is invalid or missing:
  - `authMiddleware` returns `401 Unauthorized` with an appropriate message.

#### 3.4 JWT Middleware (`authMiddleware.js`)

- Reads `Authorization` header.
- Valid cases:
  - Header exists and starts with `'Bearer '`.
  - Token string is extracted and passed to `jwt.verify`.
- Error cases:
  - Missing header or not in `Bearer` format:
    - Responds with `401` and an explanatory message.
  - Token invalid or expired:
    - `jwt.verify` fails, middleware responds with `401`.
- On success:
  - Decoded token is attached to `req.user`.
  - `next()` is called to let the route handler proceed.

#### 3.5 HTTP Status Codes

The backend uses the following HTTP status codes:

- `201 Created` – Successful registration.
- `200 OK` – Successful login and profile fetch.
- `400 Bad Request` – Validation errors (e.g., missing fields, invalid email, short password).
- `401 Unauthorized` – Invalid credentials or invalid/missing JWT.
- `409 Conflict` – Duplicate username or email during registration.
- `404 Not Found` – Unknown routes.
- `500 Internal Server Error` – Unexpected server-side errors.

---

### 4. Frontend Behavior in Detail

#### 4.1 UI Layout (`index.html` + `style.css`)

- The page displays:
  - A centered authentication card.
  - A toggle between **Login** and **Register**.
  - A dynamic message banner for feedback.
  - Inline error messages under each form field.
  - A profile section that appears only after successful login.
- Design choices:
  - Dark theme with a radial gradient background.
  - Card with rounded corners, shadow, and subtle blur.
  - Smooth hover/focus effects for inputs and buttons.
  - Responsive layout that adapts to smaller screens.

#### 4.2 Client-Side Validation (`script.js`)

- `validateRegisterForm()`:
  - Ensures `username`, `email`, and `password` are present.
  - Validates `email` format.
  - Enforces a minimum password length of 6 characters.
  - Shows inline error messages for individual fields.
- `validateLoginForm()`:
  - Ensures `email` and `password` are present.
  - Validates `email` format.
  - Shows inline error messages where needed.

These checks run before any network requests, improving UX and reducing unnecessary API calls.

#### 4.3 API Communication

- `API_BASE_URL` is set to `http://localhost:5000/api/auth`.
- `handleRegister(event)`:
  - Prevents default form submission.
  - Runs `validateRegisterForm`.
  - Sends `POST /register` with JSON body.
  - Disables the submit button and changes the label during the request.
  - Displays error or success messages based on API response.
  - On success, switches to the Login tab and pre-fills the email while **keeping** the success message visible.
- `handleLogin(event)`:
  - Prevents default form submission.
  - Runs `validateLoginForm`.
  - Sends `POST /login` with JSON body.
  - Disables the submit button during the request.
  - On success:
    - Stores `token` in `localStorage` under `authToken`.
    - Shows success message.
    - Calls `fetchAndDisplayProfile()` to load user details.
- `fetchAndDisplayProfile()`:
  - Reads `authToken` from `localStorage`.
  - If present, calls `GET /profile` with `Authorization: Bearer <token>`.
  - On success, populates the profile section:
    - Username, email, user ID.
    - Shows the raw JWT in a read-only textarea.
  - On failure, clears token and shows an error.
- `handleLogout()`:
  - Clears `authToken` from `localStorage`.
  - Hides the profile section and clears sensitive fields.
  - Shows a logout success message.

#### 4.4 Message and Loading States

- `showMessage(type, text)`:
  - Displays the global message banner.
  - Accepts a `type` of `'success'` or `'error'`.
  - Uses CSS transitions for a smooth fade-in.
- `hideMessage()`:
  - Hides the banner with a fade-out animation.
- `setLoading(button, isLoading, loadingText)`:
  - Temporarily changes button text and disables it while a request is in progress.
  - Restores the original text and re-enables the button when done.

#### 4.5 Auto-Login on Page Refresh

- On `DOMContentLoaded`:
  - The script checks `localStorage` for `authToken`.
  - If a token is found, it attempts to fetch the profile immediately.
  - This recreates a basic “remember me” experience as long as the token is valid.

---

### 5. Security Considerations

- **Password security**:
  - All passwords are hashed using `bcrypt` (`saltRounds = 10`) before storage.
  - Password hashes are never returned in any API response.
- **Token security**:
  - JWTs are signed using a secret (`JWT_SECRET`) loaded via `.env`.
  - The protected `/profile` route requires a valid `Bearer` token.
  - Invalid or expired tokens result in `401 Unauthorized`.
- **Input validation**:
  - Both frontend and backend validate:
    - Presence of required fields.
    - Basic email format.
    - Minimum password length for registration.
  - The frontend validation improves UX; the backend validation enforces rules.
- **Duplicate prevention**:
  - Registration checks for both duplicate `username` and `email`.
  - Returns `409 Conflict` when duplicates are found.
- **Error handling**:
  - All async route handlers use `try/catch` to prevent unhandled promise rejections.
  - The centralized error handler in `server.js` returns a generic `500` message to avoid leaking sensitive details.
- **CORS**:
  - CORS is enabled using the `cors` package, configured to allow all origins for development.
  - In production, this should be restricted to known frontend origins.

---

### 6. How to Run the Project

#### 6.1 Backend

1. Open a terminal in the project root and navigate to the backend:
   - `cd "backend"`
2. Install dependencies:
   - `npm install`
3. Configure `.env`:
   - Ensure `PORT` is set (e.g., `5000`).
   - Set `JWT_SECRET` to a long, random string.
4. Start the server:
   - Development mode (hot reload): `npm run dev`
   - Or production style: `npm start`
5. The API will be available at `http://localhost:<PORT>` (default `5000`).

#### 6.2 Frontend

1. In another terminal, navigate to the frontend:
   - `cd "frontend"`
2. Option A – Open `index.html` directly in the browser.
3. Option B (recommended) – Serve with a static file server:
   - Example: `npx serve .`
4. Make sure `API_BASE_URL` in `script.js` matches your backend URL, e.g.:
   - `http://localhost:5000/api/auth`

---

### 7. Extensibility Notes

This project is intentionally simple but structured in a way that can be extended:

- **Replace in-memory store with a database**:
  - Swap `users` array for a real DB (e.g., MongoDB, PostgreSQL).
  - Ensure unique constraints on `username` and `email`.
- **Add more routes**:
  - Password reset, email verification, role-based access, etc.
- **Improve security further**:
  - Store JWT in HTTP-only cookies instead of `localStorage`.
  - Implement refresh tokens and token revocation.
- **Frontend enhancements**:
  - Add form-level summaries of validation errors.
  - Add additional pages/views, or migrate to a front-end framework.

This documentation should give you a complete understanding of how the current system works, why certain decisions were made, and where to extend it next.

