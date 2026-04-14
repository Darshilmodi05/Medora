'use client'

import { useEffect, useState, useRef } from 'react' // 👈 Import useRef
import { useParams, useRouter } from 'next/navigation'
import MessageList from '@/components/MessageList'
import VoiceRecorder from '@/components/VoiceRecorder'
import { Message } from '@/types'
import { AIDoctorAgents } from '@/shared/list'

export default function SessionPage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params?.id as string
  const messagesEndRef = useRef<HTMLDivElement>(null) // 👈 Reference for scrolling

  const [messages, setMessages] = useState<Message[]>([])
  const [doctorSpecialist, setDoctorSpecialist] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)   // ✅ Typing state
  const [ended, setEnded] = useState(false)
  const [recommendedMeds, setRecommendedMeds] = useState<string[]>([])
  const [typedProblem, setTypedProblem] = useState('')

  const doctor = AIDoctorAgents.find(d => d.specialist === doctorSpecialist)

  // --- Auto-Scrolling Logic ---
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  // Scroll to bottom whenever the messages array changes
  useEffect(scrollToBottom, [messages]) 
  // ----------------------------

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch('/api/messages/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
      if (!res.ok) return
      const data = await res.json()
      setMessages(data.messages)
      setDoctorSpecialist(data.doctorSpecialist || null)

      extractMedicines(data.messages)
    }
    if (sessionId) fetchData()
  }, [sessionId])

  const extractMedicines = (msgs: Message[]) => {
    const medRegex = /\b(Paracetamol|Ibuprofen|ORS|Cough Syrup|Antacid|Cetirizine|Amoxicillin|Vitamin C|Electrolyte Solution)\b/gi
    const meds = new Set<string>()

    msgs.forEach(msg => {
      if (msg.sender === 'ai') {
        const matches = msg.content.match(medRegex)
        matches?.forEach(m => meds.add(m))
      }
    })

    setRecommendedMeds(Array.from(meds))
  }

  const handleSendMessage = async (text: string | null) => {
    if (!text || ended) return
    setLoading(true)

    const userMsg: Message = {
      sessionId,
      sender: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    }
    setMessages(prev => [...prev, userMsg])

    // ✅ SAVE USER MESSAGE to DB
    fetch('/api/messages/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, sender: 'user', content: text }),
    }).catch(console.error)

    setIsTyping(true) // ✅ Show typing indicator

    try {
      const res = await fetch('/api/messages/ai-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: text }),
      })

      if (!res.ok) {
        console.error('AI reply failed')
        const errorMsg: Message = {
            sessionId, sender: 'ai', content: '❌ Error: Failed to get a response from the AI Doctor.',
            createdAt: new Date().toISOString(),
        }
        setMessages(prev => [...prev, errorMsg])
        return
      }

      const data = await res.json()
      const aiReply = data.reply || '...' 

      const aiMsg: Message = {
        sessionId,
        sender: 'ai',
        content: aiReply,
        createdAt: new Date().toISOString(),
      }

      setMessages(prev => {
        const updated = [...prev, aiMsg]
        extractMedicines(updated)
        return updated
      })

      // ✅ SAVE AI MESSAGE to DB
      fetch('/api/messages/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, sender: 'ai', content: aiReply }),
      }).catch(console.error)

    } catch (err) {
      console.error('Send message error:', err)
      const errorMsg: Message = {
          sessionId, sender: 'ai', content: '❌ Network Error: Could not connect to the server.',
          createdAt: new Date().toISOString(),
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setLoading(false)
      setIsTyping(false) // ✅ Hide typing indicator
    }
  }

  const handleEndChat = () => {
    setEnded(true)
    router.push(`/session/${sessionId}/result`)
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Doctor Info */}
      {doctor && (
        <div className="flex items-center gap-3 p-4 bg-white shadow">
          <img src={doctor.image} alt={doctor.specialist} className="w-14 h-14 rounded-full border" />
          <div>
            <h2 className="text-lg font-bold">{doctor.specialist}</h2>
            <p className="text-sm text-gray-600">{doctor.description}</p>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <MessageList messages={messages} doctorSpecialist={doctorSpecialist} />

        {/* ✅ Animated Typing Indicator */}
        {isTyping && (
          <div className="mt-2 flex items-center gap-1 text-gray-500 italic">
            <span>🩺 AI Doctor is typing</span>
            <span className="animate-bounce">.</span>
            <span className="animate-bounce [animation-delay:0.2s]">.</span>
            <span className="animate-bounce [animation-delay:0.4s]">.</span>
          </div>
        )}
        {/* 👈 Auto-scrolling anchor */}
        <div ref={messagesEndRef} />
      </div>

      {/* ✅ Textarea for manual problem entry */}
      {!ended && (
        <div className="p-4 bg-white border-t flex flex-col gap-2">
          <textarea
            className="border p-2 rounded w-full"
            placeholder="Type your problem here..."
            value={typedProblem}
            onChange={(e) => setTypedProblem(e.target.value)}
          />
          <button
            onClick={() => {
              if (typedProblem.trim() !== '') {
                handleSendMessage(typedProblem)
                setTypedProblem('')
              }
            }}
            className="bg-blue-600 text-white py-2 rounded-md font-semibold hover:bg-blue-700"
          >
            ➤ Send Problem
          </button>
        </div>
      )}

      {/* Recommended Medicines */}
      {recommendedMeds.length > 0 && (
        <div className="bg-green-50 p-3 border-t border-green-200">
          <h3 className="font-semibold text-green-700 mb-2">💊 Recommended Medicines</h3>
          <div className="flex flex-wrap gap-2">
            {recommendedMeds.map((med, idx) => (
              <span key={idx} className="bg-green-200 text-green-900 px-3 py-1 rounded-full text-sm font-medium">
                {med}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="p-4 border-t bg-white flex flex-col gap-2">
        {!ended ? (
          <>
            <VoiceRecorder onTranscription={handleSendMessage} />
            <button
              onClick={handleEndChat}
              className="w-full bg-red-600 text-white py-2 rounded-md font-semibold hover:bg-red-700"
            >
              End Chat
            </button>
          </>
        ) : (
          <div className="text-center text-gray-500 font-medium">Chat Ended</div>
        )}
      </div>
    </div>
  )
}