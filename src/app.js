import { createStore } from "./core/TaskStore.js";
import { Storage } from "./utils/storage.js";

(() => {
  "use strict";

  const STORAGE_KEY = "guilt-free-tasks:v2";
  const THEME_KEY = "guilt-free-tasks:theme";
  const store = createStore();

  // State UI
  let currentFilter = "all";
  let draggedId = null;

  // DOM Elements
  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const themeToggle = document.getElementById("theme-toggle");
  const filtersContainer = document.getElementById("filters");

  // Theme Logic (Sama seperti Sprint 1)
  const applyTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    Storage.set(THEME_KEY, theme);
  };
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });
  applyTheme(Storage.get(THEME_KEY) || "light");

  // Load Data
  store.load(Storage.get(STORAGE_KEY));

  // RENDER LOGIC
  function render() {
    const allTasks = store.getTasks();

    // Filter tasks
    const filteredTasks = allTasks.filter((task) => {
      if (currentFilter === "active") return !task.done;
      if (currentFilter === "completed") return task.done;
      return true;
    });

    taskList.innerHTML = "";

    filteredTasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task-list__item";
      if (task.done) li.classList.add("task-list__item--done");
      li.dataset.id = task.id;
      li.setAttribute("draggable", "true"); // Aktifkan Drag

      li.innerHTML = `
                <input type="checkbox" class="task-list__checkbox" ${task.done ? "checked" : ""} aria-label="Mark done">
                <span class="task-list__text" title="Double-click to edit">${task.text}</span>
                <button type="button" class="task-list__delete" aria-label="Delete task">×</button>
            `;

      setupTaskEvents(li, task);
      taskList.appendChild(li);
    });

    emptyState.hidden = filteredTasks.length > 0;
  }

  function save() {
    Storage.set(STORAGE_KEY, store.serialize());
  }

  // SETUP EVENTS PER TASK (Checkbox, Delete, Edit, Drag & Drop)
  function setupTaskEvents(li, task) {
    const checkbox = li.querySelector(".task-list__checkbox");
    const textSpan = li.querySelector(".task-list__text");
    const deleteBtn = li.querySelector(".task-list__delete");

    // 1. Toggle Done
    checkbox.addEventListener("change", () => {
      store.toggle(task.id);
      save();
      render();
    });

    // 2. Delete
    deleteBtn.addEventListener("click", () => {
      store.remove(task.id);
      save();
      render();
    });

    // 3. Inline Edit (Double Click)
    textSpan.addEventListener("dblclick", () => {
      const inputEdit = document.createElement("input");
      inputEdit.type = "text";
      inputEdit.className = "task-list__edit-input";
      inputEdit.value = task.text;

      li.replaceChild(inputEdit, textSpan);
      inputEdit.focus();

      const saveEdit = () => {
        if (store.updateText(task.id, inputEdit.value)) {
          save();
        }
        render();
      };

      inputEdit.addEventListener("blur", saveEdit);
      inputEdit.addEventListener("keydown", (e) => {
        if (e.key === "Enter") inputEdit.blur();
        if (e.key === "Escape") {
          inputEdit.value = task.text;
          inputEdit.blur();
        }
      });
    });

    // 4. Drag & Drop Events
    li.addEventListener("dragstart", (e) => {
      draggedId = task.id;
      li.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
    });

    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
      draggedId = null;
    });

    li.addEventListener("dragover", (e) => {
      e.preventDefault();
      li.classList.add("drag-over");
    });

    li.addEventListener("dragleave", () => {
      li.classList.remove("drag-over");
    });

    li.addEventListener("drop", (e) => {
      e.preventDefault();
      li.classList.remove("drag-over");
      if (draggedId && draggedId !== task.id) {
        store.reorder(draggedId, task.id);
        save();
        render();
      }
    });
  }

  // ADD TASK
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!store.add(input.value)) return;
    input.value = "";
    input.focus();
    save();
    render();
  });

  // FILTER EVENTS
  filtersContainer.addEventListener("click", (e) => {
    if (!e.target.matches(".filter-btn")) return;

    // Update UI active state
    document
      .querySelectorAll(".filter-btn")
      .forEach((btn) => btn.classList.remove("active"));
    e.target.classList.add("active");

    // Update State & Render
    currentFilter = e.target.dataset.filter;
    render();
  });

  // Initial Render
  render();
})();
