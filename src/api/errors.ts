// The one error type of the API layer. The service answers every failure as `{ "error": "<plain words>", "code": "<machine code>" }`,
// and a page document it refuses also carries `issues` (each with a JSON path such as `items/2/url`, a stable code and a sentence). Since D178 that answer is an RFC 9457
// problem document (`application/problem+json`) with `error` and `code` kept as extension members; `ApiError.problem` holds it.
import { matchProblem, type KnownProblem, type Problem } from '@meddleware/web-utils'

/** One finding about a page document: where (`items/2/url`), what (`url_scheme`), and a sentence for the person editing it. */
export interface Issue {
  path: string
  code: string
  message: string
}

/** What the service (or the network) said went wrong. The one error type of the API layer. */
export class ApiError extends Error {
  /** The HTTP status, or 0 when no answer arrived. */
  readonly status: number
  /** The service's machine code (`invalid_page`, `conflict`, `unauthorized` …), when it sent one. */
  readonly code: string | null
  /** The page document's problems, for `invalid_page`. */
  readonly issues: Issue[]
  /** For a 401 from a service that signs operators in itself: the same-site `/auth/` path where a sign-in starts, else null. */
  readonly signIn: string | null
  /** The RFC 9457 problem the service answered with (its `code` is among the extensions), or null when the error did not come from a response. */
  readonly problem: Problem | null

  /** Build the error; `issues` is empty unless the service refused a page document, and `problem` is null unless a response was read. */
  constructor(status: number, code: string | null, message: string, issues: Issue[] = [], signIn: string | null = null, problem: Problem | null = null) {
    // The message is the service's own plain words (or empty); `describeError` decides what a person reads.
    super(message)
    // A stable name, so a log line or a test can recognise it.
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.issues = issues
    this.signIn = signIn
    // Kept so the words for a person come from the shared table, not from the status alone.
    this.problem = problem
  }

  /**
   * Not signed in: a 401, a redirect (an access gate sending the browser to its sign-in page), or an HTML page where JSON belongs that
   * answered 200 (the gate's sign-in page); the HTTP layer gives all three status 401. An HTML error page (a 502 from the edge) is not.
   */
  get signedOut(): boolean {
    // The HTTP layer gives all three signs of being signed out status 401.
    return this.status === 401
  }
}

/** Reads an `issues` array loosely: anything that is not a well-formed issue is dropped. */
export function readIssues(v: unknown): Issue[] {
  // Anything that is not a list has no issues.
  if (!Array.isArray(v)) return []
  return v
    // Keep only objects.
    .filter((i): i is Record<string, unknown> => !!i && typeof i === 'object')
    // Each needs a path and a message.
    .filter((i) => typeof i.path === 'string' && typeof i.message === 'string')
    // Shape it, with an empty code when none was given.
    .map((i) => ({ path: i.path as string, code: typeof i.code === 'string' ? i.code : '', message: i.message as string }))
}

/**
 * Every error the service documents (its `code`, see HOSTED.md and `openapi/*.json`), in the words a person reads: what happened, then what to do (the copy standard).
 * Keyed by the code; a status key covers what an edge or proxy answers without one.
 */
const BY_CODE = {
  bad_request: { sentence: 'The server did not understand that request.', next: 'Reload the page and try again.' },
  unauthorized: { sentence: 'You are signed out.', next: 'Sign in again.' },
  forbidden: { sentence: 'The server refused that.', next: 'Check that you are signed in to the right account.' },
  not_found: { sentence: 'That no longer exists.', next: 'Reload and check.' },
  no_route: { sentence: 'This server does not offer that.', next: 'Use a server that does, or leave it out.' },
  conflict: { sentence: 'That conflicts with what is already there.', next: 'Reload and check.' },
  unprocessable: { sentence: 'The server refused a value.', next: 'Check the form and try again.' },
  invalid_page: { sentence: 'The page document has problems.', next: 'Fix the items listed, then publish again.' },
  unavailable: { sentence: 'The service is temporarily unavailable.', next: 'Try again in a moment; nothing was changed.' },
  limited: { sentence: 'Too many requests at once.', next: 'Wait a moment and try again.' },
  internal: { sentence: 'The server had a problem.', next: 'Try again; if it persists, report it.' },
} satisfies Record<string, KnownProblem>

/** The table `describeError` reads: the codes above, and the statuses an edge or proxy answers without a code (the same words for the same case). */
export const KNOWN_PROBLEMS: Readonly<Record<string, KnownProblem>> = {
  ...BY_CODE,
  '400': BY_CODE.bad_request,
  '403': BY_CODE.forbidden,
  '404': BY_CODE.not_found,
  '409': BY_CODE.conflict,
  '422': BY_CODE.unprocessable,
  '500': BY_CODE.internal,
  '503': BY_CODE.unavailable,
  '413': { sentence: 'That is too large to send.', next: 'Send less at a time.' },
  '429': { sentence: 'Too many requests at once.', next: 'Wait a moment and try again.' },
  '502': { sentence: 'The server could not be reached through the gateway.', next: 'Try again in a moment.' },
  '504': { sentence: 'The server took too long to answer.', next: 'Try again in a moment.' },
}

/** The codes whose own server words are shown as they are: the service writes them for what a person can fix (a taken handle, a refused value, which limit and when), so they already say what to do. */
const SERVER_WORDS = new Set(['bad_request', 'forbidden', 'conflict', 'unprocessable', 'limited'])

/**
 * A sentence for a person: what happened, then what to do. The words come from {@link KNOWN_PROBLEMS} by the service's code (else the status); the server's own words replace them only
 * for the codes in `SERVER_WORDS`, so no internals reach the page.
 */
export function describeError(e: unknown): string {
  // Anything that is not an API error is a fault in the page or the browser.
  if (!(e instanceof ApiError)) {
    // A cancelled or timed-out browser ceremony (a passkey prompt dismissed).
    if (e instanceof Error && /NotAllowedError|AbortError/.test(e.name)) return 'The browser did not complete the request (it was cancelled or timed out).'
    return 'Something went wrong. Reload the page and try again.'
  }
  // No answer at all.
  if (e.status === 0) return 'The server could not be reached. Check your connection and try again.'
  // The problem the service sent; an error built without one (a signed-out redirect, a test) is read from its status and code.
  const problem: Problem = e.problem ?? { type: 'about:blank', title: '', status: e.status, extensions: e.code ? { code: e.code } : {} }
  const row = matchProblem(problem, KNOWN_PROBLEMS)
  // A signed-out answer is one case whatever code it came with (a redirect, the gate's HTML page, the API's 401).
  const known = e.status === 401 ? KNOWN_PROBLEMS.unauthorized : row
  // A status the table does not know: the server's words for a 4xx, a fixed sentence for anything else.
  if (!known) return e.status >= 500 ? 'The server had a problem. Try again; if it persists, report it.' : e.message || `Unexpected answer (${e.status}).`
  // The server's own words where they are meant for a person, else the table's sentence.
  const sentence = SERVER_WORDS.has(String(e.code)) && e.message ? e.message : known.sentence
  // The server's words already say what to do; the table's sentence gets its next step.
  return SERVER_WORDS.has(String(e.code)) && e.message ? sentence : known.next ? `${sentence} ${known.next}` : sentence
}
