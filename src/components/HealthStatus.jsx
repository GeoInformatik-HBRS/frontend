function HealthStatus({
  isBackendAvailable,
  isChecking,
  onRetry,
}) {
  if (isBackendAvailable === true && !isChecking) {
    return null
  }

  return (
    <div
      className="health-status"
      role={isBackendAvailable === false ? 'alert' : 'status'}
    >
      <p className="health-status__text">
        {isChecking
          ? 'Backend-Verbindung wird geprüft ...'
          : 'Backend nicht erreichbar'}
      </p>

      {!isChecking && (
        <button
          type="button"
          className="health-status__button"
          onClick={onRetry}
        >
          Erneut prüfen
        </button>
      )}
    </div>
  )
}

export default HealthStatus