'use client'

import React from 'react'
import { Message } from '@/types'
import { AIDoctorAgents } from '@/shared/list'
import { UserButton } from '@clerk/nextjs'   // ✅ Import UserButton

interface MessageListProps {
  messages: Message[]
  doctorSpecialist?: string | null
}

const MessageList: React.FC<MessageListProps> = ({ messages, doctorSpecialist }) => {
  const doctor = AIDoctorAgents.find(agent => agent.specialist === doctorSpecialist)

  return (
    <div className="space-y-4">
      {messages.map((msg, idx) => (
        <div
          key={idx}
          className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          {/* ✅ AI doctor avatar */}
          {msg.sender === 'ai' && (
            <img src={doctor?.image || '/doctor1.png'} alt="Doctor" className="w-8 h-8 rounded-full border" />
          )}

          {/* ✅ Message bubble */}
          <div
            className={`px-3 py-2 rounded-lg max-w-xs ${
              msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-900'
            }`}
          >
            {msg.content}
          </div>

          {/* ✅ Replace static user.png with Clerk UserButton */}
          {msg.sender === 'user' && (
            <div className="w-8 h-8">
              <UserButton afterSignOutUrl="/" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default MessageList
