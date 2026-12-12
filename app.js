/* TEB3213 / TFB2143 Computer Forensic Interactive Study Guide
   Offline Scripts — Theme Toggle, Progress Tracking & Exam Answer Controls */

(function () {
  const THEME_KEY = "cf_study_theme";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "light";
    applyTheme(saved);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const next = current === "dark" ? "light" : "dark";
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
      });
    }
  }

  function updateModuleProgress() {
    const checkboxes = Array.from(document.querySelectorAll("input[data-progress-key]"));
    if (checkboxes.length === 0) return;

    let doneCount = 0;
    checkboxes.forEach(function (cb) {
      const key = cb.getAttribute("data-progress-key");
      const saved = localStorage.getItem(key) === "1";
      cb.checked = saved;
      if (saved) doneCount++;
      const label = cb.closest(".studied-toggle");
      if (label) {
        label.classList.toggle("done", saved);
      }
    });

    const total = checkboxes.length;
    const pct = Math.round((doneCount / total) * 100);
    const pill = document.getElementById("module-progress-text");
    if (pill) {
      pill.textContent = doneCount + " / " + total + " studied (" + pct + "%)";
    }
    const bar = document.getElementById("module-progress-bar");
    if (bar) {
      bar.style.width = pct + "%";
    }
  }

  function initModuleCheckboxes() {
    const checkboxes = document.querySelectorAll("input[data-progress-key]");
    checkboxes.forEach(function (cb) {
      cb.addEventListener("change", function () {
        const key = cb.getAttribute("data-progress-key");
        localStorage.setItem(key, cb.checked ? "1" : "0");
        updateModuleProgress();
      });
    });
    updateModuleProgress();
  }

  function initDashboardProgress() {
    const moduleStats = document.querySelectorAll("[data-module-keys]");
    if (moduleStats.length === 0) return;

    let totalAll = 0;
    let doneAll = 0;

    moduleStats.forEach(function (el) {
      const keys = el.getAttribute("data-module-keys").split(",").map(function (s) {
        return s.trim();
      }).filter(Boolean);

      let done = 0;
      keys.forEach(function (k) {
        if (localStorage.getItem(k) === "1") done++;
      });

      totalAll += keys.length;
      doneAll += done;
      const pct = keys.length > 0 ? Math.round((done / keys.length) * 100) : 0;
      el.textContent = done + " / " + keys.length + " topics (" + pct + "%)";
    });

    const overallText = document.getElementById("overall-progress-text");
    const overallBar = document.getElementById("overall-progress-bar");
    if (overallText && overallBar) {
      const overallPct = totalAll > 0 ? Math.round((doneAll / totalAll) * 100) : 0;
      overallText.textContent = doneAll + " / " + totalAll + " active topics completed (" + overallPct + "%)";
      overallBar.style.width = overallPct + "%";
    }
  }

  function initAnswerControls() {
    const toggleAllBtn = document.getElementById("toggle-all-answers");
    if (!toggleAllBtn) return;

    toggleAllBtn.addEventListener("click", function () {
      const boxes = Array.from(document.querySelectorAll("details.answer-box"));
      if (boxes.length === 0) return;
      const anyClosed = boxes.some(function (d) { return !d.open; });
      boxes.forEach(function (d) { d.open = anyClosed; });
      toggleAllBtn.textContent = anyClosed ? "Hide All Model Answers" : "Show All Model Answers";
    });
  }

  function initExamTimer() {
    const display = document.getElementById("exam-timer");
    if (!display) return;

    const startBtn = document.getElementById("timer-start");
    const pauseBtn = document.getElementById("timer-pause");
    const resetBtn = document.getElementById("timer-reset");
    const TOTAL_SECONDS = 3 * 60 * 60;
    let remaining = TOTAL_SECONDS;
    let intervalId = null;

    function formatTime(sec) {
      const h = String(Math.floor(sec / 3600)).padStart(2, "0");
      const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      return h + ":" + m + ":" + s;
    }

    function render() {
      display.textContent = formatTime(remaining);
    }

    if (startBtn) {
      startBtn.addEventListener("click", function () {
        if (intervalId !== null) return;
        intervalId = window.setInterval(function () {
          if (remaining > 0) {
            remaining--;
            render();
          } else {
            window.clearInterval(intervalId);
            intervalId = null;
          }
        }, 1000);
      });
    }

    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        if (intervalId !== null) {
          window.clearInterval(intervalId);
          intervalId = null;
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (intervalId !== null) {
          window.clearInterval(intervalId);
          intervalId = null;
        }
        remaining = TOTAL_SECONDS;
        render();
      });
    }

    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initModuleCheckboxes();
    initDashboardProgress();
    initAnswerControls();
    initExamTimer();
  });
})();
