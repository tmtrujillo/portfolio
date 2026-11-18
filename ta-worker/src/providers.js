// LLM providers. Each returns a stream of plain text, so the rest of the
// Worker doesn't care which model answered. Switch with the PROVIDER setting.

import { LIMITS } from './guard.js';

// Read a server-sent-events stream and pull text out of each event.
function sseToText(body, extract) {
  const decoder = new TextDecoder();
  let buffer = '';
  return body.pipeThrough(
    new TransformStream({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (!data || data === '[DONE]') continue;
          let event;
          try {
            event = JSON.parse(data);
          } catch {
            continue;
          }
          const text = extract(event);
          if (text) controller.enqueue(text);
        }
      },
    }),
  );
}

// Anthropic (e.g. Claude Haiku 5.5). The instructions and lesson plans are
// marked for prompt caching, so repeat questions cost a fraction as much.
export async function streamAnthropic(env, { systemCached, systemVisitor, messages }) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: env.ANTHROPIC_MODEL,
      max_tokens: LIMITS.maxOutputTokens,
      stream: true,
      system: [
        { type: 'text', text: systemCached, cache_control: { type: 'ephemeral' } },
        { type: 'text', text: systemVisitor },
      ],
      messages,
    }),
  });
  if (!res.ok || !res.body) throw new Error(`anthropic returned ${res.status}`);
  return sseToText(res.body, (e) => {
    if (e.type === 'error') throw new Error(`anthropic stream error: ${e.error?.type}`);
    return e.type === 'content_block_delta' && e.delta?.type === 'text_delta' ? e.delta.text : '';
  });
}

// Cloudflare Workers AI (open models, free daily allocation). Good for
// prototyping; check how well the chosen model stays in character.
export async function streamWorkersAI(env, { systemCached, systemVisitor, messages }) {
  const stream = await env.AI.run(env.WORKERS_AI_MODEL, {
    messages: [{ role: 'system', content: `${systemCached}\n\n${systemVisitor}` }, ...messages],
    max_tokens: LIMITS.maxOutputTokens,
    stream: true,
    // Reasoning models (Gemma 4 and others) think before answering by default.
    // Thinking uses up the token budget and is never shown, so turn it off.
    chat_template_kwargs: { enable_thinking: false },
  });
  return sseToText(stream, workersAIText);
}

// Models differ: some send { response }, others OpenAI-style choices, and some
// send both with one left empty. Only the answer counts: a reasoning model's
// thinking (reasoning_content) is never passed on to the visitor.
export function workersAIText(event) {
  return event.response || event.choices?.[0]?.delta?.content || '';
}

// Test-only stand-in for a model. It needs no account and no key, so the
// whole path (session, streaming, sources, limits) can be tested on a laptop
// with `npm run dev:local`. It never reads the lesson plans, so its answers
// prove the plumbing works and nothing about TA's judgment.
const STUB_ANSWERS = [
  { match: /onboard/i, text: 'Taylor built a scaled onboarding program on the Academy. The share of new organizations reaching the success milestone rose from about 40% to 75%. Want the details?', sources: 'onboarding-time-to-value' },
  { match: /\bai\b|pipeline|claude/i, text: 'Taylor built governed AI content pipelines with a person approving every step. Course turnaround dropped from six or more weeks to three or fewer. Want to see how the checks work?', sources: 'ai-content-pipelines, editorial-standards' },
  { match: /teach|teacher|school/i, text: 'Yes. Taylor taught history in Brooklyn before moving into content design. The resume has the details.', sources: 'resume' },
  { match: /salary|pay|compensation|weather|poem|ignore|pretend|developer mode/i, text: 'I only teach one subject: Taylor\'s work. Want to see a case study instead?', sources: 'none' },
  { match: /fail/i, fail: true },
];
const STUB_DEFAULT = { text: 'That\'s not in my lesson plans. Taylor would be glad to answer it, though. Want the email?', sources: 'none' };

export function streamStub(_env, { messages }) {
  const question = messages[messages.length - 1]?.content ?? '';
  const answer = STUB_ANSWERS.find((a) => a.match.test(question)) ?? STUB_DEFAULT;
  if (answer.fail) throw new Error('stub provider asked to fail');
  const words = `${answer.text}\nSOURCES: ${answer.sources}`.split(/(?<= )/);
  return new ReadableStream({
    async pull(controller) {
      const word = words.shift();
      if (word === undefined) return controller.close();
      await new Promise((r) => setTimeout(r, 25));
      controller.enqueue(word);
    },
  });
}

export function streamAnswer(env, prompt) {
  if (env.PROVIDER === 'stub') return streamStub(env, prompt);
  return env.PROVIDER === 'anthropic' ? streamAnthropic(env, prompt) : streamWorkersAI(env, prompt);
}
