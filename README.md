# Apex Auth UI — Responsive Login & Registration UI

> **Future Interns | Full Stack Web Development Internship | Task 2**

---

## 👨‍💻 Developer

| Field | Details |
|---|---|
| **Name** | Vishal Devasani |
| **Internship** | Future Interns — Full Stack Web Development |
| **Task** | Task 2 — Responsive Login & Registration UI |
| **GitHub** | [github.com/vishaldevasani](https://github.com/vishaldevasani) |
| **LinkedIn** | [linkedin.com/in/vishaldevasani](https://linkedin.com/in/vishaldevasani) |

---

## 📌 Project Description

This project was built as part of **Internship Task 2**, focused on applying core frontend development skills including:

- **Bootstrap 5** — responsive grid, components, and utility classes
- **Responsive Design** — mobile-first layout that works on all screen sizes
- **JavaScript Form Validation** — real-time client-side validation with clear error messages
- **AJAX Simulation** — fake async email/username availability checks using Promises and setTimeout
- **Frontend UI Development** — clean, modern glassmorphism design using CSS custom properties

The goal was to build a professional-looking login and registration UI without any backend — everything runs purely in the browser.

---

## ✨ Features

| Feature | Status |
|---|---|
| Login Page (index.html) | ✅ |
| Registration Page (register.html) | ✅ |
| Dashboard Page (dashboard.html) | ✅ |
| Password Show/Hide Toggle | ✅ |
| Password Strength Meter | ✅ |
| Real-time Form Validation | ✅ |
| AJAX Email & Username Availability Check | ✅ |
| Forgot Password Modal | ✅ |
| Success Modal on Registration | ✅ |
| Toast Notifications | ✅ |
| Particle Canvas Background | ✅ |
| Glassmorphism UI Design | ✅ |
| Responsive Design (mobile, tablet, desktop) | ✅ |
| Bootstrap 5 Grid & Components | ✅ |

---

## 🗂️ Project Structure

```
task2-login-ui/
├── index.html        ← Login Page
├── register.html     ← Registration Page
├── dashboard.html    ← Dummy Dashboard (post-login)
├── style.css         ← All custom styles + Bootstrap overrides
├── script.js         ← All JavaScript logic
├── images/           ← (add screenshots here)
└── README.md         ← This file
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Page structure and semantic markup |
| CSS3 | Custom styling, animations, glassmorphism |
| JavaScript (ES6+) | Form validation, AJAX simulation, DOM manipulation |
| Bootstrap 5 | Responsive grid, navbar, utility classes |
| Bootstrap Icons | UI icons throughout the project |
| Google Fonts | Space Grotesk (headings) + Inter (body text) |
| Canvas 2D API | Animated particle network background |

---

## 🚀 How to Run

1. **Download** or clone this repository to your computer.
2. **Open `index.html`** in any modern browser (Chrome, Firefox, Edge).
3. That's it — **no server, no backend, no installations required.**

### Demo Credentials (Login Page)

| Field | Value |
|---|---|
| Email | `demo@site.com` |
| Password | `Demo@1234` |

After login, you'll be redirected to `dashboard.html`.

---

## 🅱️ Bootstrap 5 Usage

### Grid System
The two-column desktop layout uses Bootstrap's grid:
```html
<div class="row align-items-center justify-content-center g-4">
  <div class="col-lg-6 d-none d-lg-block">   <!-- Brand panel: desktop only -->
  <div class="col-12 col-sm-10 col-md-8 col-lg-5">  <!-- Auth card: all sizes -->
```

### Components Used
- `navbar`, `navbar-expand-md`, `navbar-toggler`, `navbar-collapse` — responsive top nav
- `container`, `row`, `col-*` — page layout
- `d-none`, `d-lg-block`, `d-md-block` — show/hide elements at breakpoints
- `d-flex`, `align-items-center`, `justify-content-*`, `gap-*` — flexbox utilities
- `ms-auto` — push nav links to the right
- `spinner-border spinner-border-sm` — loading spinner inside buttons
- `mb-*`, `mt-*`, `px-*`, `py-*` — spacing utilities

---

## ✅ Form Validation

All validation is handled in `script.js` using Vanilla JavaScript — no jQuery or libraries.

Each field has a `validate[FieldName]()` function that:
1. Checks for empty value
2. Validates format (email regex, username regex, length rules)
3. Updates the field's visual state via `setFieldState()`

```js
// Fields turn green (valid) or red (invalid) as the user types
input.addEventListener('keyup', validateFunction);
input.addEventListener('blur',  validateFunction);
```

### Rules
- Email: must match `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- Username: 3–20 characters, letters/numbers/underscores only
- Password (login): minimum 6 characters
- Password (register): minimum 8 characters + strength scoring
- Confirm Password: must exactly match the password field

---

## 👁️ Password Toggle

A single reusable function handles all password fields using `data-target` attributes:

```html
<input type="password" id="reg-password" />
<button class="pwd-toggle" data-target="reg-password">
  <i class="bi bi-eye-fill"></i>
</button>
```

```js
document.querySelectorAll('.pwd-toggle').forEach(btn => {
  btn.addEventListener('click', function () {
    const input   = document.getElementById(this.dataset.target);
    input.type    = input.type === 'password' ? 'text' : 'password';
    icon.className = input.type === 'text' ? 'bi bi-eye-slash-fill' : 'bi bi-eye-fill';
  });
});
```

---

## 🔄 AJAX Simulation

The email and username availability check simulates a real API call using `Promise` + `setTimeout`:

```js
// Hard-coded "taken" values (mock database)
const TAKEN_EMAILS    = ['admin@gmail.com', 'test@gmail.com', 'demo@site.com'];
const TAKEN_USERNAMES = ['admin', 'root', 'vishal123'];

function fakeAjaxCheck(value, pool, delay = 550) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(pool.includes(value.toLowerCase()));
    }, delay);
  });
}
```

A **debounce pattern** prevents the check from firing on every single keystroke:

```js
clearTimeout(emailDebounce);
emailDebounce = setTimeout(async () => {
  const taken = await fakeAjaxCheck(val, TAKEN_EMAILS);
  // Show "Available ✔" or "Already taken ✖"
}, 500);
```

---

## 📱 Responsive Design

| Screen | Layout |
|---|---|
| Desktop (≥ 992px) | Two-column: brand panel on left, auth card on right |
| Tablet (576px – 991px) | Single column, brand panel stacked above card |
| Mobile (< 576px) | Single column, brand panel hidden to save space |

Bootstrap breakpoints and custom media queries in `style.css` handle all three views.

---

## 🔐 Login Flow

```
index.html (Login)
  → Enter demo@site.com / Demo@1234
  → Loading spinner (1.2s simulated request)
  → Success toast: "Login successful!"
  → Redirect to dashboard.html
  → Dashboard shows "Welcome back, Vishal Devasani!"
  → Logout button → back to index.html
```

---

## 🎨 Design Notes

- **Color palette:** Deep indigo-to-violet gradient (`#0f0c29 → #302b63 → #24243e`)
- **Accent:** Violet (`#7c6af7`) used for buttons, borders, and glow effects
- **Glassmorphism:** `backdrop-filter: blur(18px)` + semi-transparent backgrounds
- **Fonts:** Space Grotesk for headings, Inter for body text
- **Signature element:** Canvas 2D particle network — 70 animated dots with proximity connections

---

## 📸 GitHub Upload

```bash
git init
git add .
git commit -m "feat: Task 2 - Apex Auth UI - Responsive Login & Registration"
git remote add origin https://github.com/vishaldevasani/apex-auth-ui.git
git push -u origin main
```

---

*© 2026 Vishal Devasani — Future Interns Full Stack Web Development Internship — Task 2*
