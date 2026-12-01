import { useState } from 'react'
import { getLastLevel, setLastLevel } from '../services/vocabService'

// Tanlangan so'z darajasi barcha rejimlarda bir xil bo'lishi uchun
export function useLevel() {
  const [level, setLevelState] = useState(getLastLevel)
  const setLevel = (l) => {
    setLastLevel(l)
    setLevelState(l)
  }
  return [level, setLevel]
}
