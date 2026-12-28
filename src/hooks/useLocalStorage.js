import { useState, useEffect } from 'react'
import { loadFromStorage, saveToStorage } from '../utils/storage'

/*
  useLocalStorage
  Works just like useState(), except it automatically saves the value
  in LocalStorage whenever it changes.
*/
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => loadFromStorage(key, initialValue))

  useEffect(() => {
    saveToStorage(key, value)
  }, [key, value])

  return [value, setValue]
}
