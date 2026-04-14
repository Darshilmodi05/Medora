import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

export async function POST(req: NextRequest) {
  try {
    console.log('🎤 Transcription API hit')

    const data = await req.formData()
    const file = data.get('file') as Blob

    if (!file) {
      return NextResponse.json({ error: 'No file' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    console.log('✅ Audio size:', buffer.length)

    const API_KEY = process.env.ASSEMBLYAI_API_KEY!

    // ✅ Upload
    const uploadRes = await axios.post(
      'https://api.assemblyai.com/v2/upload',
      buffer,
      {
        headers: {
          authorization: API_KEY,
          'content-type': 'application/octet-stream',
        },
      }
    )

    const audioUrl = uploadRes.data.upload_url
    console.log('✅ Uploaded:', audioUrl)

    // ✅ Transcription (🔥 FIXED SETTINGS)
    const transcriptRes = await axios.post(
      'https://api.assemblyai.com/v2/transcript',
      {
        audio_url: audioUrl,
        speech_model: 'universal', // 🔥 better for noisy input
        language_code: 'en',
        punctuate: true,
        format_text: true,
      },
      {
        headers: {
          authorization: API_KEY,
          'content-type': 'application/json',
        },
      }
    )

    const id = transcriptRes.data.id
    console.log('📝 ID:', id)

    // ✅ Poll
    let text = ''
    let status = 'queued'

    while (status === 'queued' || status === 'processing') {
      await new Promise((r) => setTimeout(r, 1500))

      const res = await axios.get(
        `https://api.assemblyai.com/v2/transcript/${id}`,
        {
          headers: { authorization: API_KEY },
        }
      )

      status = res.data.status
      console.log('🔄 Status:', status)

      if (status === 'completed') {
        text = res.data.text || ''
        console.log('✅ Result:', text)
        break
      }

      if (status === 'error') {
        return NextResponse.json(
          { error: res.data.error },
          { status: 500 }
        )
      }
    }

    // 🔥 IMPORTANT FIX
    if (!text || text.trim() === '') {
      return NextResponse.json({
        text: 'I could not hear clearly. Please speak louder and try again.',
      })
    }

    return NextResponse.json({ text })
  } catch (err: any) {
    console.error('💥 Error:', err)
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    )
  }
}