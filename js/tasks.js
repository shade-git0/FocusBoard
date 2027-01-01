import { saveTasks, saveTaskCounter } from "./storage.js"

export function addTaskFunc(tasks, taskText, taskCounter) {
  tasks.push({ id: `task${taskCounter}`, text: taskText, completed: false })
  saveTasks("tasks", tasks)
  taskCounter++
  saveTaskCounter("taskCounter", taskCounter)
  return taskCounter
}

export function isTaskValid(tasks, taskText, currentTaskId = null) {
  let cleanInput = (taskText ?? "").trim().toLowerCase()
  if (cleanInput === "") return false

  let isDuplicate = tasks.some(
    task => task.text.toLowerCase().trim() === cleanInput && task.id !== currentTaskId
  )
  return !isDuplicate
}

export function deletingTask(tasks, deletedId){
  tasks = tasks.filter(task => task.id !== deletedId)
  saveTasks("tasks", tasks)
  return tasks
}

export function editingTask(tasks, editedTask, currentTaskId){
  let selectedTask = tasks.find(task => task.id === currentTaskId)
  if (selectedTask === undefined) return
  selectedTask.text = editedTask.trim()
  saveTasks("tasks", tasks)
}

export function checkingTask(tasks, selectedId, selectedStatus){
  let selectedTask = tasks.find(task => task.id === selectedId)
  if (selectedTask === undefined) return
  selectedTask.completed = selectedStatus
  saveTasks("tasks", tasks)
  return
}
