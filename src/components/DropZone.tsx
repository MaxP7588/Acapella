import { useCallback, useState } from 'react'
import './DropZone.css';

export type Track = {
  id: string
  file: File
  kind: 'audio' | 'video'
  name: string
  url: string
  muted: boolean
  volume: number
  offset: number
  duration?: number
}

interface DropZoneProps {
  tracks: Track[]
  onAddFiles: (files: FileList | File[]) => void
  onUpdateTrack: (id: string, patch: Partial<Track>) => void
  onRemoveTrack: (id: string) => void
  onClearAll: () => void
  onPlayAll: () => void
  onStopAll: () => void
  mediaRefs: React.MutableRefObject<Map<string, HTMLMediaElement>>
}

export default function DropZone({ 
  tracks, 
  onAddFiles, 
  onUpdateTrack, 
  onRemoveTrack, 
  onClearAll,
  onPlayAll,
  onStopAll,
  mediaRefs
}: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isValidDrag, setIsValidDrag] = useState(true)

  const isValidFile = (file: File) => {
    const ext = file.name.toLowerCase().split('.').pop()
    return ['mp3', 'mp4', 'wav'].includes(ext || '')
  }

  const onDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(true)
    
    // Verificar si hay archivos válidos
    const hasValidFiles = Array.from(e.dataTransfer.items).some(item => {
      if (item.kind === 'file') {
        const file = item.getAsFile()
        return file && isValidFile(file)
      }
      return false
    })
    
    setIsValidDrag(hasValidFiles)
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    // Solo ocultar si salimos del dropzone completamente
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false)
      setIsValidDrag(true)
    }
  }, [])

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
    setIsValidDrag(true)
    
    if (e.dataTransfer.files && e.dataTransfer.files.length) {
      const validFiles = Array.from(e.dataTransfer.files).filter(isValidFile)
      if (validFiles.length > 0) {
        onAddFiles(validFiles)
      }
    }
  }, [onAddFiles])

  const prevent = (e: React.DragEvent) => { e.preventDefault() }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const validFiles = Array.from(e.target.files).filter(isValidFile)
      if (validFiles.length > 0) {
        onAddFiles(validFiles)
      }
      // Reset input para permitir seleccionar el mismo archivo otra vez
      e.target.value = ''
    }
  }

  return (
    <div className="content">
      <div
        className={`dropzone ${isDragOver ? (isValidDrag ? 'drag-valid' : 'drag-invalid') : ''}`}
        onDrop={onDrop}
        onDragOver={prevent}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
      >
        <div className="track-grid">
          {tracks.map((track) => (
            <div key={track.id} className="track">
              <div className="meta">
                <strong className="ellipsis">{track.name}</strong>
                <span className="badge">{track.kind}</span>
              </div>
              <div className="player">
                {track.kind === 'audio' ? (
                  <audio
                    src={track.url}
                    controls
                    preload="metadata"
                    onLoadedMetadata={(e) => onUpdateTrack(track.id, { duration: (e.target as HTMLAudioElement).duration })}
                    ref={(el) => { if (el) mediaRefs.current.set(track.id, el) }}
                  />
                ) : (
                  <video
                    src={track.url}
                    controls
                    preload="metadata"
                    onLoadedMetadata={(e) => onUpdateTrack(track.id, { duration: (e.target as HTMLVideoElement).duration })}
                    ref={(el) => { if (el) mediaRefs.current.set(track.id, el) }}
                    style={{ maxWidth: '100%' }}
                  />
                )}
              </div>
              <div className="controls">
                <label>
                  Vol
                  <input 
                    type="range" 
                    min={0} 
                    max={1} 
                    step={0.01} 
                    value={track.volume} 
                    onChange={(e) => onUpdateTrack(track.id, { volume: Number(e.target.value) })} 
                  />
                </label>
                <label>
                  Offset
                  <input 
                    type="number" 
                    value={track.offset} 
                    step={0.05} 
                    onChange={(e) => onUpdateTrack(track.id, { offset: Number(e.target.value) })} 
                  />
                </label>
                <label>
                  <input 
                    type="checkbox" 
                    checked={track.muted} 
                    onChange={(e) => onUpdateTrack(track.id, { muted: e.target.checked })} 
                  /> Mute
                </label>
                <button onClick={() => onRemoveTrack(track.id)}>Eliminar</button>
              </div>
            </div>
          ))}
          
          {/* Siempre mostrar el cuadro para agregar más archivos */}
          <div className="add-track-card">
            <div className="add-content">
              <div className="plus">+</div>
              <div className="add-text">Agregar pista</div>
              <div className="supported-formats">MP3, MP4, WAV</div>
            </div>
            <input
              className="file-input"
              type="file"
              accept=".mp3,.mp4,.wav,audio/mpeg,audio/mp4,audio/wav,video/mp4"
              multiple
              onChange={handleFileInput}
            />
          </div>
        </div>
      </div>

      <div className="toolbar">
        <button onClick={onPlayAll} disabled={tracks.length === 0}>Play All</button>
        <button onClick={onStopAll} disabled={tracks.length === 0}>Stop All</button>
        <input
          type="file"
          accept=".mp3,.mp4,.wav,audio/mpeg,audio/mp4,audio/wav,video/mp4"
          multiple
          onChange={handleFileInput}
        />
        <button onClick={onClearAll} disabled={tracks.length === 0}>Vaciar</button>
      </div>
    </div>
  )
}
