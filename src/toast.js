/* =========================================================================
   Minimal controller that makes the .toast component runnable.
   -------------------------------------------------------------------------
   Lifecycle of a single toast:
     1. Create the node with role="alert" + aria-live="polite".
     2. Append it to the persistent .toast-region (entrance animation runs).
     3. After `duration` ms, add .toast--leaving (exit animation runs).
     4. On `animationend` of the exit animation, remove the node from the DOM.
   ========================================================================= */

(function () {
  "use strict";

  var region = document.querySelector(".toast-region");

  /**
   * Show a toast message.
   * @param {string} message      Text announced to screen readers and shown.
   * @param {object} [options]
   * @param {("info"|"success"|"error")} [options.variant="info"] Visual style.
   * @param {string} [options.title]      Optional bold heading.
   * @param {number} [options.duration=4000] Hold time before auto-dismiss (ms).
   */
  function showToast(message, options) {
    options = options || {};
    var variant = options.variant || "info";
    var duration = typeof options.duration === "number" ? options.duration : 4000;

    var toast = document.createElement("div");
    toast.className = "toast toast--" + variant;
    // Both attributes are set explicitly: role="alert" announces the message,
    // aria-live="polite" downgrades the implicit "assertive" politeness so the
    // screen reader finishes its current utterance before reading the toast.
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "polite");

    var body = document.createElement("div");
    body.className = "toast__body";

    if (options.title) {
      var titleEl = document.createElement("p");
      titleEl.className = "toast__title";
      titleEl.textContent = options.title;
      body.appendChild(titleEl);
    }

    var messageEl = document.createElement("p");
    messageEl.className = "toast__message";
    messageEl.textContent = message;
    body.appendChild(messageEl);

    toast.appendChild(body);
    region.appendChild(toast);

    // Schedule auto-dismiss.
    var hideTimer = window.setTimeout(function () {
      dismiss(toast);
    }, duration);

    // Allow manual dismissal on click as well.
    toast.addEventListener("click", function () {
      window.clearTimeout(hideTimer);
      dismiss(toast);
    });
  }

  function dismiss(toast) {
    if (toast.classList.contains("toast--leaving")) {
      return;
    }
    toast.classList.add("toast--leaving");
    toast.addEventListener(
      "animationend",
      function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      },
      { once: true }
    );
  }

  // Expose for the demo buttons.
  window.showToast = showToast;
})();
