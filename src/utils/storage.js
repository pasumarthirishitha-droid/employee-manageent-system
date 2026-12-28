/*
  storage.js
  Simple helper functions to save and read data from the browser's LocalStorage.
  LocalStorage only stores strings, so we use JSON.stringify() and JSON.parse().
*/

export function loadFromStorage(key, fallbackValue) {
  try {
    const savedData = localStorage.getItem(key)
    return savedData ? JSON.parse(savedData) : fallbackValue
  } catch (error) {
    console.error(`Could not read "${key}" from LocalStorage:`, error)
    return fallbackValue
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Could not save "${key}" to LocalStorage:`, error)
  }
}

export function removeFromStorage(key) {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`Could not remove "${key}" from LocalStorage:`, error)
  }
}
