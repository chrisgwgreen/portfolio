import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { defineSecret } from 'firebase-functions/params'
import { setGlobalOptions } from 'firebase-functions/v2'
import { CallableRequest, HttpsError, onCall } from 'firebase-functions/v2/https'
import { beforeUserCreated } from 'firebase-functions/v2/identity'

initializeApp()

// London, near the editor. A couple of instances is plenty for one person
setGlobalOptions({ region: 'europe-west2', maxInstances: 2 })

// A fine-grained GitHub token that can start the publish workflow, and
// nothing else. Set with: firebase functions:secrets:set GITHUB_TOKEN
const githubToken = defineSecret('GITHUB_TOKEN')

// The workflow that builds the site from Firestore and deploys it, and the
// branch whose code it builds
const REPO = 'chrisgwgreen/portfolio'
const WORKFLOW = 'publish.yml'
const BRANCH = 'main'

const github = (path: string, init: RequestInit = {}) =>
  fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${githubToken.value()}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...init.headers
    }
  })

// The same check as the security rules: signed in, and listed in /admins
const requireEditor = async (request: CallableRequest) => {
  const uid = request.auth?.uid
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in to publish')

  const entry = await getFirestore().doc(`admins/${uid}`).get()
  if (!entry.exists) throw new HttpsError('permission-denied', 'Only the editor can publish')
}

// Starts a build and deploy of the site with the current Firestore content
export const publish = onCall({ secrets: [githubToken] }, async request => {
  await requireEditor(request)

  const response = await github(`/actions/workflows/${WORKFLOW}/dispatches`, {
    method: 'POST',
    body: JSON.stringify({ ref: BRANCH, return_run_details: true })
  })

  if (!response.ok) {
    console.error('GitHub refused the publish', response.status, await response.text())
    throw new HttpsError('internal', 'GitHub didn’t start the publish')
  }

  // Asked for above, so the editor can follow this run's progress
  const run = response.status === 200
    ? ((await response.json()) as { workflow_run_id?: number; html_url?: string })
    : {}

  return { runId: run.workflow_run_id ?? null, url: run.html_url ?? null }
})

interface StatusRequest {
  runId: number
}

// How a publish is getting on: queued, in progress, or done and whether it worked
export const publishStatus = onCall<StatusRequest>({ secrets: [githubToken] }, async request => {
  await requireEditor(request)

  const runId = Number(request.data?.runId)
  if (!Number.isInteger(runId)) throw new HttpsError('invalid-argument', 'No publish to check')

  const response = await github(`/actions/runs/${runId}`)
  if (!response.ok) throw new HttpsError('internal', 'Couldn’t check the publish')

  const run = (await response.json()) as { status: string; conclusion: string | null; html_url: string }
  return { status: run.status, conclusion: run.conclusion, url: run.html_url }
})

// The site has one editor, whose account already exists, so nobody else gets
// an account by signing in. Needs Identity Platform turned on in the console
export const blockSignUps = beforeUserCreated(() => {
  throw new HttpsError('permission-denied', 'This site doesn’t take sign-ups')
})
