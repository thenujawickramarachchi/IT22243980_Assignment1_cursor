## Full-Stack JWT Authentication Demo

This project is a simple but production-style JWT authentication example with a Node.js/Express backend and a vanilla HTML/CSS/JS frontend.

### Project Structure

- **backend**: Node.js + Express API with JWT auth and in-memory user storage.
- **frontend**: Static HTML/CSS/JS single-page UI that consumes the backend API.

### Backend Setup

1. Open a terminal and navigate to the backend folder:
   - `cd "backend"`
2. Install dependencies:
   - `npm install`
3. Configure environment variables:
   - The sample `.env` file is already provided:
     - `PORT=5000`
     - `JWT_SECRET=change_this_to_a_long_random_secret`
   - Replace `JWT_SECRET` with a long, random value before using this in any real environment.
4. Start the server:
   - For development with auto-reload: `npm run dev`
   - Or normal start: `npm start`
5. The backend will run at `http://localhost:5000`.

### API Endpoints

Base path: `http://localhost:5000/api/auth`

- **POST** `/register`
  - Body: `{ "username": string, "email": string, "password": string }`
  - Validates required fields, email format, password length (`>= 6`), and duplicate username/email.
  - Returns `201` with a success message and user data (without password).
- **POST** `/login`
  - Body: `{ "email": string, "password": string }`
  - Validates input and credentials; returns `200` with JWT token, username, and success message.
- **GET** `/profile`
  - Protected route; requires `Authorization: Bearer <token>` header with a valid JWT.
  - Returns `200` with `{ id, username, email }`.

All endpoints return structured JSON with `success` and `message` fields, and use appropriate HTTP status codes (`201`, `400`, `401`, `409`, `500`).

### Frontend Setup

1. Navigate to the frontend folder:
   - `cd "frontend"`
2. You can open `index.html` directly in the browser, or serve it using a simple HTTP server (recommended to avoid CORS/file issues), for example:
   - Using Node.js (if installed globally): `npx serve .`
   - Or any other static server of your choice.
3. Make sure the backend is running on `http://localhost:5000` or update `API_BASE_URL` in `script.js` to match your backend URL.

### Frontend Features

- Centered, card-based UI with subtle shadows, rounded corners, and smooth hover/focus effects.
- Toggle between **Login** and **Register** forms without page reload.
- Client-side validation:
  - Checks empty fields.
  - Validates email format.
  - Enforces minimum password length (`6` characters) on registration.
  - Inline error messages under each field.
- Uses `fetch` with `async/await` to call `/register`, `/login`, and `/profile`.
- Buttons are disabled and show loading text during API calls.
- Animated success/error message banner with clear feedback.
- On successful login:
  - Stores JWT in `localStorage`.
  - Automatically fetches `/profile` and displays `id`, `username`, and `email`.
  - Shows the current JWT in a read-only textarea.
  - Exposes a **Logout** button that clears the token, hides profile info, and resets UI state.

### Security Considerations

- **Passwords**:
  - Hashed using `bcrypt` with a salt; only hashes are stored in memory.
  - Passwords are never returned in responses.
- **JWT**:
  - Signed with `JWT_SECRET` from `.env`.
  - `/profile` is protected with a middleware that checks the `Authorization` header and validates the token.
- **Validation**:
  - Performed on both frontend and backend.
  - Backend enforces email format, required fields, and password length.
  - Backend prevents duplicate usernames and emails.
- **Errors**:
  - All async logic is wrapped in `try/catch`.
  - API returns consistent JSON error messages with appropriate status codes.

