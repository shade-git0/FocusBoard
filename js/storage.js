export function saveUserName(key, value){
  localStorage.setItem(key, JSON.stringify(value))
}
export function loadUserName(key){
  let loadResult = JSON.parse(localStorage.getItem(key))
  return loadResult
}

export function saveTasks(key, value){
  localStorage.setItem(key, JSON.stringify(value))
}
export function loadTasks(key){
  let loadTaskResult = JSON.parse(localStorage.getItem(key))
  return loadTaskResult
}

export function saveTaskCounter(key, value){
  localStorage.setItem(key, value)
}
export function loadTaskCounter(key){
  let loadCounterResult = localStorage.getItem(key)
  return loadCounterResult
}
