import { createStore, MAX_TODAY_TASKS } from "./core/TaskStore.js";
import { Storage } from "./utils/storage.js";

(() => {
    "use strict";

    const STORAGE_KEY = "guilt-free-tasks:v3";
    const THEME_KEY = "guilt-free-tasks:theme";
    const store = createStore();

    let currentFilter = "all";

    // DOM
    const todayList = document.getElementById("task-list");
    const backlogList = document.getElementById("backlog-list");
    const emptyState = document.getElementById("empty-state");
    const backlogEmpty = document.getElementById("backlog-empty");
    const limitMsg = document.getElementById("limit-message");

    const formToday = document.getElementById("task-form");
    const inputToday = document.getElementById("task-input");
    const formBacklog = document.getElementById("backlog-form");
    const inputBacklog = document.getElementById("backlog-input");

    const filtersContainer = document.getElementById("filters");
    const resetBtn = document.getElementById("reset-day-btn");
    const themeToggle = document.getElementById("theme-toggle");

    // --- THEME ---
    const applyTheme = (theme) => {
        document.documentElement.dataset.theme = theme;
        Storage.set(THEME_KEY, theme);
    };
    themeToggle.addEventListener("click", () => {
        const current = document.documentElement.dataset.theme || "light";
        applyTheme(current === "dark" ? "light" : "dark");
    });
    applyTheme(Storage.get(THEME_KEY) || "light");

    // --- DATA ---
    store.load(Storage.get(STORAGE_KEY));

    // --- RENDER ---
    function render() {
        const todayTasks = store.getTodayTasks();
        const backlogTasks = store.getBacklogTasks();

        // 1. Limit Logic UI
        const isLimitReached = todayTasks.length >= MAX_TODAY_TASKS;
        inputToday.disabled = isLimitReached;
        limitMsg.hidden = !isLimitReached;

        // 2. Render Today
        const filteredToday = todayTasks.filter((task) => {
            if (currentFilter === "active") return !task.done;
            if (currentFilter === "completed") return task.done;
            return true;
        });

        todayList.innerHTML = "";
        filteredToday.forEach((task) => {
            todayList.appendChild(createTaskElement(task, "today"));
        });
        emptyState.hidden = filteredToday.length > 0;

        // 3. Render Backlog
        backlogList.innerHTML = "";
        backlogTasks.forEach((task) => {
            backlogList.appendChild(createTaskElement(task, "backlog"));
        });
        backlogEmpty.hidden = backlogTasks.length > 0;
    }

    // --- CREATE ELEMENT ---
    function createTaskElement(task, listType) {
        const li = document.createElement("li");
        li.className = "task-list__item";
        if (task.done) li.classList.add("task-list__item--done");
        li.dataset.id = task.id;

        let actionBtn = "";
        if (listType === "backlog") {
            actionBtn = `<button type="button" class="btn-move">Move to Today</button>`;
        }

        li.innerHTML = `
            <input type="checkbox" class="task-list__checkbox" ${task.done ? "checked" : ""}>
            <span class="task-list__text" title="Double-click to edit">${task.text}</span>
            ${actionBtn}
            <button type="button" class="task-list__delete">×</button>
        `;

        // Events
        const checkbox = li.querySelector(".task-list__checkbox");
        const textSpan = li.querySelector(".task-list__text");
        const deleteBtn = li.querySelector(".task-list__delete");
        const moveBtn = li.querySelector(".btn-move");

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

        if (moveBtn) {
            moveBtn.addEventListener("click", () => {
                if (store.moveTask(task.id, "today")) {
                    save();
                    render();
                } else {
                    alert("Today is full! Finish something first.");
                }
            });
        }

        textSpan.addEventListener("dblclick", () => {
            const inputEdit = document.createElement("input");
            inputEdit.type = "text";
            inputEdit.className = "task-list__edit-input";
            inputEdit.value = task.text;

            li.replaceChild(inputEdit, textSpan);
            inputEdit.focus();

            const saveEdit = () => {
                if (store.updateText(task.id, inputEdit.value)) save();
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

        return li;
    }

    function save() {
        Storage.set(STORAGE_KEY, store.serialize());
    }

    // --- EVENTS ---
    formToday.addEventListener("submit", (e) => {
        e.preventDefault();
        if (store.add(inputToday.value, "today")) {
            inputToday.value = "";
            save();
            render();
        }
    });

    formBacklog.addEventListener("submit", (e) => {
        e.preventDefault();
        if (store.add(inputBacklog.value, "backlog")) {
            inputBacklog.value = "";
            save();
            render();
        }
    });

    filtersContainer.addEventListener("click", (e) => {
        if (!e.target.matches(".filter-btn")) return;
        document
            .querySelectorAll(".filter-btn")
            .forEach((b) => b.classList.remove("active"));
        e.target.classList.add("active");
        currentFilter = e.target.dataset.filter;
        render();
    });

    resetBtn.addEventListener("click", () => {
        if (
            confirm(
                "Move unfinished tasks to Backlog and start fresh tomorrow?",
            )
        ) {
            store.resetDay();
            save();
            render();
        }
    });
    // --- ZEN MODE ---
    const zenToggle = document.getElementById("zen-toggle");
    zenToggle.addEventListener("click", () => {
        document.body.classList.toggle("zen-mode");
        if (document.body.classList.contains("zen-mode")) {
            // Pindahkan tugas pertama yang belum selesai ke paling atas
            const todayTasks = store.getTodayTasks().filter((t) => !t.done);
            if (todayTasks.length > 0) {
                // Render ulang agar tugas pertama yang aktif ada di paling atas
                render();
            }
        }
    });

    // --- KEYBOARD NAVIGATION (J/K untuk navigasi, Space untuk centang) ---
    let selectedIndex = -1;
    document.addEventListener("keydown", (e) => {
        if (e.target.tagName === "INPUT") return; // Jangan ganggu saat ngetik

        const items = Array.from(
            document.querySelectorAll("#task-list .task-list__item"),
        );
        if (!items.length) return;

        if (e.key === "j" || e.key === "ArrowDown") {
            selectedIndex = (selectedIndex + 1) % items.length;
            items.forEach(
                (item, i) =>
                    (item.style.outline =
                        i === selectedIndex
                            ? "2px solid var(--accent-color)"
                            : "none"),
            );
        } else if (e.key === "k" || e.key === "ArrowUp") {
            selectedIndex =
                selectedIndex <= 0 ? items.length - 1 : selectedIndex - 1;
            items.forEach(
                (item, i) =>
                    (item.style.outline =
                        i === selectedIndex
                            ? "2px solid var(--accent-color)"
                            : "none"),
            );
        } else if (e.key === "Escape") {
            document.body.classList.remove("zen-mode");
        } else if (e.key === " " && selectedIndex >= 0) {
            e.preventDefault();
            const checkbox = items[selectedIndex].querySelector(
                ".task-list__checkbox",
            );
            if (checkbox) checkbox.click();
        }
    });

    // --- EXPORT / IMPORT ---
    const exportBtn = document.getElementById("export-btn");
    const importInput = document.getElementById("import-input");

    exportBtn.addEventListener("click", () => {
        const dataStr =
            "data:text/json;charset=utf-8," +
            encodeURIComponent(store.serialize());
        const downloadAnchorNode = document.createElement("a");
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute(
            "download",
            "guilt-free-tasks-backup.json",
        );
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    });

    importInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = event.target.result;
                store.load(json);
                save();
                render();
                alert("Data imported successfully!");
            } catch (err) {
                alert("Invalid backup file.");
            }
        };
        reader.readAsText(file);
    });
    render();
})();
