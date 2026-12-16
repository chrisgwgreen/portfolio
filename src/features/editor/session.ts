'use client'

import { useSyncExternalStore } from 'react'

// Set in a browser once its editor has signed in on /admin. The site only
// loads the editor code where it's set, so visitors never download it
const KEY = 'gwg:editor'
const CHANGE = 'gwg:editor-change'

const read = () => {
  try {
    return window.localStorage.getItem(KEY) === '1'
  } catch {
    // Storage can be blocked, e.g. in some private windows
    return false
  }
}

export const setEditorFlag = (isOn: boolean) => {
  try {
    if (isOn) window.localStorage.setItem(KEY, '1')
    else window.localStorage.removeItem(KEY)
  } catch {
    // The editor just won't load on its own; /admin still works
  }
  window.dispatchEvent(new Event(CHANGE))
}

const subscribe = (onChange: () => void) => {
  // Other tabs, and this one
  window.addEventListener('storage', onChange)
  window.addEventListener(CHANGE, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(CHANGE, onChange)
  }
}

export const useEditorFlag = () => useSyncExternalStore(subscribe, read, () => false)
