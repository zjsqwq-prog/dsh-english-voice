import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = (name) => readFile(new URL(name, root), 'utf8');
const readJson = async (name) => JSON.parse(await read(name));

test('bundle manifest exports runtime files, display metadata, and its icon', async () => {
  const pkg = await readJson('package.json');
  assert.equal(pkg.name, '@local/dsh-english-voice');
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(pkg.dsh.client.platform, 'web');
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-conversation'));
  assert.equal(pkg.exports['.'], './index.js');
  assert.equal(pkg.exports['./client'], './client.js');
  for (const name of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale/*.json']) {
    assert.ok(pkg.files.includes(name), `${name} is listed in files`);
  }
  for (const name of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale/en.json', 'locale/zh.json']) {
    await read(name);
  }
});

test('locales contain meaningful titles and descriptions for both shipped UI languages', async () => {
  for (const locale of ['en', 'zh']) {
    const data = await readJson(`locale/${locale}.json`);
    assert.ok(data.meta.title.length > 3, `${locale} title`);
    assert.ok(data.meta.description.length > 10, `${locale} description`);
    assert.match(data.meta.description, /SenseVoice/);
  }
  const icon = await read('icon.svg');
  assert.match(icon, /^<svg\b/);
  assert.match(icon, /<title>|<title /);
  assert.match(icon, /EN/);
});

test('bundle layer pins English and reuses the shipped local speech provider', async () => {
  const patch = await read('cordis.patch.yml');
  assert.match(patch, /defaultProvider:\s+english-sensevoice/);
  assert.match(patch, /language:\s+en\b/);
  assert.match(patch, /providerId:\s+english-sensevoice/);
  assert.match(patch, /dataRoot:\s+!!js dshHomePath\('speech-to-text', 'sensevoice'\)/);
  assert.match(patch, /name:\s+'@local\/dsh-english-voice'/);
});

test('client ships upload controls and chunked local file transcription', async () => {
  const source = await read('client.js');
  assert.match(source, /data-evi-upload/);
  assert.match(source, /type: 'file'/);
  assert.match(source, /accept: AUDIO_ACCEPT/);
  assert.match(source, /MAX_FILE_SECONDS = 30 \* 60/);
  assert.match(source, /MAX_FILE_BYTES = 200 \* 1024 \* 1024/);
  assert.match(source, /function splitAudioChunks/);
  assert.match(source, /transcribingFile/);
  assert.match(source, /fileDecode/);
  assert.match(source, /function polishTranscript/);
  assert.match(source, /api\.refine/);
  assert.match(source, /refining/);
});

test('client module stays in the lazy-module format and registers localized UI', async () => {
  let loaded;
  globalThis.window = {
    __ModuleLoader__: {
      load(definition) {
        loaded = definition;
      },
    },
  };
  const source = await read('client.js');
  await import(new URL('../client.js?bundle-test', import.meta.url));

  assert.equal(loaded.id, '@local/dsh-english-voice');
  assert.equal(typeof loaded.factory, 'function');

  const fakeReact = {
    createElement() {
      return null;
    },
    Fragment: Symbol('Fragment'),
  };
  const mod = loaded.factory((name) => {
    assert.equal(name, 'react');
    return fakeReact;
  });
  assert.deepEqual(mod.inject, ['slots', 'locale']);
  assert.equal(typeof mod.apply, 'function');

  const dictionaries = {};
  const injections = [];
  const slots = [];
  const ctx = {
    effect(run) {
      return run();
    },
    locale: {
      register(namespace, values) {
        dictionaries[namespace] = values;
        return () => {};
      },
    },
    slots: {
      inject(name, run) {
        injections.push(name);
        return run();
      },
      register(options, component) {
        slots.push({ options, component });
        return () => {};
      },
    },
  };
  mod.apply(ctx);

  const values = dictionaries['english-voice'];
  assert.ok(values?.en, 'English dictionary');
  assert.ok(values?.zh, 'Chinese dictionary');
  assert.deepEqual(Object.keys(values.en).sort(), Object.keys(values.zh).sort());

  const usedKeys = new Set([...source.matchAll(/\bt\('([^']+)'/g)].map((match) => match[1]));
  assert.ok(usedKeys.size > 20, 'test should inspect the UI dictionary usage');
  for (const key of usedKeys) {
    assert.ok(key in values.en, `English dictionary has ${key}`);
    assert.ok(key in values.zh, `Chinese dictionary has ${key}`);
  }

  assert.deepEqual(injections, ['conversation.input.activity']);
  assert.equal(slots.length, 1);
  assert.equal(slots[0].options.name, 'conversation.input.activity');
  assert.equal(slots[0].options.locale, 'english-voice');
  assert.equal(typeof slots[0].component, 'function');
});
