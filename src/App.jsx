import { useEffect, useRef, useState } from 'react'
import { Geolocation } from '@capacitor/geolocation'
import { Capacitor } from '@capacitor/core'
import { MapPin, Navigation, LocateFixed, Truck, Power, Radio, AlertCircle } from 'lucide-react'

export default function App() {
  const [isOpen, setIsOpen] = useState(true)
  const [position, setPosition] = useState(null)
  const [loading, setLoading] = useState(false)
  const [watching, setWatching] = useState(false)
  const [error, setError] = useState('')
  const watchId = useRef(null)

  const isNative = Capacitor.isNativePlatform()

  async function requestLocationPermission() {
    // No Android, o plugin solicita a permissão do sistema quando necessário.
    const permission = await Geolocation.checkPermissions()
    if (permission.location === 'denied' || permission.location === 'prompt') {
      const requested = await Geolocation.requestPermissions()
      if (requested.location === 'denied') {
        throw new Error('Permissão de localização negada. Ative o acesso à localização nas configurações do Android.')
      }
    }
  }

  async function getCurrentLocation() {
    setLoading(true)
    setError('')
    try {
      await requestLocationPermission()
      const coords = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      })
      setPosition({
        latitude: coords.coords.latitude,
        longitude: coords.coords.longitude,
        accuracy: coords.coords.accuracy
      })
    } catch (err) {
      setError(err?.message || 'Não foi possível obter sua localização. Verifique o GPS do aparelho.')
    } finally {
      setLoading(false)
    }
  }

  async function startWatching() {
    setError('')
    try {
      await requestLocationPermission()
      if (watchId.current !== null) return
      watchId.current = await Geolocation.watchPosition(
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
        (coords, err) => {
          if (err) {
            setError(err.message || 'Erro ao atualizar a localização.')
            return
          }
          if (coords) {
            setPosition({
              latitude: coords.coords.latitude,
              longitude: coords.coords.longitude,
              accuracy: coords.coords.accuracy
            })
          }
        }
      )
      setWatching(true)
    } catch (err) {
      setError(err?.message || 'Não foi possível iniciar o monitoramento do GPS.')
    }
  }

  async function stopWatching() {
    if (watchId.current !== null) {
      await Geolocation.clearWatch({ id: watchId.current })
      watchId.current = null
    }
    setWatching(false)
  }

  function openGoogleMaps() {
    if (!position) {
      setError('Capture sua localização antes de abrir o Google Maps.')
      return
    }
    const { latitude, longitude } = position
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  useEffect(() => {
    return () => {
      if (watchId.current !== null) {
        Geolocation.clearWatch({ id: watchId.current })
      }
    }
  }, [])

  const formatCoordinate = (value) => value == null ? 'Aguardando GPS...' : value.toFixed(6)

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark"><Truck size={23} /></div>
        <div>
          <p className="eyebrow">LOCALIZAÇÃO EM TEMPO REAL</p>
          <h1>FoodTruckFinder</h1>
        </div>
        <span className="live-dot" aria-label="Aplicativo ativo" />
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="pill"><MapPin size={14} /> SEU FOOD TRUCK</span>
          <h2>Seu ponto, <span>no mapa.</span></h2>
          <p>Compartilhe sua localização para que os clientes encontrem você com facilidade.</p>
        </div>
        <div className="hero-icon"><Truck size={54} strokeWidth={1.5} /></div>
      </section>

      <section className="status-card">
        <div>
          <p className="section-label">STATUS DO ATENDIMENTO</p>
          <h3>{isOpen ? 'Estamos abertos!' : 'Estamos fechados'}</h3>
          <p className="muted">{isOpen ? 'Clientes podem encontrar seu Food Truck.' : 'Sua localização não está anunciada como atendimento aberto.'}</p>
        </div>
        <button
          className={`status-toggle ${isOpen ? 'is-open' : ''}`}
          onClick={() => setIsOpen(value => !value)}
          aria-pressed={isOpen}
        >
          <Power size={17} /> {isOpen ? 'Aberto' : 'Fechado'}
        </button>
      </section>

      <section className="location-card">
        <div className="card-heading">
          <div className="heading-icon"><LocateFixed size={19} /></div>
          <div>
            <p className="section-label">GPS DO DISPOSITIVO</p>
            <h3>Minha localização</h3>
          </div>
          <span className={`gps-badge ${position ? 'gps-ok' : ''}`}>{position ? 'LOCALIZADO' : 'AGUARDANDO'}</span>
        </div>

        <div className="coordinates">
          <div className="coordinate-row">
            <span>Latitude</span><strong>{formatCoordinate(position?.latitude)}</strong>
          </div>
          <div className="coordinate-row">
            <span>Longitude</span><strong>{formatCoordinate(position?.longitude)}</strong>
          </div>
          <div className="coordinate-row">
            <span>Precisão do GPS</span><strong>{position ? `± ${Math.round(position.accuracy)} metros` : '—'}</strong>
          </div>
        </div>

        {error && <div className="error-message"><AlertCircle size={17} />{error}</div>}

        <button className="primary-button" onClick={getCurrentLocation} disabled={loading}>
          <LocateFixed size={18} /> {loading ? 'Buscando localização...' : 'Atualizar localização'}
        </button>
        <div className="button-row">
          <button className="secondary-button" onClick={watching ? stopWatching : startWatching}>
            <Radio size={17} /> {watching ? 'Parar atualização' : 'Ativar atualização GPS'}
          </button>
          <button className="map-button" onClick={openGoogleMaps} disabled={!position}>
            <Navigation size={17} /> Maps
          </button>
        </div>
        <p className="helper-text">
          {watching ? 'Monitoramento ativo: a posição será atualizada conforme o GPS receber novas coordenadas.' : 'A localização só é capturada após sua autorização.'}
        </p>
      </section>

      <footer>
        <span><MapPin size={14} /> FoodTruckFinder</span>
        <span>{isNative ? 'Aplicativo Android' : 'Modo navegador / desenvolvimento'}</span>
      </footer>
    </main>
  )
}