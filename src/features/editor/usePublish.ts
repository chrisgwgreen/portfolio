'use client'

import { getFirebaseApp } from 'lib/firebase'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { useEffect, useState } from 'react'

export type PublishState =
  | { stage: 'idle' }
  | { stage: 'starting' }
  | { stage: 'running'; runId: number | null; url: string | null }
  | { stage: 'done'; url: string | null }
  | { stage: 'failed'; url: string | null; message: string }

// How often to ask GitHub how the build is getting on, in ms
const POLL_MS = 15000

// The Cloud Functions live in London (see functions/src/index.ts)
const callable = <In, Out>(name: string) =>
  httpsCallable<In, Out>(getFunctions(getFirebaseApp(), 'europe-west2'), name)

interface Run {
  runId: number | null
  url: string | null
}

interface RunStatus {
  status: string
  conclusion: string | null
  url: string
}

// Starts a rebuild and deploy of the site, then follows it until it's done.
// `pending` is a run already going, e.g. started before the page reloaded
export const usePublish = (pending: Run | null) => {
  const [localState, setState] = useState<PublishState>({ stage: 'idle' })
  const state: PublishState =
    localState.stage === 'idle' && pending ? { stage: 'running', ...pending } : localState

  const publish = async () => {
    setState({ stage: 'starting' })
    try {
      const { data } = await callable<void, Run>('publish')()
      setState({ stage: 'running', ...data })
    } catch (error) {
      console.error(error)
      setState({ stage: 'failed', url: null, message: 'Couldn’t start publishing' })
    }
  }

  const runId = state.stage === 'running' ? state.runId : null

  useEffect(() => {
    if (runId === null) return

    const check = async () => {
      try {
        const { data } = await callable<{ runId: number }, RunStatus>('publishStatus')({ runId })
        if (data.status !== 'completed') return
        setState(
          data.conclusion === 'success'
            ? { stage: 'done', url: data.url }
            : { stage: 'failed', url: data.url, message: 'Publish failed' }
        )
      } catch (error) {
        // A missed check isn't worth stopping for; the next one may work
        console.error(error)
      }
    }

    const timer = setInterval(check, POLL_MS)
    return () => clearInterval(timer)
  }, [runId])

  return { state, publish }
}
