import { NextRequest, NextResponse } from 'next/server';

let _client: any = null;
async function getClient() {
  if (!_client) {
    const { default: OpenAI } = await import('openai');
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: 'https://api.deepseek.com/v1' });
  }
  return _client;
}

export async function POST(req: NextRequest) {
  try {
    const { topic, duration, format, tone } = await req.json();
    const client = await getClient();

    const prompt = `You are an expert video scriptwriter and storyboard artist. Create a comprehensive video script and storyboard for:

**Topic:** ${topic || 'General video content'}
**Duration:** ${duration || '5-10 minutes'}
**Format:** ${format || 'Tutorial'}
**Tone:** ${tone || 'Educational'}

Provide a complete production-ready video package:

## 1. VIDEO SCRIPT
Write a full, word-for-word script including:
- **Cold Open** (first 3-5 seconds — the hook)
- **Introduction** (who you are, what the video is about, why viewers should stay)
- **Main Content** broken into segments with timestamps
- **Call to Action** (like, subscribe, comment, visit link)
- **End Screen**

For each segment include:
- On-camera script text
- B-roll / visual direction notes in [BRACKETS]
- Graphics/animation cues in <ANGLE BRACKETS>
- Estimated duration

## 2. STORYBOARD
Describe 6-10 key scenes with:
- Scene number and title
- Visual description (what the viewer sees)
- Camera angle / shot type
- On-screen text or graphics
- Audio/sound cues

## 3. PRODUCTION NOTES
- Recommended B-roll ideas
- Graphics and lower-third suggestions
- Music/background audio recommendations
- Lighting mood notes

Write engaging, natural dialogue. Make the hook irresistible.`;

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
