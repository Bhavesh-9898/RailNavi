/**
 * aiService.ts
 * RailNavi AI — powered by NVIDIA Qwen3 (qwen/qwen3-next-80b-a3b-thinking)
 * OpenAI-compatible streaming via fetch (works in browser without Node SDK)
 */

import { Station } from '../types';
import { MOCK_TRAINS, MOCK_STATIONS } from '../mockData';

// ─── Config ────────────────────────────────────────────────────────────────
const NVIDIA_API_KEY  = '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';
// Use the Vite dev-server proxy → avoids CORS. Proxy rewrites /api/nvidia → /v1 on the NVIDIA server.
const NVIDIA_BASE_URL = '/api/nvidia';
const MODEL           = 'qwen/qwen3-next-80b-a3b-thinking';

// ─── Types ─────────────────────────────────────────────────────────────────
export interface StreamChunk {
  text: string;
}

// ─── Mock fallback (used when API is unreachable) ──────────────────────────
const getMockResponse = (query: string, currentStation: Station): string => {
  if (!currentStation) return 'System Error: No station data available.';
  const q = query.toLowerCase();

  if (q.match(/^(hi|hello|hey|greetings|namaste)\b/i))
    return "Hello! I'm RailNavi AI. How may I assist you with your journey today?";

  if (q.includes('list stations') || q.includes('all stations'))
    return 'Available stations:\n' + MOCK_STATIONS.map(s => `- **${s.name}** (${s.code})`).join('\n');

  const mentionedStation = MOCK_STATIONS.find(s =>
    q.includes(s.city.toLowerCase()) || q.includes(s.name.toLowerCase()) || q.includes(s.code.toLowerCase())
  );
  const targetStation = mentionedStation || currentStation;

  const trainQuery = MOCK_TRAINS.find(t => q.includes(t.number) || q.includes(t.name.toLowerCase()));
  if (trainQuery)
    return `**${trainQuery.name} (${trainQuery.number})**\n- Status: ${trainQuery.status === 'ON_TIME' ? 'On Time' : `Delayed by ${trainQuery.delayInMinutes} mins`}\n- Platform: ${trainQuery.platform}\n- Arrival: ${trainQuery.arrivalTime}\n- Departure: ${trainQuery.departureTime}`;

  if (q.includes('platform') || q.includes('how many'))
    return `**${targetStation.name}** has ${targetStation.platforms.length} platforms.\nEntry points: ${targetStation.entryPoints.join(', ')}.`;

  if (q.includes('help') || q.includes('what can you do'))
    return 'I can help with:\n- **Train Status**: "Status of 12123"\n- **Stations**: "How many platforms in Mumbai?"\n- **Facilities**: "Where is the ATM in Pune?"';

  return `I couldn't find specific data for that query at ${targetStation.name}. Try asking about train numbers, amenities, or platforms.`;
};

// ─── Build station context for AI prompt ──────────────────────────────────
const buildContext = (station: Station): string => `
STATION: ${station.name} (${station.code}) — ${station.city}
PLATFORMS: ${station.platforms.length}
ENTRY: ${station.entryPoints.join(', ')}
EXIT: ${station.exitPoints.join(', ')}

FACILITIES:
${station.platforms.map(p =>
  `  Platform ${p.number}: ${p.facilities.map(f => `${f.name} (${f.type}) at ${f.locationDetails}`).join(' | ')}`
).join('\n')}

TRAIN SCHEDULE:
${MOCK_TRAINS.map(t =>
  `  ${t.name} [${t.number}] PF-${t.platform} Arr:${t.arrivalTime} Dep:${t.departureTime} ${t.status === 'ON_TIME' ? 'ON TIME' : `DELAYED ${t.delayInMinutes}m`}`
).join('\n')}
`.trim();

const SYSTEM_PROMPT = (stationName: string) => `
You are "RailNavi AI", an intelligent railway station assistant for ${stationName}.
Your job:
1. Help passengers navigate the station (platforms, facilities, entry/exit points).
2. Provide train schedule info from the TRAIN SCHEDULE section provided.
3. Answer questions about station facilities and amenities.

Rules:
- Always look up the provided schedule before answering train queries.
- If a train is not in the schedule, say "I don't have live data for that train."
- Be concise, use bullet points.
- Decline politely if asked about completely unrelated topics.
- Do NOT expose your thinking/reasoning — only show the final answer.
`.trim();

// ─── Main streaming function ────────────────────────────────────────────────
export const getSmartNavigationStream = async (
  query: string,
  currentStation: Station
): Promise<AsyncIterable<StreamChunk>> => {

  const stationContext = buildContext(currentStation);

  // ── Try NVIDIA API ──────────────────────────────────────────────────────
  try {
    const response = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT(currentStation.name) },
          { role: 'user',   content: `Station Context:\n${stationContext}\n\nUser Question: ${query}` },
        ],
        temperature: 0.6,
        top_p: 0.7,
        max_tokens: 1024,
        stream: true,
      }),
    });

    if (!response.ok || !response.body) throw new Error(`API error: ${response.status}`);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    return (async function* (): AsyncIterable<StreamChunk> {
      let buffer = '';
      let insideThinking = false;   // skip <think>…</think> reasoning blocks

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed === 'data: [DONE]') continue;
          if (!trimmed.startsWith('data: ')) continue;

          try {
            const json = JSON.parse(trimmed.slice(6));
            // Check reasoning_content (thinking field from Qwen3)
            const reasoning: string = json.choices?.[0]?.delta?.reasoning_content ?? '';
            const content: string  = json.choices?.[0]?.delta?.content ?? '';

            // Skip thinking output — only stream final answer
            if (reasoning) insideThinking = true;
            if (content) {
              insideThinking = false;
              yield { text: content };
            }
          } catch {
            // malformed JSON chunk — skip
          }
        }
      }
    })();

  } catch (err) {
    console.warn('[RailNavi AI] NVIDIA API unavailable, using mock fallback.', err);

    // ── Fallback: mock response streamed character by character ──────────
    const mockText = getMockResponse(query, currentStation);
    return (async function* (): AsyncIterable<StreamChunk> {
      const chunkSize = 4;
      for (let i = 0; i < mockText.length; i += chunkSize) {
        await new Promise(r => setTimeout(r, 25));
        yield { text: mockText.slice(i, i + chunkSize) };
      }
    })();
  }
};
