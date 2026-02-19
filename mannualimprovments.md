## Manual Improvements Summary

This document lists the small, manual improvements that were added on top of the original implementation for both the backend and frontend.

---

### 1. Backend Improvements

#### 1.1 Input Normalization and Case-Insensitive Email Handling

- **File**: `backend/routes/authRoutes.js`
- **Changes**:
  - For **registration** (`POST /register`), the raw request values are now normalized:
    - `username` is trimmed (`.trim()`).
    - `email` is trimmed and converted to lowercase.
    - `password` is trimmed.
  - For **login** (`POST /login`), the same normalization is applied:
    - `email` is trimmed and lowercased before lookup.
    - `password` is trimmed.
- **Reasoning**:
  - Prevents issues where users accidentally add leading/trailing spaces when copying/pasting credentials.
  - Treats emails in a case-insensitive way (e.g., `User@Mail.com` and `user@mail.com` are considered the same), which aligns better with real-world expectations.
  - Reduces the chance of “user not found” or “duplicate user” problems caused purely by whitespace or email casing differences.
- **Effect**:
  - Registration and login are more forgiving and reliable.
  - Duplicate checks and lookups behave consistently even when user input includes minor formatting variations.

---

### 2. Frontend Improvements

#### 2.1 Password Show/Hide Toggle for Better UX

- **Files**:
  - `frontend/index.html`
  - `frontend/style.css`
  - `frontend/script.js`
- **Changes**:
  - Added a small **“Show password”** checkbox under:
    - The login password field.
    - The register password field.
  - When toggled, the corresponding input switches between:
    - `type="password"` (hidden).
    - `type="text"` (visible).
  - Styled the new checkbox/label pair with a compact row layout and subtle text color.
- **Reasoning**:
  - Makes it easier for users to verify long or complex passwords, especially on devices where typing mistakes are common.
  - Reduces login/registration friction caused by unseen typos.
- **Effect**:
  - Improves usability of both login and registration forms without changing the underlying security model.
  - Keeps the UI clean and consistent with the existing design.

---

### 3. Summary

- **Backend** now normalizes user input and treats email addresses consistently, which reduces user-facing errors caused by simple formatting differences.
- **Frontend** provides an optional show/hide password toggle to make entering and verifying passwords more user-friendly.

