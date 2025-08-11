import { useCallback, useRef, useState } from 'react'
import './Timeline.css';
import type { Track } from './DropZone'

interface TimelineProps {
  tracks: Track[]
  totalSeconds: number
  currentTime: number
  onUpdateTrack: (id: string, patch: Partial<Track>) => void
  onReorderTracks: (dragId: string, dropId: string) => void
  height?: number
}

export default function Timeline({ tracks, totalSeconds, currentTime, onUpdateTrack, onReorderTracks, height = 140 }: TimelineProps) {
  const [draggedTrack, setDraggedTrack] = useState<string | null>(null)
  const [dragStartX, setDragStartX] = useState(0)
  const [dragStartOffset, setDragStartOffset] = useState(0)
  const timelineRef = useRef<HTMLDivElement>(null)

  const handleMouseDown = useCallback((e: React.MouseEvent, trackId: string, track: Track) => {
    e.preventDefault()
    setDraggedTrack(trackId)
    setDragStartX(e.clientX)
    setDragStartOffset(track.offset)
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!timelineRef.current) return
      
      const rect = timelineRef.current.getBoundingClientRect()
      const deltaX = e.clientX - dragStartX
      const deltaSeconds = (deltaX / rect.width) * totalSeconds
      const newOffset = Math.max(0, dragStartOffset + deltaSeconds)
      
      onUpdateTrack(trackId, { offset: newOffset })
    }
    
    const handleMouseUp = () => {
      setDraggedTrack(null)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
    
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [dragStartX, dragStartOffset, totalSeconds, onUpdateTrack])

  const handleDragStart = (e: React.DragEvent, trackId: string) => {
    e.dataTransfer.setData('text/plain', trackId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, dropTrackId: string) => {
    e.preventDefault()
    const dragTrackId = e.dataTransfer.getData('text/plain')
    if (dragTrackId && dragTrackId !== dropTrackId) {
      onReorderTracks(dragTrackId, dropTrackId)
    }
  }

  const playheadPosition = (currentTime / totalSeconds) * 100

  const timelineWidth = Math.max(800, totalSeconds * 60) // Al menos 60px por segundo

  return (
    <div className="timeline" ref={timelineRef} style={{ height: `${height}px` }}>
      <div className="timeline-content" style={{ width: `${timelineWidth}px` }}>
        <div className="ticks">
          {Array.from({ length: Math.ceil(totalSeconds) + 1 }, (_, i) => (
            <div key={i} className="tick">
              <span>{`00:${i.toString().padStart(2, '0')}`}</span>
            </div>
          ))}
        </div>
        
        <div className="playhead" style={{ left: `${playheadPosition}%` }} />
        
        <div className="lanes">
          {tracks.map((track) => {
            const leftPct = (Math.max(0, track.offset) / totalSeconds) * 100
            const widthPct = (Math.max(1, track.duration || 5) / totalSeconds) * 100
            const isDragging = draggedTrack === track.id
            
            return (
              <div 
                key={track.id} 
                className="lane"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, track.id)}
              >
                <div 
                  className={`bar ${isDragging ? 'dragging' : ''}`}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  draggable
                  onDragStart={(e) => handleDragStart(e, track.id)}
                  onMouseDown={(e) => handleMouseDown(e, track.id, track)}
                >
                  <span className="lane-title">{track.name}</span>
                  <div className="drag-handle">⋮⋮</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
