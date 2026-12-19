import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../api/client.js'

export function useApiData(path) {
  const [resource, setResource] = useState(null)
  const [requestNumber, setRequestNumber] = useState(0)

  const refresh = useCallback(() => setRequestNumber((number) => number + 1), [])

  useEffect(() => {
    if (!path) return undefined

    let active = true
    apiRequest(path)
      .then((data) => {
        if (active) setResource({ path, requestNumber, data, error: '' })
      })
      .catch((requestError) => {
        if (active) setResource({ path, requestNumber, data: null, error: requestError.message })
      })

    return () => {
      active = false
    }
  }, [path, requestNumber])

  const current = resource?.path === path && resource?.requestNumber === requestNumber
    ? resource
    : null
  return {
    data: current?.data ?? null,
    loading: Boolean(path) && !current,
    error: current?.error ?? '',
    refresh,
  }
}
