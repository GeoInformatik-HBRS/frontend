const API_BASE_URL = 'http://127.0.0.1:8000'

export async function submitReport(report) {
  const response = await fetch(API_BASE_URL + '/reports', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      category: report.category,
      description: report.description ?? 'Testmeldung',
      location: report.report
    })
  })

  if (response.status === 204) {
    return
  }

  if (response.status === 400){
    const data = await response.json()
    throw new Error(data.detail)
  }

  if (response.status === 422){
    throw new Error ('Ungültige Meldung')
  }

  if (response.status === 503){
    throw new Error ('Weiterleitung fehlgeschlagen')
  }

    throw new Error('HTTP-Fehler; ' + response.status);
  
}