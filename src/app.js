import { createStore } from "./core/TaskStore.js";
import { Storage } from "./utils/storage.js";

(() => {
  "use strict";

  const STORAGE_KEY = "guilt-free-tasks:v2";
  const THEME_KEY = "guilt-free-tasks:theme";
  const store = createStore();

  // DOM Elements
  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const themeToggle = document.getElementById("theme-toggle");

  // Theme Logic
  const applyTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    Storage.set(THEME_KEY, theme);
  };

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // Initialize Theme
  const savedTheme = Storage.get(THEME_KEY) || "light";
  applyTheme(savedTheme);

  // Load Data
  store.load(Storage.get(STORAGE_KEY));

  // Render Logic
  function render() {
    const tasks = store.getTasks();
    taskList.innerHTML = "";

    tasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task-list__item";
      if (task.done) li.classList.add("task-list__item--done");

      li.innerHTML = `
                <input type="checkbox" class="task-list__checkbox" ${task.done ? "checked" : ""} aria-label="Mark ${task.text} as done">
                <span class="task-list__text">${task.text}</span>
                <button type="button" class="task-list__delete" aria-label="Delete task">×</button>
            `;

      // Setup Events per item
      const checkbox = li.querySelector(".task-list__checkbox");
      const deleteBtn = li.querySelector(".task-list__delete");

      checkbox.addEventListener("change", () => {
        store.toggle(task.id);
        save();
        render();
      });

      deleteBtn.addEventListener("click", () => {
        store.remove(task.id);
        save();
        render();
      });

      taskList.appendChild(li);
    });

    emptyState.hidden = tasks.length > 0;
  }

  function save() {
    Storage.set(STORAGE_KEY, store.serialize());
  }

  // Add Task Event
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!store.add(input.value)) return;
    input.value = "";
    input.focus();
    save();
    render();
  });

  // Initial Render
  render();
})();
