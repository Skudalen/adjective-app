import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic()

export async function POST(request: NextRequest) {
  try {
    const { adjective, previousSuggestions = [] } = await request.json()

    if (!adjective) {
      return NextResponse.json({ error: 'Adjective is required' }, { status: 400 })
    }

    const previousContext = previousSuggestions.length > 0
      ? `Previously suggested: ${previousSuggestions.join(', ')}.`
      : ''

    const prompt = `The user entered the adjective "${adjective}" to complete the phrase "very ${adjective}".

${previousContext}

Suggest ONE single, powerful word that can replace "very ${adjective}". The suggestion should:
- Be a single word (no hyphens)
- Be more impactful and sophisticated than the original phrase
- Be appropriate for formal writing
${previousSuggestions.length > 0 ? '- Be different from previous suggestions' : ''}

Respond with just the word in a JSON object with the format:
{
  "suggestion": "word"
}`

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 100,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : '{}'
    const text = raw.replace(/```(?:json)?\s*/g, '').replace(/```/g, '').trim()
    const result = JSON.parse(text)

    return NextResponse.json(result)
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json({ error: 'Failed to get suggestion' }, { status: 500 })
  }
}
