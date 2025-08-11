import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import TopBar from './components/TopBar'
import Sidebar from './components/Sidebar'
import DropZone from './components/DropZone'
import Timeline from './components/Timeline'
import { useTracks } from './hooks/useTracks'
import './style.css'

export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [timelineHeight, setTimelineHeight] = useState(140) // Altura inicial del timeline
  const { tracks, addFiles, updateTrack, removeTrack, clearAll, reorderTracks } = useTracks()
  const mediaRefs = useRef<Map<string, HTMLMediaElement>>(new Map())
  const playIntervalRef = useRef<number | null>(null)
  const isDraggingRef = useRef(false)

  const totalSeconds = useMemo(() => {
    const DEFAULT_DURATION = 10
    if (tracks.length === 0) return DEFAULT_DURATION
    return Math.max(
      DEFAULT_DURATION,
      ...tracks.map(track => (track.offset || 0) + (track.duration || 5))
    )
  }, [tracks])

  // Sincronizar volumen/mute con elementos de audio/video
  useEffect(() => {
    tracks.forEach(track => {
      const element = mediaRefs.current.get(track.id)
      if (element) {
        element.muted = track.muted
        try { 
          element.volume = track.volume 
        } catch (e) {
          // Algunos elementos pueden no soportar cambios de volumen
        }
      }
    })
  }, [tracks])

  // Limpiar interval al desmontar el componente
  useEffect(() => {
    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current)
      }
    }
  }, [])

  const toggleSidebar = () => setSidebarCollapsed(prev => !prev)

  // Manejador del divisor redimensionable
  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    isDraggingRef.current = true
    
    const startY = e.clientY
    const startHeight = timelineHeight
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return
      
      // Calcular el cambio en Y desde el punto inicial
      const deltaY = startY - e.clientY // Invertido para que hacia arriba aumente
      const newTimelineHeight = Math.max(100, Math.min(500, startHeight + deltaY))
      
      setTimelineHeight(newTimelineHeight)
    }
    
    const handleMouseUp = () => {
      isDraggingRef.current = false
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = 'default'
      document.body.style.userSelect = 'auto'
    }
    
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    document.body.style.cursor = 'ns-resize'
    document.body.style.userSelect = 'none'
  }, [timelineHeight])

  const playAll = () => {
    const startTime = performance.now()
    setCurrentTime(0)
    
    // Limpiar interval anterior si existe
    if (playIntervalRef.current) {
      clearInterval(playIntervalRef.current)
    }
    
    // Actualizar tiempo actual cada 100ms
    playIntervalRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000
      setCurrentTime(elapsed)
      
      // Parar cuando se acabe el tiempo total
      if (elapsed >= totalSeconds) {
        clearInterval(playIntervalRef.current!)
        playIntervalRef.current = null
        setCurrentTime(0)
      }
    }, 100)
    
    tracks.forEach(track => {
      const element = mediaRefs.current.get(track.id)
      if (!element) return
      
      element.pause()
      element.currentTime = 0
      const delayMs = Math.max(0, (track.offset || 0) * 1000)
      
      setTimeout(() => {
        // Verificar que no haya pasado demasiado tiempo para evitar reproductions obsoletas
        if (performance.now() - startTime >= totalSeconds * 1000 + 1000) return
        element.play().catch(() => {
          // Ignorar errores de reproducción (permisos, etc.)
        })
      }, delayMs)
    })
  }

  const stopAll = () => {
    // Limpiar interval
    if (playIntervalRef.current) {
      clearInterval(playIntervalRef.current)
      playIntervalRef.current = null
    }
    setCurrentTime(0)
    
    tracks.forEach(track => {
      const element = mediaRefs.current.get(track.id)
      if (element) {
        element.pause()
        element.currentTime = 0
      }
    })
  }

  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar collapsed={sidebarCollapsed} />
      
      <div className="main">
        <TopBar 
          onToggleSidebar={toggleSidebar} 
          sidebarCollapsed={sidebarCollapsed} 
        />
        
        <DropZone
          tracks={tracks}
          onAddFiles={addFiles}
          onUpdateTrack={updateTrack}
          onRemoveTrack={removeTrack}
          onClearAll={clearAll}
          onPlayAll={playAll}
          onStopAll={stopAll}
          mediaRefs={mediaRefs}
        />
        
        <Timeline
          tracks={tracks}
          totalSeconds={totalSeconds}
          currentTime={currentTime}
          onUpdateTrack={updateTrack}
          onReorderTracks={reorderTracks}
          height={timelineHeight}
        />
      </div>
    </div>
  )
}
