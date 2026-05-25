const STORAGE_KEY = "focus-board.tasks";

const initialTasks = [
  {
    id: createTaskId(),
    title: "Review the Git workflow",
    priority: "high",
    done: false,
    createdAt: new Date().toISOString()
  },
  {
    id: createTaskId(),
    title: "Push a small project to GitHub",
    priority: "medium",
    done: false,
    createdAt: new Date().toISOString()
  },
  {
    id: createTaskId(),
    title: "Keep the README useful",
    priority: "low",
    done: true,
    createdAt: new Date().toISOString()
  }
];

const elements = {
  form: document.querySelector("#task-form"),
  input: document.querySelector("#task-input"),
  priority: document.querySelector("#priority-input"),
  list: document.querySelector("#task-list"),
  empty: document.querySelector("#empty-state"),
  tabs: document.querySelectorAll(".tab"),
  clearDone: document.querySelector("#clear-done"),
  totalCount: document.querySelector("#total-count"),
  openCount: document.querySelector("#open-count"),
  doneCount: document.querySelector("#done-count")
};

let tasks = loadTasks();
let currentFilter = "all";

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = elements.input.value.trim();
  if (!title) {
    elements.input.focus();
    return;
  }

  tasks.unshift({
    id: createTaskId(),
    title,
    priority: elements.priority.value,
    done: false,
    createdAt: new Date().toISOString()
  });

  elements.form.reset();
  elements.priority.value = "medium";
  saveTasks();
  render();
});

elements.tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    currentFilter = tab.dataset.filter;
    elements.tabs.forEach((item) => {
      const isActive = item === tab;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-selected", String(isActive));
    });
    render();
  });
});

elements.clearDone.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  render();
});

elements.list.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const item = button.closest("[data-task-id]");
  if (!item) {
    return;
  }

  const taskId = item.dataset.taskId;
  if (button.dataset.action === "toggle") {
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, done: !task.done } : task
    );
  }

  if (button.dataset.action === "delete") {
    tasks = tasks.filter((task) => task.id !== taskId);
  }

  saveTasks();
  render();
});

function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return initialTasks;
  }

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : initialTasks;
  } catch {
    return initialTasks;
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  const visibleTasks = getVisibleTasks();
  elements.list.innerHTML = visibleTasks.map(createTaskMarkup).join("");
  elements.empty.hidden = visibleTasks.length > 0;

  const doneCount = tasks.filter((task) => task.done).length;
  elements.totalCount.textContent = tasks.length;
  elements.openCount.textContent = tasks.length - doneCount;
  elements.doneCount.textContent = doneCount;
}

function getVisibleTasks() {
  if (currentFilter === "open") {
    return tasks.filter((task) => !task.done);
  }

  if (currentFilter === "done") {
    return tasks.filter((task) => task.done);
  }

  return tasks;
}

function createTaskMarkup(task) {
  const created = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric"
  }).format(new Date(task.createdAt));

  return `
    <li class="task-item ${task.done ? "is-done" : ""}" data-task-id="${task.id}">
      <button class="check-action" type="button" data-action="toggle" aria-label="Toggle ${escapeHtml(task.title)}" aria-pressed="${task.done}">
        ${task.done ? "✓" : ""}
      </button>
      <div>
        <p class="task-title">${escapeHtml(task.title)}</p>
        <p class="task-meta">Created ${created}</p>
      </div>
      <span class="priority ${task.priority}">${task.priority}</span>
      <button class="delete-action" type="button" data-action="delete" aria-label="Delete ${escapeHtml(task.title)}">×</button>
    </li>
  `;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createTaskId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

render();
