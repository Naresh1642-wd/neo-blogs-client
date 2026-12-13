import { useEffect, useState } from 'react'

import * as api from '../api'

let cached: Promise<boolean> | null = null

function loadAiEnabled(): Promise<boolean> {
  if (!cached) {
    cached = api
      .getAiStatus()
      .then(({ data }) => Boolean(data.enabled))
      .catch(() => {
        cached = null
        return false
      })
  }
  return cached
}

export function useAiEnabled(): boolean {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    let active = true
    loadAiEnabled().then((value) => active && setEnabled(value))
    return () => {
      active = false
    }
  }, [])

  return enabled
}
