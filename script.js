/* ============================================================
   script.js — Task 2 Login & Registration UI
   Features: DOM manipulation, form validation, AJAX simulation,
             password toggle, strength meter, particle canvas
   ============================================================ */

'use strict';

/* ============================================================
   1. PARTICLE CANVAS — Signature background animation
   ============================================================ */
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  let W, H, particles;
  const PARTICLE_COUNT = 70;
  const MAX_DIST       = 120;

  // Resize canvas to fill window
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  // Particle factory
  function createParticle() {
    return {
      x:   Math.random() * W,
      y:   Math.random() * H,
      vx:  (Math.random() - 0.5) * 0.45,
      vy:  (Math.random() - 0.5) * 0.45,
      r:   Math.random() * 1.8 + 0.4,
      a:   Math.random() * 0.55 + 0.1,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, createParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Update positions
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      // Wrap edges
      if (p.x < 0)  p.x = W;
      if (p.x > W)  p.x = 0;
      if (p.y < 0)  p.y = H;
      if (p.y > H)  p.y = 0;
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const opacity = (1 - dist / MAX_DIST) * 0.18;
          ctx.strokeStyle = `rgba(124, 106, 247, ${opacity})`;
          ctx.lineWidth   = 0.8;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Draw dots
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(167, 139, 250, ${p.a})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  init();
  draw();
})();


/* ============================================================
   2. TOAST NOTIFICATIONS
   ============================================================ */
function showToast(message, type = 'info') {
  // Create stack container if missing
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }

  const icons = { success: '✔', error: '✖', info: 'ℹ' };
  const toast  = document.createElement('div');
  toast.className = `toast-item ${type}`;
  toast.innerHTML = `<span>${icons[type] || icons.info}</span><span>${message}</span>`;
  stack.appendChild(toast);

  // Auto-remove after 3.5 seconds
  setTimeout(() => {
    toast.style.opacity    = '0';
    toast.style.transition = 'opacity 0.4s ease';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}


/* ============================================================
   3. HELPER UTILITIES
   ============================================================ */
const EMAIL_REGEX    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

// Taken email/username pool (simulated "database")
const TAKEN_EMAILS    = ['admin@gmail.com', 'test@gmail.com', 'user@example.com', 'demo@site.com'];
const TAKEN_USERNAMES = ['admin', 'root', 'superuser', 'vishal123', 'test_user'];

/**
 * Mark a field as valid, invalid, or neutral
 * @param {HTMLElement} input
 * @param {HTMLElement} msgEl
 * @param {'valid'|'invalid'|'neutral'} state
 * @param {string} message
 */
function setFieldState(input, msgEl, state, message = '') {
  input.classList.remove('is-valid', 'is-invalid');
  if (msgEl) msgEl.innerHTML = '';

  if (state === 'valid') {
    input.classList.add('is-valid');
    if (msgEl) {
      msgEl.innerHTML   = `<i class="bi bi-check-circle-fill"></i> ${message}`;
      msgEl.className   = 'field-msg success';
    }
  } else if (state === 'invalid') {
    input.classList.add('is-invalid');
    if (msgEl) {
      msgEl.innerHTML   = `<i class="bi bi-exclamation-circle-fill"></i> ${message}`;
      msgEl.className   = 'field-msg error';
    }
  } else {
    if (msgEl) msgEl.className = 'field-msg';
  }
}

/**
 * Simulate async AJAX check (setTimeout mimic)
 */
function fakeAjaxCheck(value, pool, delay = 550) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(pool.map(v => v.toLowerCase()).includes(value.toLowerCase()));
    }, delay);
  });
}


/* ============================================================
   4. PASSWORD STRENGTH METER
   ============================================================ */
function calcPasswordStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8)  score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^a-zA-Z0-9]/.test(pwd)) score++;
  return score; // 0–5
}

function updateStrengthBar(pwd, fillEl, labelEl) {
  if (!fillEl || !labelEl) return;

  const score    = calcPasswordStrength(pwd);
  const pct      = (score / 5) * 100;
  const colours  = ['', '#f87171', '#fbbf24', '#fbbf24', '#22d3a5', '#22d3a5'];
  const labels   = ['', 'Weak', 'Fair', 'Fair', 'Strong', 'Very Strong'];

  fillEl.style.width      = `${pct}%`;
  fillEl.style.background = colours[score] || 'transparent';
  labelEl.textContent     = pwd.length ? (labels[score] || '') : '';
}


/* ============================================================
   5. PASSWORD TOGGLE (show / hide)
   ============================================================ */
function bindPasswordToggles() {
  document.querySelectorAll('.pwd-toggle').forEach(btn => {
    btn.addEventListener('click', function () {
      const targetId = this.dataset.target;
      const input    = document.getElementById(targetId);
      if (!input) return;

      const isHidden = input.type === 'password';
      input.type     = isHidden ? 'text' : 'password';

      // Swap icon
      const icon = this.querySelector('i');
      if (icon) {
        icon.className = isHidden ? 'bi bi-eye-slash-fill' : 'bi bi-eye-fill';
      }
    });
  });
}


/* ============================================================
   6. LOGIN PAGE LOGIC (index.html)
   ============================================================ */
function initLoginPage() {
  const form      = document.getElementById('login-form');
  if (!form) return;

  const emailInput = document.getElementById('login-email');
  const pwdInput   = document.getElementById('login-password');
  const emailMsg   = document.getElementById('login-email-msg');
  const pwdMsg     = document.getElementById('login-pwd-msg');
  const submitBtn  = document.getElementById('login-btn');

  // ── Real-time validation on blur / keyup ──
  emailInput.addEventListener('keyup', () => validateLoginEmail());
  emailInput.addEventListener('blur',  () => validateLoginEmail());
  pwdInput.addEventListener('keyup',   () => validateLoginPwd());
  pwdInput.addEventListener('blur',    () => validateLoginPwd());

  function validateLoginEmail() {
    const val = emailInput.value.trim();
    if (!val) {
      setFieldState(emailInput, emailMsg, 'invalid', 'Email address is required.');
      return false;
    }
    if (!EMAIL_REGEX.test(val)) {
      setFieldState(emailInput, emailMsg, 'invalid', 'Enter a valid email address.');
      return false;
    }
    setFieldState(emailInput, emailMsg, 'valid', 'Looks good!');
    return true;
  }

  function validateLoginPwd() {
    const val = pwdInput.value;
    if (!val) {
      setFieldState(pwdInput, pwdMsg, 'invalid', 'Password is required.');
      return false;
    }
    if (val.length < 6) {
      setFieldState(pwdInput, pwdMsg, 'invalid', 'Password must be at least 6 characters.');
      return false;
    }
    setFieldState(pwdInput, pwdMsg, 'valid', 'Password entered.');
    return true;
  }

  // ── Submit (simulated AJAX login) ──
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    const emailOk = validateLoginEmail();
    const pwdOk   = validateLoginPwd();
    if (!emailOk || !pwdOk) {
      showToast('Please fix the errors above.', 'error');
      return;
    }

    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // Simulate network request (1.2s)
    await new Promise(r => setTimeout(r, 1200));

    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;

    // Simulate: hardcoded accepted credentials for demo
    const email    = emailInput.value.trim();
    const password = pwdInput.value;

    if (email === 'demo@site.com' && password === 'Demo@1234') {
      sessionStorage.setItem('apexAuthUser', 'Vishal Devasani');
      showToast('Login successful! Taking you to your dashboard…', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 1600);
    } else {
      showToast('Invalid credentials. Try demo@site.com / Demo@1234', 'error');
    }
  });
}


/* ============================================================
   7. REGISTRATION PAGE LOGIC (register.html)
   ============================================================ */
function initRegisterPage() {
  const form = document.getElementById('register-form');
  if (!form) return;

  const nameInput    = document.getElementById('reg-name');
  const emailInput   = document.getElementById('reg-email');
  const userInput    = document.getElementById('reg-username');
  const pwdInput     = document.getElementById('reg-password');
  const cpwdInput    = document.getElementById('reg-cpwd');
  const termsCheck   = document.getElementById('reg-terms');
  const submitBtn    = document.getElementById('register-btn');

  const namMsg    = document.getElementById('reg-name-msg');
  const emailMsg  = document.getElementById('reg-email-msg');
  const userMsg   = document.getElementById('reg-user-msg');
  const pwdMsg    = document.getElementById('reg-pwd-msg');
  const cpwdMsg   = document.getElementById('reg-cpwd-msg');
  const termsMsg  = document.getElementById('reg-terms-msg');

  const strengthFill  = document.getElementById('strength-fill');
  const strengthLabel = document.getElementById('strength-label');

  // ── AJAX-like debounce timers ──
  let emailDebounce, userDebounce;

  /* --- Name --- */
  function validateName() {
    const val = nameInput.value.trim();
    if (!val) { setFieldState(nameInput, namMsg, 'invalid', 'Full name is required.'); return false; }
    if (val.length < 2) { setFieldState(nameInput, namMsg, 'invalid', 'Name must be at least 2 characters.'); return false; }
    setFieldState(nameInput, namMsg, 'valid', 'Looks good!');
    return true;
  }
  nameInput.addEventListener('keyup', validateName);
  nameInput.addEventListener('blur',  validateName);

  /* --- Email with AJAX simulation --- */
  function handleEmailInput() {
    const val = emailInput.value.trim();

    if (!val) { setFieldState(emailInput, emailMsg, 'invalid', 'Email is required.'); return; }
    if (!EMAIL_REGEX.test(val)) { setFieldState(emailInput, emailMsg, 'invalid', 'Enter a valid email address.'); return; }

    // Show "checking" state
    const badge = emailMsg.querySelector('.availability-badge') || document.createElement('span');
    emailMsg.innerHTML = '';
    badge.className    = 'availability-badge checking';
    badge.innerHTML    = '<i class="bi bi-arrow-repeat"></i> Checking…';
    emailMsg.appendChild(badge);
    setFieldState(emailInput, null, 'neutral');

    clearTimeout(emailDebounce);
    emailDebounce = setTimeout(async () => {
      const taken = await fakeAjaxCheck(val, TAKEN_EMAILS);
      emailMsg.innerHTML = '';
      if (taken) {
        setFieldState(emailInput, null, 'invalid');
        const b = document.createElement('span');
        b.className = 'availability-badge taken';
        b.innerHTML = '<i class="bi bi-x-circle-fill"></i> Email already exists';
        emailMsg.appendChild(b);
      } else {
        setFieldState(emailInput, null, 'valid');
        const b = document.createElement('span');
        b.className = 'availability-badge available';
        b.innerHTML = '<i class="bi bi-check-circle-fill"></i> Email available';
        emailMsg.appendChild(b);
      }
    }, 500);
  }
  emailInput.addEventListener('keyup', handleEmailInput);
  emailInput.addEventListener('change', handleEmailInput);

  /* --- Username with AJAX simulation --- */
  function handleUsernameInput() {
    const val = userInput.value.trim();

    if (!val) { setFieldState(userInput, userMsg, 'invalid', 'Username is required.'); return; }
    if (!USERNAME_REGEX.test(val)) {
      setFieldState(userInput, userMsg, 'invalid', '3–20 chars; letters, numbers, underscores only.');
      return;
    }

    userMsg.innerHTML  = '';
    const badge = document.createElement('span');
    badge.className    = 'availability-badge checking';
    badge.innerHTML    = '<i class="bi bi-arrow-repeat"></i> Checking…';
    userMsg.appendChild(badge);
    setFieldState(userInput, null, 'neutral');

    clearTimeout(userDebounce);
    userDebounce = setTimeout(async () => {
      const taken = await fakeAjaxCheck(val, TAKEN_USERNAMES);
      userMsg.innerHTML = '';
      if (taken) {
        setFieldState(userInput, null, 'invalid');
        const b = document.createElement('span');
        b.className = 'availability-badge taken';
        b.innerHTML = '<i class="bi bi-x-circle-fill"></i> Username already taken';
        userMsg.appendChild(b);
      } else {
        setFieldState(userInput, null, 'valid');
        const b = document.createElement('span');
        b.className = 'availability-badge available';
        b.innerHTML = '<i class="bi bi-check-circle-fill"></i> Username available';
        userMsg.appendChild(b);
      }
    }, 500);
  }
  userInput.addEventListener('keyup', handleUsernameInput);
  userInput.addEventListener('change', handleUsernameInput);

  /* --- Password --- */
  function validatePassword() {
    const val = pwdInput.value;
    updateStrengthBar(val, strengthFill, strengthLabel);
    if (!val) { setFieldState(pwdInput, pwdMsg, 'invalid', 'Password is required.'); return false; }
    if (val.length < 8) { setFieldState(pwdInput, pwdMsg, 'invalid', 'Password must be at least 8 characters.'); return false; }
    setFieldState(pwdInput, pwdMsg, 'valid', 'Password strength: OK');
    // Re-check confirm
    if (cpwdInput.value) validateConfirmPwd();
    return true;
  }
  pwdInput.addEventListener('keyup', validatePassword);
  pwdInput.addEventListener('blur',  validatePassword);

  /* --- Confirm Password --- */
  function validateConfirmPwd() {
    const val  = cpwdInput.value;
    const orig = pwdInput.value;
    if (!val) { setFieldState(cpwdInput, cpwdMsg, 'invalid', 'Please confirm your password.'); return false; }
    if (val !== orig) { setFieldState(cpwdInput, cpwdMsg, 'invalid', 'Passwords do not match.'); return false; }
    setFieldState(cpwdInput, cpwdMsg, 'valid', 'Passwords match!');
    return true;
  }
  cpwdInput.addEventListener('keyup', validateConfirmPwd);
  cpwdInput.addEventListener('blur',  validateConfirmPwd);

  /* --- Terms --- */
  function validateTerms() {
    if (!termsCheck.checked) {
      setFieldState(termsCheck, termsMsg, 'invalid', 'You must accept the terms.');
      return false;
    }
    setFieldState(termsCheck, termsMsg, 'valid', 'Terms accepted.');
    return true;
  }
  termsCheck.addEventListener('change', validateTerms);

  /* --- Submit --- */
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    // Run all validators
    const results = [
      validateName(),
      validatePassword(),
      validateConfirmPwd(),
      validateTerms(),
    ];

    // Email/username are async — check field state
    const emailOk    = emailInput.classList.contains('is-valid');
    const usernameOk = userInput.classList.contains('is-valid');

    if (results.includes(false) || !emailOk || !usernameOk) {
      if (!emailOk)    setFieldState(emailInput, emailMsg, 'invalid', 'Valid, available email required.');
      if (!usernameOk) setFieldState(userInput, userMsg, 'invalid', 'Valid, available username required.');
      showToast('Please fix all errors before submitting.', 'error');
      return;
    }

    // Loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    await new Promise(r => setTimeout(r, 1400));

    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;

    // Show success modal
    document.getElementById('success-modal').classList.add('show');
    document.getElementById('modal-username').textContent = userInput.value;
  });

  /* --- Modal close --- */
  const goLoginBtn = document.getElementById('modal-go-login');
  if (goLoginBtn) {
    goLoginBtn.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }
}


/* ============================================================
   8. FORGOT PASSWORD MODAL (index.html)
   ============================================================ */
function initForgotPassword() {
  const link    = document.getElementById('forgot-link');
  const modal   = document.getElementById('forgot-modal');
  const closeBtn = document.getElementById('forgot-close');
  const sendBtn  = document.getElementById('forgot-send');
  const fpEmail  = document.getElementById('fp-email');

  if (!link || !modal) return;

  link.addEventListener('click', (e) => {
    e.preventDefault();
    modal.classList.add('show');
  });

  closeBtn && closeBtn.addEventListener('click', () => modal.classList.remove('show'));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('show');
  });

  sendBtn && sendBtn.addEventListener('click', async () => {
    const val = fpEmail.value.trim();
    if (!EMAIL_REGEX.test(val)) {
      showToast('Enter a valid email address.', 'error');
      return;
    }
    sendBtn.textContent = 'Sending…';
    sendBtn.disabled    = true;
    await new Promise(r => setTimeout(r, 1000));
    modal.classList.remove('show');
    showToast('Password reset link sent! (Demo — no real email sent)', 'success');
    sendBtn.textContent = 'Send Reset Link';
    sendBtn.disabled    = false;
  });
}


/* ============================================================
   9. BOOT — run on DOM ready
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  bindPasswordToggles();
  initLoginPage();
  initRegisterPage();
  initForgotPassword();
});
