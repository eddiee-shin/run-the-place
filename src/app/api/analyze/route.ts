import { NextResponse } from 'next/server'
import { GoogleGenAI, Type, Schema } from '@google/genai'

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
})

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    distance_km: { type: Type.NUMBER, description: "Total distance in km" },
    duration_sec: { type: Type.INTEGER, description: "Duration in seconds" },
    activity_date: { type: Type.STRING, description: "YYYY-MM-DD" },
    source_app: { type: Type.STRING, description: "App name" },
    verified: { type: Type.BOOLEAN, description: "True if distance >= 10km" }
  },
  required: ["distance_km", "duration_sec", "activity_date", "verified"]
}

export async function POST(request: Request) {
  try {
    const { imageBase64 } = await request.json()
    if (!imageBase64) return NextResponse.json({ error: 'Missing image' }, { status: 400 })

    const base64Data = imageBase64.split(',')[1] || imageBase64

    const prompt = "Extract running activity details from this screenshot. Set 'verified' to true if distance_km is 10 or more."

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            { inlineData: { data: base64Data, mimeType: "image/jpeg" } }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    })

    const text = response.text ?? ''
    const data = JSON.parse(text)
    return NextResponse.json({ success: true, data })

  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
