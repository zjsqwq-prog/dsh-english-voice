# English Audio to Text

[GitHub repository](https://github.com/zjsqwq-prog/dsh-english-voice)

English-only audio-to-text for the DeepSeek Harness composer, including the DSH
Desktop window. Local SenseVoice produces the raw transcript, then the current
Session's model proofreads it into fluent English using the whole passage as
context.

- **Microphone:** click the microphone in the composer, speak English, then click
  Stop.
- **Audio file:** click the upload icon beside the microphone, choose an MP3,
  WAV, M4A, AAC, FLAC, OGG/Opus, or WebM file, and wait for it to be transcribed.
  The file is decoded in the browser, split into at most two-minute chunks at
  quiet points, and transcribed locally.
- **Context polish:** after the raw transcript is complete, it is sent to the
  model currently selected for this Session. The model corrects likely
  misrecognitions, homophones, names, punctuation, grammar, and speech
  disfluencies while keeping the meaning and detail. The row shows “Polishing
  English with context…”. If that extra model call is unavailable or fails, the
  raw transcript is inserted instead, so no speech is lost.
- The final text is inserted at the caret that was current when recording or
  file processing started.
- Audio itself stays on the machine running DSH and is transcribed by the
  shipped local SenseVoice ONNX provider. No Python, ffmpeg, compiler, or model
  conversion is needed. Only the transcript text goes to the currently selected
  chat model for proofreading; that model's provider is whatever the Session
  already uses.
- The language is fixed to English in this version. There is no language picker
  and the host never accepts a caller-supplied language for this route.

## Requirements

- DSH Desktop or the Web host (`dsh web`) and the shipped
  `@deepseek-ai/dsh-experimental-speech-to-text` and
  `@deepseek-ai/dsh-experimental-speech-to-text-sensevoice` packages (they are
  part of the DSH installation). In this DSH Desktop setup the embedded window
  is served by its own `dsh web` host, so the `web` profile is the one the
  Desktop window actually loads.
- Microphone access for the page. Browsers only allow it on `https://` or a
  loopback origin such as `http://127.0.0.1`.
- A text model selected for the Session (or a profile default model) for the
  context-polish step. The model provider must already be configured for chat.
- About 239 MB of model weights plus a small VAD model. The cache is shared with
  the official Voice Input bundle under `$DSH_HOME/speech-to-text/sensevoice`.
  On a machine where that cache is missing, the microphone row offers an
  explicit download instead of downloading silently.

## Install

Clone the public repository:

```powershell
git clone https://github.com/zjsqwq-prog/dsh-english-voice.git
```

From a DSH checkout or installation with `dsh` on `PATH`, install the clone:

```powershell
dsh plugin --profile web add "C:/path/to/dsh-english-voice"
```

Then add `@local/dsh-english-voice` to `dsh.profile.bundles` in the profile's
`package.json`. A profile with live patch reload picks it up without restarting
the Host; reload the page if the microphone button is not visible yet.

When developing from a linked checkout, client changes may reload through the
client HMR channel; if they do not, reload the page or toggle the bundle in
**Plugins**. Changes to the Host entry (`index.js`) load after the profile
recomposes, for example after toggling a plugin in **Plugins**, or after
restarting the Host; editing the linked Host file alone does not hot-reload it.

Disable or remove the bundle from **Plugins** (or remove it from
`dsh.profile.bundles`) to unload both the browser control and the local speech
service.

## Behaviour and limits

1. Microphone recordings are mono 16 kHz PCM WAV, truncated to two minutes.
2. Uploaded files may be up to 200 MB and 30 minutes. They are decoded by the
   Web Audio API; common codecs supported by Chromium (MP3, WAV, M4A/AAC, FLAC,
   OGG/Opus, WebM/Opus) work. Each generated two-minute WAV chunk is smaller
   than the host's 4 MiB limit.
3. The model is loaded lazily. The first transcription can wait for the local
   worker to start and load the model.
4. Recording stops on the Stop button, the two-minute limit, window blur, hiding
   the page, Escape, a session switch, or plugin disposal. File processing
   continues while the page is hidden and can be cancelled with the close
   button or Escape.
5. If the draft changes while transcription is running, the transcript is kept
   in the row and can be inserted at the current caret. It is never discarded
   silently.
6. Context polish is best-effort. It uses the Session's pending model selection,
   then the last request header, then the Agent's initial route, then the profile
   default; it does not persist an extra chat message. If the provider is
   missing, the call fails, the response is truncated, or the result differs too
   much in length, the raw transcript is kept.
7. There is no streaming partial transcript, automatic send, microphone picker,
   or multilingual selection in this version.
8. The composer control and the host endpoint are owned by this bundle. If the
   official Voice Input bundle is also enabled, both controls would compete for
   the composer activity slot; enable one of them at a time.

## Tests

```powershell
node --test tests/host.test.mjs tests/bundle.test.mjs
```

The host tests cover status, preparation, WAV validation, English-only provider
routing, context-polish route selection/fallback behavior, and error responses.
The bundle tests cover the manifest, localized display metadata, icon, patch
pinning, upload/chunk wiring, lazy client module registration, and completeness
of the UI dictionaries.

## Files

| File | Role |
|---|---|
| `cordis.patch.yml` | Selects English, inserts the shipped speech service, local SenseVoice provider, and this plugin |
| `index.js` | Authenticated `/api/english-voice/*` routes for local English transcription and context polish through the Session's current model |
| `client.js` | Composer microphone and audio-file UI, WAV capture/decoding, file chunking, context-polish UI, preparation UI, error handling, and caret-safe transcript insertion |
| `locale/*.json` | Plugin Manager title and description |
| `icon.svg` | Original microphone + EN icon |

## License

MIT
