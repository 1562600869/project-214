/**
 * Toast Component - Behavior Logic
 * Handles creation, auto-dismiss, and manual close of toast notifications.
 */

const ICONS = {
  success: '<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>',
  error: '<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>',
  warning: '<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>',
  info: '<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg>',
};

let container = null;

/**
 * Ensure the toast container element exists in the DOM.
 */
function ensureContainer() {
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    container.setAttribute('aria-label', 'Notifications');
    document.body.appendChild(container);
  }
  return container;
}

/**
 * Show a toast notification.
 *
 * @param {Object}  options
 * @param {string}  options.type      - 'success' | 'error' | 'warning' | 'info'
 * @param {string}  options.title     - Toast title text
 * @param {string}  options.message   - Toast body text
 * @param {number}  [options.duration=5000] - Auto-dismiss time in ms (0 = no auto-dismiss)
 */
function showToast({ type = 'info', title = '', message = '', duration = 5000 }) {
  const host = ensureContainer();

  // --- Build toast element ---
  const el = document.createElement('div');
  el.className = `toast toast--${type} toast--entering`;
  el.setAttribute('role', 'alert');
  el.setAttribute('aria-live', 'polite');
  el.setAttribute('aria-atomic', 'true');

  el.innerHTML = `
    <span class="toast__icon" aria-hidden="true">${ICONS[type] || ICONS.info}</span>
    <div class="toast__content">
      <p class="toast__title"></p>
      <p class="toast__message"></p>
    </div>
    <button class="toast__close" aria-label="Close notification">
      <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
      </svg>
    </button>
    ${duration > 0 ? '<div class="toast__progress" style="animation-duration:' + duration + 'ms"></div>' : ''}
  `;

  // Set text content safely (avoid innerHTML for user-provided strings)
  el.querySelector('.toast__title').textContent = title;
  el.querySelector('.toast__message').textContent = message;

  // --- Close button handler ---
  el.querySelector('.toast__close').addEventListener('click', () => dismissToast(el));

  // --- Hover pauses auto-dismiss ---
  let timeoutId = null;
  let remainingTime = duration;
  let startTime = 0;

  function startTimer() {
    if (remainingTime <= 0) return;
    startTime = Date.now();
    timeoutId = setTimeout(() => dismissToast(el), remainingTime);
  }

  function pauseTimer() {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
      remainingTime -= Date.now() - startTime;
    }
  }

  el.addEventListener('mouseenter', pauseTimer);
  el.addEventListener('mouseleave', startTimer);

  // Append and start auto-dismiss
  host.appendChild(el);
  if (duration > 0) startTimer();

  return el;
}

/**
 * Dismiss a toast with exit animation, then remove from DOM.
 */
function dismissToast(el) {
  if (el.classList.contains('toast--exiting')) return; // prevent double-dismiss

  el.classList.remove('toast--entering');
  el.classList.add('toast--exiting');

  el.addEventListener('animationend', () => {
    el.remove();
  }, { once: true });

  // Fallback removal in case animationend doesn't fire
  setTimeout(() => {
    if (el.parentNode) el.remove();
  }, 500);
}

// Export for demo buttons
window.showToast = showToast;
window.dismissToast = dismissToast;
