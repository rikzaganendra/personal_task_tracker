// Guilt-Free Tasks — UI layer
import { createStore } from "./src/store.js";

(() => {
  "use strict";

  const STORAGE_KEY = "guilt-free-tasks:v2";
  const THEME_KEY = "guilt-free-tasks:theme";
  const store = createStore();

  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const themeToggle = document.getElementById("theme-toggle");
  const toast = document.getElementById("toast");
  const toastMessage = toast.querySelector(".toast__message");
  const toastUndo = toast.querySelector(".toast__undo");

  let toastTimer;
  let pendingUndo = null;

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
    deleteBtn.textContent = "×";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    return li;
  }

  function render() {
    const fragment = document.createDocumentFragment();
    store
      .getTasks()
      .forEach((task) => fragment.appendChild(createTaskElement(task)));
    taskList.innerHTML = "";
    taskList.appendChild(fragment);
    emptyState.hidden = store.getTasks().length > 0;
  }

  // ---------- Toast ----------
  function showToast(message, onUndo) {
    toastMessage.textContent = message;
    toast.hidden = false;
    pendingUndo = onUndo;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 5000);
  }

  function hideToast() {
    toast.hidden = true;
    pendingUndo = null;
    clearTimeout(toastTimer);
  }

  toastUndo.addEventListener("click", () => {
    if (typeof pendingUndo === "function") pendingUndo();
    hideToast();
  });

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
    if (!event.target.matches(".task-list__delete")) return;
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
    if (key === "Escape") {
      hideToast();
      if (document.activeElement === input) input.blur();
    }
  });

  // ---------- Init ----------
  initTheme();
  loadTasks();
  render();
})();

// ---------- Service Worker ----------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch((err) => {
      console.warn("[GF-Tasks] SW registration failed:", err);
    });
  });
}
