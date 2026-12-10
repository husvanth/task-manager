const STORAGE_KEY = "task-manager.tasks";

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector("#task-count");
const emptyState = document.querySelector("#empty-state");
const statusMessage = document.querySelector("#status-message");

let tasks = [];
let storageAvailable = true;

function readTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);

    if (savedTasks === null) {
      return [];
    }

    const parsedTasks = JSON.parse(savedTasks);
    const validTaskList =
      Array.isArray(parsedTasks) &&
      parsedTasks.every(
        (task) =>
          task &&
          typeof task.id === "string" &&
          typeof task.title === "string" &&
          task.title.trim() !== "" &&
          typeof task.completed === "boolean",
      );

    if (!validTaskList) {
      throw new Error("Saved tasks have an invalid format.");
    }

    return parsedTasks;
  } catch (error) {
    storageAvailable = false;
    showStatus("Saved tasks couldn't be read. Changes will only last this session.");
    return [];
  }
}

function saveTasks() {
  if (!storageAvailable) {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    storageAvailable = false;
    showStatus("Tasks couldn't be saved in this browser. Changes will only last this session.");
  }
}

function showStatus(message = "") {
  statusMessage.textContent = message;
}

function renderTasks() {
  taskList.replaceChildren();

  tasks.forEach((task) => {
    const listItem = document.createElement("li");
    listItem.className = "task-item";
    if (task.completed) {
      listItem.classList.add("is-completed");
    }

    const checkbox = document.createElement("input");
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    const nextState = task.completed ? "incomplete" : "complete";
    checkbox.setAttribute("aria-label", `Mark "${task.title}" as ${nextState}`);
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete "${task.title}"`);
    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter((savedTask) => savedTask.id !== task.id);
      saveTasks();
      renderTasks();
      showStatus("Task deleted.");
    });

    listItem.append(checkbox, title, deleteButton);
    taskList.append(listItem);
  });

  const remainingTasks = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = `${remainingTasks} ${remainingTasks === 1 ? "task" : "tasks"} left`;
  emptyState.hidden = tasks.length > 0;
  taskList.hidden = tasks.length === 0;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = taskInput.value.trim();
  if (!title) {
    taskInput.focus();
    return;
  }

  tasks.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    completed: false,
  });

  saveTasks();
  renderTasks();
  taskForm.reset();
  taskInput.focus();
  showStatus("Task added.");
});

tasks = readTasks();
renderTasks();
