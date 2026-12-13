const API_BASE_URL = 'http://127.0.0.1:8000'

export async function submitReport(report) {
  let response
  try{
  response = await fetch(API_BASE_URL + '/reports', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      category: report.category,
      description: report.description,
      location: report.location
    })
  })
  }catch (error){
    throw new Error('Die Meldung konnte nicht übertragen werden. Bitte versuchen Sie es erneut' , { cause: error })
  }

  if (response.status === 204) {
    return
  }

  if (response.status === 400){
    let data
    try{
      data = await response.json()

    } catch (error){
      throw new Error ('Die Meldung konnte nicht verarbeitet werden. Bitte überprüfen Sie Ihre Eingaben und versuchen Sie es erneut' , {cause: error})
    }
     if(typeof data?.detail === 'string' && data.detail.trim() !== ''){
        throw new Error(data.detail)
      }else{
        throw new Error ('Die Meldung konnte nicht verarbeitet werden. Bitte überprüfen Sie Ihre Eingaben und versuchen Sie es erneut')
      }
  }

  if (response.status === 422){
    throw new Error ('Ungültige Meldung')
  }

  if (response.status === 503){
    throw new Error ('Weiterleitung fehlgeschlagen')
  }

    throw new Error('HTTP-Fehler; ' + response.status);
  
}