import { useState } from 'react'
import type { Track } from '../components/DropZone'

export function useTracks() {
  const [tracks, setTracks] = useState<Track[]>([])

  const addFiles = (files: FileList | File[]) => {
    const arr = Array.from(files)
    const newTracks: Track[] = arr.map((file) => ({
      id: crypto.randomUUID(),
      file,
      kind: file.type.startsWith('video') ? 'video' : 'audio',
      name: file.name,
      url: URL.createObjectURL(file),
      muted: false,
      volume: 1,
      offset: 0,
    }))
    setTracks((prev: Track[]) => [...prev, ...newTracks])
  }

  const updateTrack = (id: string, patch: Partial<Track>) => 
    setTracks((prev: Track[]) => prev.map((track: Track) => 
      track.id === id ? { ...track, ...patch } : track
    ))

  const removeTrack = (id: string) => 
    setTracks((prev: Track[]) => prev.filter((track: Track) => track.id !== id))

  const clearAll = () => setTracks([])

  const reorderTracks = (dragId: string, dropId: string) => {
    setTracks((prev: Track[]) => {
      const dragIndex = prev.findIndex(t => t.id === dragId)
      const dropIndex = prev.findIndex(t => t.id === dropId)
      
      if (dragIndex === -1 || dropIndex === -1) return prev
      
      const newTracks = [...prev]
      const draggedTrack = newTracks.splice(dragIndex, 1)[0]
      newTracks.splice(dropIndex, 0, draggedTrack)
      
      return newTracks
    })
  }

  return { tracks, addFiles, updateTrack, removeTrack, clearAll, reorderTracks }
}
