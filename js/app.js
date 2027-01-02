import { saveUserName, loadUserName, loadTasks, loadTaskCounter, saveTaskCounter, saveTasks } from "./storage.js";
import { addTaskFunc, isTaskValid, deletingTask, editingTask, checkingTask } from "./tasks.js";
import { askText, showAlert } from "./dialog.js";

/* GREET */
let userName 
try{
userName = loadUserName("userName");
if (typeof userName === "string" && userName.trim() !== "") {
  userName = userName.trim();
} else {
  userName = "Your Name";
}
} catch (error) {
  userName = "Your Name"
}
const currentDates = new Date();
const currentHour = currentDates.getHours();
const currentDate = currentDates.getDate();
const currentMonth = currentDates.toLocaleString("en", { month: "long" });
const currentYears = currentDates.getFullYear();

const greetingText = document.getElementById("greetingtext");
const dateText = document.querySelector("#dates");

let greeting;
if (currentHour >= 5 && currentHour < 11) {
  greeting = "Good Morning";
} else if (currentHour >= 11 && currentHour < 15) {
  greeting = "Good Afternoon";
} else if (currentHour >= 15 && currentHour < 18) {
  greeting = "Good Evening";
} else {
  greeting = "Good Night";
}

const nameText = document.createElement("span");
nameText.id = "userName";
nameText.textContent = userName;
nameText.title = "Klik untuk ganti nama";

if (greetingText) {
  greetingText.textContent = `${greeting}, `;
  greetingText.append(nameText, "!");
}

nameText.addEventListener("click", async function () {
  const newName = await askText("Enter your name", userName);
  if (!newName || !newName.trim()) return;
  userName = newName.trim();
  nameText.textContent = userName;
  saveUserName("userName", userName);
});

if (dateText) {
  dateText.textContent = `${currentDate} ${currentMonth} ${currentYears}`;
}

/* QUOTE */
const quoteText = document.querySelector("#quoteText");
const authorQuote = document.querySelector("#authorQuote");
const newQuoteButton = document.querySelector("#newQuoteButton");

async function getQuote() {
  const response = await fetch("https://dummyjson.com/quotes/random");
  if (!response.ok) {
    throw new Error("Request failed!");
  }
  return await response.json();
}

let previousQuote = null;

async function showQuote() {
  if (!quoteText || !authorQuote || !newQuoteButton) return;

  quoteText.textContent = "Loading Quote...";
  authorQuote.textContent = "";
  newQuoteButton.disabled = true;
  newQuoteButton.textContent = "Loading...";

  try {
    let data = await getQuote();
    let attempts = 0;
    const maxAttempts = 5;

    while (data.quote === previousQuote && attempts < maxAttempts) {
      data = await getQuote();
      attempts++;
    }

    previousQuote = data.quote;
    quoteText.textContent = data.quote;
    authorQuote.textContent = data.author || "Unknown";
  } catch (error) {
    quoteText.textContent = "Failed to load quote. Please try again.";
    authorQuote.textContent = "";
  } finally {
    newQuoteButton.disabled = false;
    newQuoteButton.textContent = "New Quote";
  }
}

if (newQuoteButton) {
  showQuote();

  newQuoteButton.addEventListener("click", function (event) {
    showQuote();

    newQuoteButton.style.setProperty("--x", `${event.offsetX}px`);
    newQuoteButton.style.setProperty("--y", `${event.offsetY}px`);
    newQuoteButton.classList.remove("ripple");
    void newQuoteButton.offsetWidth;
    newQuoteButton.classList.add("ripple");
  });
}

/* TASK MANAGER */
const completedTaskP = document.getElementById("taskProgress");
const ul = document.querySelector("#tasks ul");
const inputTask = document.getElementById("inputTask");
const buttonTask = document.getElementById("addTaskButton");

function updateProgress() {
  if (!completedTaskP) return;
  const completedTask = document.querySelectorAll('#tasks input[type="checkbox"]:checked').length;
  const totalTask = document.querySelectorAll('#tasks input[type="checkbox"]').length;
  completedTaskP.textContent = `${completedTask} of ${totalTask} tasks completed`;
}

let savedTasks;
try {
  savedTasks = loadTasks("tasks");
} catch (error) {
  savedTasks = null;
}

const isValidTasks =
  Array.isArray(savedTasks) &&
  savedTasks.every(
    (task) =>
      typeof task?.id === "string" &&
      typeof task?.text === "string" &&
      typeof task?.completed === "boolean"
  );

let tasks = isValidTasks
  ? savedTasks
  : [
      { id: "task1", text: "Finish HTML structure", completed: false },
      { id: "task2", text: "Review CSS basics", completed: false },
      { id: "task3", text: "Practice JavaScript", completed: false }
    ];

const seenIds = new Set();

tasks.forEach((task) => {
  while (seenIds.has(task.id)) {
    task.id += "-copy";
  }
  seenIds.add(task.id);
});
saveTasks("tasks", tasks);

/* TASK COUNTER */
let savedCounter;
try {
  const rawCounter = loadTaskCounter("taskCounter");
  savedCounter = rawCounter === null ? NaN : Number(rawCounter);
} catch (error) {
  savedCounter = NaN;
}

const taskNumbers = tasks
  .map((task) => {
    const match = task.id.match(/^task(\d+)$/);
    return match ? Number(match[1]) : NaN;
  })
  .filter(Number.isSafeInteger);

const maxTaskId = Math.max(0, ...taskNumbers);

let taskCounter =
  Number.isSafeInteger(savedCounter) && savedCounter > maxTaskId
    ? savedCounter
    : maxTaskId + 1;
saveTaskCounter("taskCounter", taskCounter);


/* VALIDATION AND DUPLICATE CHECK */
function valueDuplicateCheck(isiInput, currentTaskId = null) {
  if (isTaskValid(tasks, isiInput, currentTaskId)) return true;

  if ((isiInput ?? "").trim() === "") {
    showAlert("Enter Input First!");
  } else {
    showAlert("The Task Already Exists The Same!");
  }
  return false;
}

function addTask() {
  if (!inputTask) return;
  const isiInput = inputTask.value.trim();
  if (!valueDuplicateCheck(isiInput)) return;

  taskCounter = addTaskFunc(tasks, isiInput, taskCounter);
  inputTask.value = "";
  renderTask();
}

function deleteTask(deletedId) {
  tasks = deletingTask(tasks, deletedId);
  renderTask();
}

function editTask(editedTask, currentTaskId) {
  if (editedTask === null) return;
  if (!valueDuplicateCheck(editedTask, currentTaskId)) return;

  editingTask(tasks, editedTask, currentTaskId);
  renderTask();
}

function checkboxCheck(selectedId, selectedStatus) {
  checkingTask(tasks, selectedId, selectedStatus);
  updateProgress();
}

if (buttonTask) {
  buttonTask.addEventListener("click", addTask);
}

if (inputTask) {
  inputTask.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    event.preventDefault()
    addTask()
  }
})
}

function createElementTask(task) {
  const li = document.createElement("li");
  const checkbox = document.createElement("input");
  const label = document.createElement("label");
  const editButton = document.createElement("button");
  const deleteButton = document.createElement("button");

  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.id = task.id;

  label.htmlFor = task.id;
  label.textContent = task.text;
  label.classList.toggle("completed", task.completed);

  editButton.type = "button";
  editButton.textContent = "Edit";

  deleteButton.type = "button";
  deleteButton.textContent = "×";

  li.append(checkbox, label, editButton, deleteButton);
  return { li, checkbox, label, editButton, deleteButton };
}

function renderTask() {
  if (!ul) return;
  ul.innerHTML = "";

  tasks.forEach(function (task) {
    const { li, checkbox, label, editButton, deleteButton } = createElementTask(task);
    ul.appendChild(li);

    deleteButton.addEventListener("click", function () {
      deleteTask(task.id);
    });

    checkbox.addEventListener("change", function () {
      label.classList.toggle("completed", this.checked);
      checkboxCheck(this.id, this.checked);
    });

    editButton.addEventListener("click", async function () {
      const newText = await askText("Edit task", task.text);
      editTask(newText, task.id);
    });
  });

  updateProgress();
}

/* DAILY INSPIRATION */
const dailyActivities = [
  "Practice coding for 20 minutes.",
  "Read 5 pages of a book.",
  "Create a mini moodboard.",
  "Learn 5 new English words.",
  "Write a short journal entry.",
  "Take 3 creative photos around your house.",
  "Solve 3 logic puzzles.",
  "Discover and listen to one new album.",
  "Write a short story with 100 words.",
  "Organize your phone's home screen.",
  "Stretch your body for 10 minutes.",
  "Take a 15-minute walk.",
  "Tidy up your desk.",
  "Draw something you see right now.",
  "Watch a short video about a new topic.",
  "Write down 3 things you're grateful for.",
  "Delete 20 unused photos from your phone.",
  "Learn one new JavaScript method.",
  "Prepare a simple snack.",
  "Send a kind message to a friend.",
  "Plan your top 3 goals for tomorrow.",
  "Clean one small area of your room.",
  "Practice typing for 10 minutes.",
  "Sketch a simple app layout on paper.",
  "Fix one small bug in your project.",
  "Spend 30 minutes away from your phone.",
  "Memorize a quote you like.",
  "Try a breathing exercise for 5 minutes.",
  "Help someone at home with a small task.",
  "Review something you learned this week."
];

const textTarget = document.querySelector("#targetsText");
const generateTargetBtn = document.querySelector("#generateTargetBtn");
let previousActivity = null;

function generateDailyActivity() {
  if (!textTarget || dailyActivities.length === 0) return;

  let activityPicked = Math.floor(Math.random() * dailyActivities.length);
  let attempts = 0;
  const maxAttempts = 10;

  while (activityPicked === previousActivity && dailyActivities.length > 1 && attempts < maxAttempts) {
    activityPicked = Math.floor(Math.random() * dailyActivities.length);
    attempts++;
  }

  previousActivity = activityPicked;
  textTarget.textContent = dailyActivities[activityPicked];
}

if (generateTargetBtn) {
  generateTargetBtn.addEventListener("click", generateDailyActivity);
}

generateDailyActivity();
renderTask();
