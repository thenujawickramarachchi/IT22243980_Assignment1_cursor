## Debug & Update Report

This document summarizes the small bugs/risks that were identified in the project and how they were resolved.

---

### 1. Missing `JWT_SECRET` Handling (Backend)

- **File**: `backend/server.js`
- **Issue**:
  - The backend relied on `process.env.JWT_SECRET` for signing and verifying JWTs, but there was no guard to ensure this environment variable was actually set.
  - If `JWT_SECRET` was missing, calls to `jwt.sign` / `jwt.verify` could throw at runtime, resulting in 500 errors that are harder to diagnose and potentially inconsistent behavior.
- **Fix**:
  - Added an explicit startup check in `server.js` that validates `JWT_SECRET` is defined before the server begins listening.
  - If it is not set, the server logs a clear fatal error message and exits with a non-zero status code.
- **Effect**:
  - Fails fast on configuration errors instead of failing later during authentication.
  - Makes it obvious to operators that JWT signing will not work until `JWT_SECRET` is configured correctly.

---

### 2. Registration Success Message Hidden Too Quickly (Frontend)

- **File**: `frontend/script.js`
- **Issue**:
  - After a successful registration, the code called `switchToLogin()`, which internally hides the global message banner (`hideMessage()`).
  - This caused the “Registered successfully” message to disappear almost immediately when the user was redirected to the login tab, making the UX feel abrupt and confusing.
- **Fix**:
  - Kept `showMessage('success', ...)` after a successful registration.
  - Replaced the `switchToLogin()` call with manual tab/form toggling that:
    - Activates the login tab and form.
    - Deactivates the register tab and form.
    - Clears inline field errors.
  - Importantly, the global success message is **not** hidden during this automatic tab switch.
- **Effect**:
  - The user clearly sees the “Registered successfully” message while being moved to the login form.
  - The UI flow feels smoother and better communicates what just happened.

