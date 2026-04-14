'use client'

import React, { useState, useRef } from 'react'

type Props = {
  onTranscription: (text: string | null) => void
}

export default function VoiceRecorder({ onTranscription }: Props) {
  const [recording, setRecording] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunks = useRef<Blob[]>([])

  const startRecording = async () => {
    setError(null)

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

    const mediaRecorder = new MediaRecorder(stream)

    audioChunks.current = []

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        audioChunks.current.push(e.data)
      }
    }

    mediaRecorder.onstop = async () => {
      const blob = new Blob(audioChunks.current, {
        type: 'audio/webm',
      })

      console.log('🎤 Audio size:', blob.size)

      if (blob.size < 10000) {
        setError('Speak longer...')
        return
      }

      setProcessing(true)

      const formData = new FormData()
      formData.append('file', blob, 'audio.webm')

      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      console.log('🧠 Result:', data)

      if (!data.text) {
        setError('Try again')
        onTranscription(null)
      } else {
        onTranscription(data.text)
      }

      setProcessing(false)
    }

    mediaRecorderRef.current = mediaRecorder
    mediaRecorder.start()

    setRecording(true)
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setRecording(false)
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={recording ? stopRecording : startRecording}
        className={`w-14 h-14 rounded-full text-white ${
          recording ? 'bg-red-600' : 'bg-green-600'
        }`}
      >
        {recording ? '⏹' : '🎤'}
      </button>

      <p>
        {processing
          ? 'Processing...'
          : recording
          ? 'Recording... Speak clearly'
          : 'Tap to speak'}
      </p>

      {error && <p className="text-red-500">{error}</p>}
    </div>
  )
}