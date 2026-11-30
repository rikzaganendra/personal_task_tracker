// Guilt-Free Tasks — UI layer
import { createStore } from "./src/store.js";

(() => {
  "use strict";

  const STORAGE_KEY = "guilt-free-tasks:v2";
  const THEME_KEY = "guilt-free-tasks:theme";
  const TOAST_DURATION = 5000;
  const store = createStore();

  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const themeToggle = document.getElementById("theme-toggle");
  const toastRoot = document.getElementById("toast-root");

  let toastTimer;
  let activeToast = null;

  // ---------- Theme ----------
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0c0a09" : "#fafaf9");
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return applyTheme(saved);
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme;
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // ---------- Persistence ----------
  function loadTasks() {
    try {
      store.load(localStorage.getItem(STORAGE_KEY));
    } catch (err) {
      console.warn("[GF-Tasks] Failed to load:", err);
      store.load(null);
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, store.serialize());
    } catch (err) {
      console.warn("[GF-Tasks] Failed to save:", err);
    }
  }

  // ---------- Render ----------
  const TRASH_ICON = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
        </svg>
    `;

  function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = "task-list__item";
    if (task.done) li.classList.add("task-list__item--done");
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-list__checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as done`);

    const span = document.createElement("span");
    span.className = "task-list__text";
    span.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "task-list__delete";
    deleteBtn.innerHTML = TRASH_ICON;
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    return li;
  }

  function render() {
    const tasks = store.getTasks();
    const fragment = document.createDocumentFragment();
    tasks.forEach((task) => fragment.appendChild(createTaskElement(task)));
    taskList.innerHTML = "";
    taskList.appendChild(fragment);
    emptyState.hidden = tasks.length > 0;
  }

  // ---------- Toast (dynamic injection) ----------
  function showToast(message, onUndo) {
    // Hapus toast lama kalau ada (dengan animasi keluar)
    if (activeToast) {
      dismissToast(activeToast, false);
    }

    // Buat toast baru — TIDAK ADA di DOM sebelum ini
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");

    const msg = document.createElement("span");
    msg.className = "toast__message";
    msg.textContent = message;

    const undoBtn = document.createElement("button");
    undoBtn.type = "button";
    undoBtn.className = "toast__undo";
    undoBtn.textContent = "Undo";

    const progress = document.createElement("div");
    progress.className = "toast__progress";

    undoBtn.addEventListener("click", () => {
      if (typeof onUndo === "function") onUndo();
      dismissToast(toast, true);
    });

    toast.appendChild(msg);
    toast.appendChild(undoBtn);
    toast.appendChild(progress);
    toastRoot.appendChild(toast);

    activeToast = toast;

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dismissToast(toast, true), TOAST_DURATION);

    return toast;
  }

  function dismissToast(toast, animate = true) {
    if (!toast || !toast.parentNode) return;

    const finish = () => {
      toast.remove();
      if (activeToast === toast) activeToast = null;
    };

    if (!animate) return finish();

    toast.classList.add("toast--leaving");
    toast.addEventListener("animationend", finish, { once: true });
  }

  // ---------- Events ----------
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!store.add(input.value)) return;
    input.value = "";
    input.focus();
    saveTasks();
    render();
  });

  taskList.addEventListener("change", (event) => {
    if (!event.target.matches(".task-list__checkbox")) return;
    const li = event.target.closest(".task-list__item");
    if (!store.toggle(li.dataset.id)) return;
    saveTasks();
    render();
  });

  taskList.addEventListener("click", (event) => {
    if (!event.target.closest(".task-list__delete")) return;
    const li = event.target.closest(".task-list__item");
    const result = store.remove(li.dataset.id);
    if (!result) return;
    saveTasks();
    render();
    showToast(`Deleted "${result.task.text}".`, () => {
      store.insert(result.task, result.index);
      saveTasks();
      render();
    });
  });

  document.addEventListener("keydown", (event) => {
    const mod = event.ctrlKey || event.metaKey;

    if (mod && event.key === "z" && !event.shiftKey) {
      event.preventDefault();
      if (store.undo()) {
        saveTasks();
        render();
      }
      return;
    }
    if (mod && (event.key === "y" || (event.shiftKey && event.key === "Z"))) {
      event.preventDefault();
      if (store.redo()) {
        saveTasks();
        render();
      }
      return;
    }
    if (event.key === "n" && !mod && event.target === document.body) {
      event.preventDefault();
      input.focus();
      return;
    }
    if (event.key === "Escape") {
      if (activeToast) dismissToast(activeToast, true);
      if (document.activeElement === input) input.blur();
    }
  });

  // ---------- Init ----------
  initTheme();
  loadTasks();
  render();

  // ---------- Service Worker ----------
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("service-worker.js").catch((err) => {
        console.warn("[GF-Tasks] SW registration failed:", err);
      });
    });
  }
})();
