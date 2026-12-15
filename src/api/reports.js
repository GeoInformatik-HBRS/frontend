// Backend address; override with VITE_API_BASE_URL (see README).
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

// The backend sends the email synchronously (SMTP timeout 10 s).
const REQUEST_TIMEOUT_MS = 30000

const OUT_OF_AREA_DETAIL =
  'Der gewählte Standort liegt außerhalb von Sankt Augustin.'
const UNSUPPORTED_CATEGORY_DETAIL = 'Unsupported category'

const MESSAGES = {
  network:
    'Der Server hat nicht geantwortet. Es kann nicht bestätigt werden, ob die Meldung angekommen ist. Bitte prüfe deine Internetverbindung und versuche es erneut.',
  invalid:
    'Die Meldung enthält ungültige oder fehlende Angaben. Bitte prüfe Kategorie, Beschreibung und Standort.',
  unsupported_category:
    'Die gewählte Kategorie wird nicht unterstützt. Bitte wähle eine andere Kategorie.',
  out_of_area:
    'Der gewählte Standort liegt außerhalb von Sankt Augustin. Bitte wähle einen Standort in Sankt Augustin.',
  bad_request:
    'Die Meldung konnte nicht verarbeitet werden. Bitte prüfe deine Angaben.',
  forwarding:
    'Die Meldung konnte gerade nicht an die zuständige Stelle weitergeleitet werden. Bitte versuche es später erneut.',
  server:
    'Auf dem Server ist ein Fehler aufgetreten. Bitte versuche es später erneut.',
  http:
    'Unerwartete Antwort vom Server. Bitte versuche es später erneut.',
}

// An error with a German user message and a kind for the UI; it never
// carries backend details or report data.
export class SubmitReportError extends Error {
  constructor(kind, status = null) {
    super(MESSAGES[kind])
    this.name = 'SubmitReportError'
    this.kind = kind
    this.status = status
  }
}

async function readDetail(response) {
  try {
    const data = await response.json()
    return typeof data?.detail === 'string' ? data.detail : null
  } catch {
    return null
  }
}

export async function submitReport(report) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  let response
  try {
    response = await fetch(API_BASE_URL + '/reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        category: report.category,
        description: report.description,
        location: {
          lat: report.location.lat,
          lon: report.location.lon,
        },
      }),
      signal: controller.signal,
    })
  } catch (error) {
    // no response: the report may or may not have been delivered
    const kind = error?.name === 'AbortError' ? 'timeout' : 'no response'
    console.warn(`Meldung: keine Antwort vom Server (${kind})`)
    throw new SubmitReportError('network')
  } finally {
    clearTimeout(timeout)
  }

  if (response.status === 204) {
    return
  }

  console.warn(`Meldung abgelehnt: HTTP ${response.status}`)

  if (response.status === 400) {
    const detail = await readDetail(response)

    if (detail === UNSUPPORTED_CATEGORY_DETAIL) {
      throw new SubmitReportError('unsupported_category', 400)
    }

    if (detail === OUT_OF_AREA_DETAIL) {
      throw new SubmitReportError('out_of_area', 400)
    }

    throw new SubmitReportError('bad_request', 400)
  }

  if (response.status === 422) {
    throw new SubmitReportError('invalid', 422)
  }

  if (response.status === 503) {
    throw new SubmitReportError('forwarding', 503)
  }

  if (response.status >= 500) {
    throw new SubmitReportError('server', response.status)
  }

  throw new SubmitReportError('http', response.status)
}
