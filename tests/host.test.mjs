import assert from 'node:assert/strict';
import test from 'node:test';

import { apply } from '../index.js';

function testWav(seconds = 1) {
  const samples = Math.max(1, seconds * 16000);
  const bytes = Buffer.alloc(44 + samples * 2);
  bytes.write('RIFF', 0);
  bytes.writeUInt32LE(bytes.length - 8, 4);
  bytes.write('WAVE', 8);
  bytes.write('fmt ', 12);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(16000, 24);
  bytes.writeUInt32LE(32000, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36);
  bytes.writeUInt32LE(samples * 2, 40);
  return bytes;
}

function createHarness(options = {}) {
  const providerId = 'english-sensevoice';
  let phase = options.phase ?? 'standby';
  const registered = options.registered ?? true;
  const prepareCalls = [];
  const transcribeCalls = [];
  const llmCalls = [];
  const routes = new Map();
  const sessionId = 'session-test';
  const defaultModelState = {
    pending: null,
    lastUsed: { provider: 'deepseek-account', model: 'deepseek-flash' },
  };
  const defaultLlm = {
    stream(input) {
      llmCalls.push(input);
      return (async function* () {
        yield { type: 'text-delta', text: 'Polished English transcript.' };
        yield { type: 'finish', reason: { kind: 'stop' } };
      })();
    },
  };
  const llm = 'llm' in options ? options.llm : defaultLlm;
  const agents = 'agents' in options
    ? options.agents
    : { get: (id) => (id === sessionId ? { session: {}, options: {} } : undefined) };
  const sessionProjections = 'sessionProjections' in options
    ? options.sessionProjections
    : { stateOf: (_session, key) => (key === 'modelSelection' ? options.modelState ?? defaultModelState : undefined) };
  const agentDefaultModel = 'agentDefaultModel' in options
    ? options.agentDefaultModel
    : { currentSelection: () => ({ provider: 'default-provider', model: 'default-model' }) };

  const provider = {
    id: providerId,
    name: 'Fake SenseVoice',
    languages: ['en'],
    preparation: {
      phase,
    },
  };

  const service = {
    snapshot() {
      provider.preparation.phase = phase;
      return {
        providers: registered ? [provider] : [],
        selection: { providerId, language: 'en' },
      };
    },
    prepare(id) {
      prepareCalls.push(id);
      phase = 'checking';
    },
    resolve(request) {
      return { ...request, provider };
    },
    async transcribe(spec, signal) {
      transcribeCalls.push({ spec, signal });
      return await (options.transcribe?.(spec, signal) ?? {
        text: 'hello from the local model',
        audioSeconds: 1,
        inferenceSeconds: 0.1,
      });
    },
  };

  const ctx = {
    speechToText: service,
    connection: {
      fetch: {
        register(route) {
          routes.set(route.path, route);
          return async () => {
            routes.delete(route.path);
          };
        },
      },
    },
    effect(run) {
      return run();
    },
    get(name) {
      switch (name) {
        case 'llm':
          return llm ?? undefined;
        case 'agents':
          return agents ?? undefined;
        case 'sessionProjections':
          return sessionProjections ?? undefined;
        case 'agentDefaultModel':
          return agentDefaultModel ?? undefined;
        default:
          return undefined;
      }
    },
  };

  apply(ctx);

  return {
    routes,
    prepareCalls,
    transcribeCalls,
    llmCalls,
    sessionId,
    setPhase(next) {
      phase = next;
    },
  };
}

function request(route, path, init) {
  assert.ok(route, `missing route ${path}`);
  return route.fetch(new Request(`http://127.0.0.1${path}`, init));
}

function streamChunks(chunks) {
  return (async function* () {
    for (const chunk of chunks) yield chunk;
  })();
}

function refineRequest(harness, body) {
  return request(
    harness.routes.get('/api/english-voice/refine'),
    '/api/english-voice/refine',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    },
  );
}

test('registers the four authenticated English voice routes', () => {
  const harness = createHarness();
  assert.deepEqual(
    [...harness.routes.keys()].sort(),
    [
      '/api/english-voice/prepare',
      '/api/english-voice/refine',
      '/api/english-voice/status',
      '/api/english-voice/transcribe',
    ],
  );
  for (const route of harness.routes.values()) {
    assert.equal(route.requestBody, 'buffered');
  }
});

test('status reports a cached provider as usable', async () => {
  const harness = createHarness();
  const response = await request(
    harness.routes.get('/api/english-voice/status'),
    '/api/english-voice/status',
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    usable: true,
    phase: 'standby',
    providerId: 'english-sensevoice',
    name: 'Fake SenseVoice',
    message: null,
    step: null,
    resource: null,
    completedBytes: null,
    totalBytes: null,
    download: null,
  });
});

test('status describes a missing provider without failing the route', async () => {
  const harness = createHarness({ registered: false });
  const response = await request(
    harness.routes.get('/api/english-voice/status'),
    '/api/english-voice/status',
  );
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.usable, false);
  assert.equal(body.phase, 'missing');
});

test('prepare joins the provider preparation task only when assets are missing', async () => {
  const harness = createHarness({ phase: 'unprepared' });
  const response = await request(
    harness.routes.get('/api/english-voice/prepare'),
    '/api/english-voice/prepare',
    { method: 'POST' },
  );
  assert.equal(response.status, 202);
  const body = await response.json();
  assert.equal(body.phase, 'checking');
  assert.deepEqual(harness.prepareCalls, ['english-sensevoice']);
});

test('prepare is a no-op for a usable or already-running provider', async () => {
  const harness = createHarness({ phase: 'ready' });
  const response = await request(
    harness.routes.get('/api/english-voice/prepare'),
    '/api/english-voice/prepare',
    { method: 'POST' },
  );
  assert.equal(response.status, 202);
  assert.equal((await response.json()).phase, 'ready');
  assert.deepEqual(harness.prepareCalls, []);

  harness.setPhase('downloading');
  const running = await request(
    harness.routes.get('/api/english-voice/prepare'),
    '/api/english-voice/prepare',
    { method: 'POST' },
  );
  assert.equal(running.status, 202);
  assert.equal((await running.json()).phase, 'downloading');
  assert.deepEqual(harness.prepareCalls, []);
});

test('transcribe rejects a model that is not ready', async () => {
  const harness = createHarness({ phase: 'downloading' });
  const response = await request(
    harness.routes.get('/api/english-voice/transcribe'),
    '/api/english-voice/transcribe',
    {
      method: 'POST',
      headers: { 'content-type': 'audio/wav' },
      body: testWav(),
    },
  );
  assert.equal(response.status, 409);
  assert.equal((await response.json()).code, 'not-ready');
  assert.equal(harness.transcribeCalls.length, 0);
});

test('transcribe validates the upload before calling the provider', async () => {
  const harness = createHarness();
  const route = harness.routes.get('/api/english-voice/transcribe');

  const wrongType = await request(route, '/api/english-voice/transcribe', {
    method: 'POST',
    headers: { 'content-type': 'audio/webm' },
    body: testWav(),
  });
  assert.equal(wrongType.status, 415);

  const tooShort = await request(route, '/api/english-voice/transcribe', {
    method: 'POST',
    headers: { 'content-type': 'audio/wav' },
    body: new Uint8Array(20),
  });
  assert.equal(tooShort.status, 415);
  assert.equal(harness.transcribeCalls.length, 0);
});

test('transcribe sends only English audio to the selected provider', async () => {
  const harness = createHarness();
  const audio = testWav();
  const response = await request(
    harness.routes.get('/api/english-voice/transcribe'),
    '/api/english-voice/transcribe?language=zh',
    {
      method: 'POST',
      headers: { 'content-type': 'audio/wav' },
      body: audio,
      // A caller cannot smuggle another language through the route.
    },
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    text: 'hello from the local model',
    audioSeconds: 1,
    inferenceSeconds: 0.1,
  });

  assert.equal(harness.transcribeCalls.length, 1);
  const { spec } = harness.transcribeCalls[0];
  assert.equal(spec.language, 'en');
  assert.equal(spec.providerId, 'english-sensevoice');
  assert.equal(spec.audio.byteLength, audio.byteLength);
});

test('transcribe reports a provider failure as a JSON error', async () => {
  const harness = createHarness({
    transcribe() {
      throw new Error('inference exploded');
    },
  });
  const response = await request(
    harness.routes.get('/api/english-voice/transcribe'),
    '/api/english-voice/transcribe',
    {
      method: 'POST',
      headers: { 'content-type': 'audio/wav' },
      body: testWav(),
    },
  );
  assert.equal(response.status, 500);
  const body = await response.json();
  assert.equal(body.code, 'transcription-failed');
  assert.match(body.error, /inference exploded/);
});

test('refine polishes with the current Session model and returns its route', async () => {
  const harness = createHarness();
  const response = await refineRequest(harness, {
    text: '  hello wrld, this is a tesst  ',
    sessionId: harness.sessionId,
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    text: 'Polished English transcript.',
    polished: true,
    provider: 'deepseek-account',
    model: 'deepseek-flash',
  });

  assert.equal(harness.llmCalls.length, 1);
  const call = harness.llmCalls[0];
  assert.equal(call.provider, 'deepseek-account');
  assert.equal(call.model, 'deepseek-flash');
  assert.equal(call.sessionId, 'session-test');
  assert.match(call.system, /speech-to-text/);
  assert.match(call.system, /homophones/);
  assert.match(call.messages[0].content[0].text, /hello wrld, this is a tesst/);
  assert.match(call.messages[0].content[0].text, /data to edit/i);
});

test('refine uses the profile default when no Session Agent is live', async () => {
  const calls = [];
  const harness = createHarness({
    agents: { get: () => undefined },
    sessionProjections: null,
    agentDefaultModel: {
      currentSelection: () => ({ provider: 'default-provider', model: 'default-model' }),
    },
    llm: {
      stream(input) {
        calls.push(input);
        return streamChunks([
          { type: 'text-delta', text: 'Raw fallback test.' },
          { type: 'finish', reason: { kind: 'stop' } },
        ]);
      },
    },
  });
  const response = await refineRequest(harness, { text: 'raw fallback test', sessionId: 'unknown' });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).polished, true);
  assert.equal(calls[0].provider, 'default-provider');
  assert.equal(calls[0].model, 'default-model');
});

test('refine unwraps a fenced model answer', async () => {
  const harness = createHarness({
    llm: {
      stream() {
        return streamChunks([
          { type: 'text-delta', text: '```text\nFenced corrected text.\n```' },
          { type: 'finish', reason: { kind: 'stop' } },
        ]);
      },
    },
  });
  const response = await refineRequest(harness, {
    text: 'fenced corected text',
    sessionId: harness.sessionId,
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    text: 'Fenced corrected text.',
    polished: true,
    provider: 'deepseek-account',
    model: 'deepseek-flash',
  });
});

test('refine keeps the raw transcript when no model or provider is available', async () => {
  const noModel = createHarness({ llm: null });
  const response = await refineRequest(noModel, { text: 'raw transcript' });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.text, 'raw transcript');
  assert.equal(body.polished, false);
  assert.match(body.warning, /unavailable/i);
});

test('refine keeps the raw transcript when the model reports an error', async () => {
  const harness = createHarness({
    llm: {
      stream() {
        return streamChunks([
          { type: 'text-delta', text: 'partial' },
          { type: 'finish', reason: { kind: 'error', failure: { message: 'upstream refused' } } },
        ]);
      },
    },
  });
  const response = await refineRequest(harness, { text: 'keep this raw text' });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.text, 'keep this raw text');
  assert.equal(body.polished, false);
  assert.equal(body.warning, 'upstream refused');
});

test('refine rejects invalid or empty transcript requests', async () => {
  const harness = createHarness();
  const invalidJson = await request(
    harness.routes.get('/api/english-voice/refine'),
    '/api/english-voice/refine',
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{not json' },
  );
  assert.equal(invalidJson.status, 400);

  const empty = await refineRequest(harness, { text: '   ' });
  assert.equal(empty.status, 400);
  assert.equal((await empty.json()).code, 'empty-text');
});
