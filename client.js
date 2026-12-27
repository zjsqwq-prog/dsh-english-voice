window.__ModuleLoader__.load({
  id: '@local/dsh-english-voice',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'english-voice';
    const API_ROOT = '/api/english-voice';
    const MAX_RECORD_SECONDS = 120;
    const MAX_RECORD_MS = MAX_RECORD_SECONDS * 1000;
    const MAX_AUDIO_BYTES = 4 * 1024 * 1024;
    const MAX_FILE_BYTES = 200 * 1024 * 1024;
    const MAX_FILE_SECONDS = 30 * 60;
    const AUDIO_FILE_EXTENSIONS = new Set(['mp3', 'wav', 'm4a', 'aac', 'flac', 'ogg', 'opus', 'webm']);
    const AUDIO_ACCEPT = 'audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg,.opus,.webm';

    const zh = {
      dictate: '英文语音听写',
      start: '开始英文语音听写',
      uploadFile: '上传音频文件转文字',
      stop: '停止并转写',
      cancel: '取消',
      discard: '丢弃识别文字',
      requesting: '请允许使用麦克风…',
      recording: '正在聆听…',
      transcribing: '正在本地转写…',
      refining: '正在结合上下文校正英文…',
      transcribingFile: '正在本地转写音频文件…',
      transcribingFileProgress: '正在本地转写音频文件… {current}/{total}',
      checking: '正在检查本地英文模型…',
      preparing: '正在准备本地英文模型…',
      waking: '正在唤醒本地英文模型…',
      downloading: '正在下载本地英文模型… {completed} / {total} MB',
      downloadingUnknown: '正在下载本地英文模型… 已下载 {completed} MB',
      loading: '正在加载本地英文模型…',
      setup: '本地英文模型约 230 MB，需要下载一次。',
      download: '下载',
      retry: '重试',
      failed: '转写失败：{message}',
      voiceFailed: '英文语音输入失败：{message}',
      prepareFailed: '无法准备本地英文模型：{message}',
      prepareCancelled: '本地模型准备已取消。',
      empty: '未识别到英文语音。',
      emptyCapture: '没有录到声音，请重试。',
      conflict: '转写期间草稿已修改，识别文字已保留，可在当前光标处插入。',
      insert: '插入',
      retryRecording: '重新录音',
      chooseAnotherFile: '选择其他音频文件',
      fileUnsupported: '请选择音频文件（MP3、WAV、M4A、AAC、FLAC、OGG、Opus 或 WebM）。',
      fileTooLarge: '音频文件过大，请选择小于 200 MB 的文件。',
      fileTooLong: '暂不支持超过 30 分钟的音频文件。',
      fileEmpty: '该文件中没有可播放的音频。',
      fileDecode: '无法解码该音频文件，请尝试 MP3、WAV、M4A、AAC、FLAC、OGG、Opus 或 WebM。',
      noPermission: '麦克风访问被拒绝。',
      noDevice: '未找到可用的麦克风。',
      deviceBusy: '无法打开麦克风，可能正被其他应用占用。',
      unavailable: '当前浏览器不支持麦克风录音。',
      interrupted: '录音被中断，请重试。',
      tooLarge: '录音过长，无法转写。',
      offline: '无法连接本地语音服务。',
      auth: '登录状态已失效，请刷新页面后重试。',
      serviceMissing: '没有找到英文语音服务，请检查插件是否已启用。',
      notReady: '本地英文模型尚未就绪。',
      badAudio: '录音格式无效，无法转写。',
      missingProvider: '本地英文语音识别提供器未注册。',
      unknown: '未知错误',
      cancelled: '已取消语音输入。',
    };

    const en = {
      dictate: 'Dictate in English',
      start: 'Start English dictation',
      uploadFile: 'Transcribe an audio file',
      stop: 'Stop and transcribe',
      cancel: 'Cancel',
      discard: 'Discard transcript',
      requesting: 'Allow microphone access…',
      recording: 'Listening…',
      transcribing: 'Transcribing locally…',
      refining: 'Polishing English with context…',
      transcribingFile: 'Transcribing audio file locally…',
      transcribingFileProgress: 'Transcribing audio file locally… {current}/{total}',
      checking: 'Checking the local English model…',
      preparing: 'Preparing the local English model…',
      waking: 'Waking the local English model…',
      downloading: 'Downloading the local English model… {completed} / {total} MB',
      downloadingUnknown: 'Downloading the local English model… {completed} MB downloaded',
      loading: 'Loading the local English model…',
      setup: 'The local English model is about 230 MB and needs to be downloaded once.',
      download: 'Download',
      retry: 'Retry',
      failed: 'Transcription failed: {message}',
      voiceFailed: 'English voice input failed: {message}',
      prepareFailed: 'Could not prepare the local English model: {message}',
      prepareCancelled: 'Local model preparation was cancelled.',
      empty: 'No English speech was detected.',
      emptyCapture: 'Nothing was recorded. Try again.',
      conflict: 'The draft changed while transcription was running. The transcript is preserved and can be inserted at the current caret.',
      insert: 'Insert',
      retryRecording: 'Try again',
      chooseAnotherFile: 'Choose another audio file',
      fileUnsupported: 'Choose an audio file (MP3, WAV, M4A, AAC, FLAC, OGG, Opus, or WebM).',
      fileTooLarge: 'That audio file is too large. Choose one under 200 MB.',
      fileTooLong: 'Audio files longer than 30 minutes are not supported yet.',
      fileEmpty: 'No playable audio was found in that file.',
      fileDecode: 'Could not decode that audio file. Try MP3, WAV, M4A, AAC, FLAC, OGG, Opus, or WebM.',
      noPermission: 'Microphone access was denied.',
      noDevice: 'No microphone was found.',
      deviceBusy: 'The microphone could not be opened. It may be in use by another app.',
      unavailable: 'Microphone recording is not available in this browser.',
      interrupted: 'The recording was interrupted. Try again.',
      tooLarge: 'The recording is too long to transcribe.',
      offline: 'Could not reach the local speech service.',
      auth: 'Your session has expired. Refresh the page and sign in again.',
      serviceMissing: 'The English speech service could not be found. Check that the plugin is enabled.',
      notReady: 'The local English model is not ready yet.',
      badAudio: 'The recording could not be sent to the transcriber.',
      missingProvider: 'The local English speech provider is not registered.',
      unknown: 'Unknown error',
      cancelled: 'Voice input was cancelled.',
    };

    const CSS = `
      .evi-root {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        min-width: 0;
        max-width: 100%;
      }
      .evi-root-expanded {
        display: flex;
        flex: 1 1 auto;
        width: 100%;
        min-width: 0;
      }
      .evi-trigger,
      .evi-round {
        appearance: none;
        -webkit-appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 0;
        border-radius: 999px;
        background: transparent;
        color: var(--dsw-alias-label-secondary, #7a7a7a);
        cursor: pointer;
        flex: none;
        padding: 0;
        transition: background-color 120ms ease, color 120ms ease, opacity 120ms ease;
      }
      .evi-trigger {
        width: 28px;
        height: 28px;
      }
      .evi-round {
        width: 32px;
        height: 32px;
        background: var(--dsw-specific-selector, rgba(127, 127, 127, 0.12));
        color: var(--dsw-alias-label-primary, #222);
      }
      .evi-trigger:hover:not(:disabled),
      .evi-round:hover:not(:disabled) {
        background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.14));
        color: var(--dsw-alias-label-primary, #222);
      }
      .evi-trigger:disabled,
      .evi-round:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .evi-trigger:focus-visible,
      .evi-round:focus-visible,
      .evi-text-button:focus-visible {
        outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe);
        outline-offset: 2px;
      }
      .evi-icon {
        display: block;
        width: 18px;
        height: 18px;
      }
      .evi-round .evi-icon {
        width: 16px;
        height: 16px;
      }
      .evi-row {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        min-width: 0;
        min-height: 34px;
      }
      .evi-message {
        display: flex;
        align-items: center;
        gap: 6px;
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        color: var(--dsw-alias-label-secondary, #7a7a7a);
        font-size: 12px;
        line-height: 18px;
      }
      .evi-row-error .evi-message {
        color: var(--dsw-alias-state-error-primary, #d14343);
      }
      .evi-text {
        display: block;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .evi-dot {
        flex: none;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--dsw-alias-state-error-primary, #d14343);
        animation: evi-pulse 1.1s ease-in-out infinite;
      }
      .evi-spinner {
        flex: none;
        width: 12px;
        height: 12px;
        border: 2px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.3));
        border-top-color: var(--dsw-alias-label-secondary, #7a7a7a);
        border-radius: 50%;
        animation: evi-spin 0.85s linear infinite;
      }
      .evi-text-button {
        appearance: none;
        -webkit-appearance: none;
        flex: none;
        height: 28px;
        padding: 0 10px;
        border: 0.5px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.3));
        border-radius: 8px;
        background: transparent;
        color: var(--dsw-alias-label-primary, #222);
        font: inherit;
        font-size: 12px;
        line-height: 1;
        white-space: nowrap;
        cursor: pointer;
        transition: background-color 120ms ease, opacity 120ms ease;
      }
      .evi-text-button:hover:not(:disabled) {
        background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.14));
      }
      .evi-text-button:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .evi-primary {
        font-weight: 500;
      }
      @keyframes evi-pulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.35; transform: scale(0.82); }
      }
      @keyframes evi-spin {
        to { transform: rotate(360deg); }
      }
      @media (prefers-reduced-motion: reduce) {
        .evi-dot,
        .evi-spinner {
          animation: none;
        }
      }
    `;

    class RecordingError extends Error {
      constructor(kind) {
        super(kind);
        this.name = 'RecordingError';
        this.kind = kind;
      }
    }

    class ApiError extends Error {
      constructor(status, code, message) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
      }
    }

    function encodeWave(samples) {
      const bytes = new Uint8Array(44 + samples.length * 2);
      const view = new DataView(bytes.buffer);
      const text = (at, value) => {
        for (let index = 0; index < value.length; index += 1) {
          bytes[at + index] = value.charCodeAt(index);
        }
      };
      text(0, 'RIFF');
      view.setUint32(4, bytes.length - 8, true);
      text(8, 'WAVE');
      text(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, 16000, true);
      view.setUint32(28, 32000, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      text(36, 'data');
      view.setUint32(40, samples.length * 2, true);
      for (let index = 0; index < samples.length; index += 1) {
        const sample = Math.max(-1, Math.min(1, samples[index]));
        view.setInt16(44 + index * 2, Math.round(sample * (sample < 0 ? 32768 : 32767)), true);
      }
      return bytes;
    }

    /** One microphone acquisition, from permission prompt through WAV encoding. */
    class Recording {
      constructor() {
        this.stream = undefined;
        this.recorder = undefined;
        this.chunks = [];
        this.lifetime = new AbortController();
        this.disposal = undefined;
      }

      async start(onError) {
        if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
          throw new RecordingError('unavailable');
        }
        if (typeof MediaRecorder === 'undefined') {
          throw new RecordingError('unavailable');
        }

        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true },
            video: false,
          });
        } catch (failure) {
          if (failure instanceof DOMException) {
            if (failure.name === 'NotAllowedError' || failure.name === 'SecurityError') {
              throw new RecordingError('permission');
            }
            if (failure.name === 'NotFoundError' || failure.name === 'OverconstrainedError') {
              throw new RecordingError('deviceMissing');
            }
            if (failure.name === 'NotReadableError' || failure.name === 'TrackStartError') {
              throw new RecordingError('deviceBusy');
            }
            if (failure.name === 'AbortError') throw new RecordingError('cancelled');
          }
          throw failure;
        }

        if (this.lifetime.signal.aborted) {
          stream.getTracks().forEach((track) => track.stop());
          throw new RecordingError('cancelled');
        }
        this.stream = stream;

        try {
          this.recorder = new MediaRecorder(stream);
          this.recorder.ondataavailable = (event) => {
            if (!this.lifetime.signal.aborted && event.data.size > 0) {
              this.chunks.push(event.data);
            }
          };
          this.recorder.onerror = () => this.interrupted(onError);
          for (const track of stream.getAudioTracks()) {
            track.addEventListener(
              'ended',
              () => this.interrupted(onError),
              { signal: this.lifetime.signal },
            );
          }
          this.recorder.start();
        } catch (failure) {
          await this.dispose();
          throw failure;
        }
      }

      interrupted(onError) {
        if (this.lifetime.signal.aborted) return;
        this.dispose().catch(() => {});
        try {
          onError?.(new RecordingError('interrupted'));
        } catch (failure) {
          console.error('English voice input error handler failed', failure);
        }
      }

      async stop(maxDurationSeconds) {
        const recorder = this.recorder;
        if (!recorder || recorder.state !== 'recording') {
          await this.dispose();
          throw new RecordingError('empty');
        }

        try {
          const blob = await new Promise((resolve, reject) => {
            recorder.onstop = () => resolve(new Blob(this.chunks, { type: recorder.mimeType }));
            recorder.onerror = () => reject(new RecordingError('empty'));
            recorder.stop();
          });
          this.stream?.getTracks().forEach((track) => track.stop());
          this.lifetime.signal.throwIfAborted();
          if (blob.size === 0) throw new RecordingError('empty');

          const audio = await blob.arrayBuffer();
          this.lifetime.signal.throwIfAborted();

          const decodeContext = new AudioContext();
          try {
            const decoded = await decodeContext.decodeAudioData(audio);
            this.lifetime.signal.throwIfAborted();
            const frames = Math.max(
              1,
              Math.floor(Math.min(decoded.duration, maxDurationSeconds) * 16000),
            );
            const offline = new OfflineAudioContext(1, frames, 16000);
            const source = offline.createBufferSource();
            source.buffer = decoded;
            source.connect(offline.destination);
            source.start();
            const resampled = await offline.startRendering();
            this.lifetime.signal.throwIfAborted();
            return encodeWave(resampled.getChannelData(0));
          } finally {
            await decodeContext.close().catch(() => {});
          }
        } finally {
          await this.dispose();
        }
      }

      dispose() {
        if (this.disposal !== undefined) return this.disposal;
        try {
          this.release();
          this.disposal = Promise.resolve();
        } catch (failure) {
          this.disposal = Promise.reject(failure);
        }
        return this.disposal;
      }

      release() {
        this.lifetime.abort(new RecordingError('cancelled'));
        if (this.recorder?.state === 'recording') {
          try {
            this.recorder.stop();
          } catch {
            // The recorder may already be stopping; the track release below is authoritative.
          }
        }
        this.stream?.getTracks().forEach((track) => track.stop());
        this.stream = undefined;
        this.recorder = undefined;
        this.chunks = [];
      }
    }

    function audioFileExtension(name) {
      const dot = name.lastIndexOf('.');
      return dot >= 0 ? name.slice(dot + 1).toLowerCase() : '';
    }

    function isSupportedAudioFile(file) {
      return (typeof file.type === 'string' && file.type.startsWith('audio/'))
        || AUDIO_FILE_EXTENSIONS.has(audioFileExtension(file.name));
    }

    function throwIfAborted(signal) {
      if (signal?.aborted) throw new DOMException('The operation was aborted.', 'AbortError');
    }

    /**
     * Read only the media duration before decoding. This rejects long files
     * before a large AudioBuffer is allocated.
     */
    function probeAudioDuration(file, signal) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const audio = new Audio();
        let settled = false;

        function cleanup() {
          if (settled) return;
          settled = true;
          audio.removeEventListener('loadedmetadata', onLoaded);
          audio.removeEventListener('error', onError);
          signal?.removeEventListener('abort', onAbort);
          audio.removeAttribute('src');
          audio.load();
          URL.revokeObjectURL(url);
        }

        function onLoaded() {
          const duration = audio.duration;
          cleanup();
          resolve(Number.isFinite(duration) ? duration : null);
        }

        function onError() {
          cleanup();
          reject(new Error('Could not read audio metadata.'));
        }

        function onAbort() {
          cleanup();
          reject(new DOMException('The operation was aborted.', 'AbortError'));
        }

        if (signal?.aborted) {
          onAbort();
          return;
        }
        audio.preload = 'metadata';
        audio.addEventListener('loadedmetadata', onLoaded, { once: true });
        audio.addEventListener('error', onError, { once: true });
        signal?.addEventListener('abort', onAbort, { once: true });
        audio.src = url;
      });
    }

    function channelDataToMono(buffer) {
      if (buffer.numberOfChannels === 1) return buffer.getChannelData(0);
      const mono = new Float32Array(buffer.length);
      for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
        const data = buffer.getChannelData(channel);
        for (let index = 0; index < buffer.length; index += 1) {
          mono[index] += data[index] / buffer.numberOfChannels;
        }
      }
      return mono;
    }

    /** Decode an uploaded audio file to 16 kHz mono float samples. */
    async function decodeAudioFile(file, signal) {
      const encoded = await file.arrayBuffer();
      throwIfAborted(signal);
      const decoding = new OfflineAudioContext(1, 1, 16000);
      const decoded = await decoding.decodeAudioData(encoded);
      throwIfAborted(signal);

      if (decoded.sampleRate === 16000) {
        return channelDataToMono(decoded);
      }

      const frames = Math.max(1, Math.ceil(decoded.duration * 16000));
      const offline = new OfflineAudioContext(1, frames, 16000);
      const source = offline.createBufferSource();
      source.buffer = decoded;
      source.connect(offline.destination);
      source.start();
      const resampled = await offline.startRendering();
      throwIfAborted(signal);
      return resampled.getChannelData(0);
    }

    /**
     * Split decoded audio into <= 2 minute chunks. Each chunk fits the host
     * endpoint's 4 MiB / 120 second limit. Where possible, cut at the quietest
     * 20 ms frame near the end instead of in the middle of a word.
     */
    function splitAudioChunks(samples) {
      const max = MAX_RECORD_SECONDS * 16000;
      const min = 20 * 16000;
      const searchBack = 8 * 16000;
      const frame = 320;
      const chunks = [];
      let start = 0;

      while (start < samples.length) {
        let end = Math.min(samples.length, start + max);
        if (end < samples.length && end - start > min + searchBack) {
          const searchStart = Math.max(start + min, end - searchBack);
          let bestEnd = end;
          let bestEnergy = Number.POSITIVE_INFINITY;
          for (let position = Math.ceil(searchStart / frame) * frame; position + frame <= end; position += frame) {
            let energy = 0;
            for (let index = position; index < position + frame; index += 1) {
              const sample = samples[index];
              energy += sample * sample;
            }
            if (energy < bestEnergy) {
              bestEnergy = energy;
              bestEnd = position + frame;
            }
          }
          end = bestEnd;
        }
        chunks.push(samples.subarray(start, end));
        start = end;
      }
      return chunks;
    }

    function formatDuration(seconds) {
      const whole = Math.max(0, Math.floor(seconds));
      const minutes = Math.floor(whole / 60);
      return `${minutes}:${String(whole % 60).padStart(2, '0')}`;
    }

    function megabytes(bytes) {
      return (bytes / (1024 * 1024)).toFixed(1);
    }

    function sleep(milliseconds) {
      return new Promise((resolve) => setTimeout(resolve, milliseconds));
    }

    async function request(path, options = {}) {
      const { method = 'GET', body, headers, signal } = options;
      let response;
      try {
        response = await fetch(`${API_ROOT}${path}`, {
          method,
          body,
          headers,
          credentials: 'same-origin',
          cache: 'no-store',
          signal,
        });
      } catch (failure) {
        if (signal?.aborted) throw failure;
        throw new ApiError(0, 'network', failure instanceof Error ? failure.message : String(failure));
      }

      const text = await response.text();
      let data = null;
      if (text !== '') {
        try {
          data = JSON.parse(text);
        } catch {
          data = null;
        }
      }
      if (!response.ok) {
        throw new ApiError(
          response.status,
          typeof data?.code === 'string' ? data.code : null,
          typeof data?.error === 'string' ? data.error : `HTTP ${response.status}`,
        );
      }
      return data;
    }

    const api = {
      status: () => request('/status'),
      prepare: () => request('/prepare', { method: 'POST' }),
      transcribe: (audio, signal) =>
        request('/transcribe', {
          method: 'POST',
          body: audio,
          headers: { 'Content-Type': 'audio/wav' },
          signal,
        }),
      refine: (text, sessionId, signal) =>
        request('/refine', {
          method: 'POST',
          body: JSON.stringify({ text, sessionId }),
          headers: { 'Content-Type': 'application/json' },
          signal,
        }),
    };

    function apiFailureText(failure, t) {
      if (failure instanceof ApiError) {
        if (failure.status === 0 || failure.code === 'network') return t('offline');
        if (failure.status === 401 || failure.status === 403) return t('auth');
        if (failure.status === 404) return t('serviceMissing');
        if (failure.code === 'provider-missing') return t('missingProvider');
        if (failure.code === 'not-ready') return t('notReady');
        if (failure.status === 413) return t('tooLarge');
        if (failure.status === 415) return t('badAudio');
        return failure.message || `HTTP ${failure.status}`;
      }
      return failure instanceof Error ? failure.message : String(failure);
    }

    function recordingFailureText(failure, t) {
      if (failure instanceof RecordingError) {
        switch (failure.kind) {
          case 'permission':
            return t('noPermission');
          case 'deviceMissing':
            return t('noDevice');
          case 'deviceBusy':
            return t('deviceBusy');
          case 'unavailable':
            return t('unavailable');
          case 'interrupted':
            return t('interrupted');
          case 'empty':
            return t('emptyCapture');
          case 'cancelled':
            return t('cancelled');
          default:
            return t('interrupted');
        }
      }
      return t('voiceFailed', {
        message: failure instanceof Error ? failure.message : String(failure),
      });
    }

    function iconMic() {
      return h(
        'svg',
        {
          className: 'evi-icon',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('rect', { x: 9, y: 3, width: 6, height: 11, rx: 3 }),
        h('path', { d: 'M5 11.5a7 7 0 0 0 14 0' }),
        h('path', { d: 'M12 18.5v3' }),
        h('path', { d: 'M8.5 21.5h7' }),
      );
    }

    function iconUpload() {
      return h(
        'svg',
        {
          className: 'evi-icon',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('path', { d: 'M5 15.5v3.7h14v-3.7' }),
        h('path', { d: 'M12 15.2V4.3' }),
        h('path', { d: 'M8.1 8.2L12 4.3l3.9 3.9' }),
        h('path', { d: 'M8.2 19.2h7.6' }),
      );
    }

    function iconStop() {
      return h(
        'svg',
        {
          className: 'evi-icon',
          viewBox: '0 0 24 24',
          fill: 'currentColor',
          'aria-hidden': true,
        },
        h('rect', { x: 7, y: 7, width: 10, height: 10, rx: 2.5 }),
      );
    }

    function iconClose() {
      return h(
        'svg',
        {
          className: 'evi-icon',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 2,
          strokeLinecap: 'round',
          'aria-hidden': true,
        },
        h('path', { d: 'M7 7l10 10' }),
        h('path', { d: 'M17 7L7 17' }),
      );
    }

    function EnglishVoiceInput({ sessionId, inputActions, locked, onActiveChange, t }) {
      const [phase, setPhase] = React.useState('idle');
      const [message, setMessage] = React.useState('');
      const [pending, setPending] = React.useState('');
      const [setupFailed, setSetupFailed] = React.useState(false);
      const [preparation, setPreparation] = React.useState(null);
      const [elapsed, setElapsed] = React.useState(0);
      const [fileProgress, setFileProgress] = React.useState(null);
      const [lastAction, setLastAction] = React.useState('mic');

      const activeRef = React.useRef(null);
      const generationRef = React.useRef(0);
      const phaseRef = React.useRef('idle');
      const cancelRef = React.useRef(() => {});
      const pendingStartRef = React.useRef(null);
      const fileInputRef = React.useRef(null);
      phaseRef.current = phase;

      const expanded = phase !== 'idle';

      React.useLayoutEffect(() => {
        onActiveChange(expanded);
        return () => onActiveChange(false);
      }, [expanded, onActiveChange]);

      function stopTimers(active) {
        if (!active) return;
        if (active.elapsedTimer !== null && active.elapsedTimer !== undefined) {
          window.clearInterval(active.elapsedTimer);
        }
        if (active.durationTimer !== null && active.durationTimer !== undefined) {
          window.clearTimeout(active.durationTimer);
        }
        active.elapsedTimer = null;
        active.durationTimer = null;
      }

      function clearActive() {
        const active = activeRef.current;
        activeRef.current = null;
        if (!active) return;
        stopTimers(active);
        try {
          active.abort?.abort();
        } catch {
          // Already aborted.
        }
        try {
          active.capture?.dispose?.().catch(() => {});
        } catch {
          // Disposal is best-effort during teardown.
        }
      }

      function resetState() {
        pendingStartRef.current = null;
        setPhase('idle');
        setMessage('');
        setPending('');
        setSetupFailed(false);
        setPreparation(null);
        setElapsed(0);
        setFileProgress(null);
      }

      function cancel() {
        generationRef.current += 1;
        pendingStartRef.current = null;
        clearActive();
        resetState();
      }
      cancelRef.current = cancel;

      React.useEffect(() => {
        generationRef.current += 1;
        pendingStartRef.current = null;
        clearActive();
        setPhase('idle');
        setMessage('');
        setPending('');
        setSetupFailed(false);
        setPreparation(null);
        setElapsed(0);
        setFileProgress(null);

        const onBlur = () => {
          if (activeRef.current?.phase === 'recording') cancelRef.current();
        };
        const onVisibility = () => {
          const active = activeRef.current;
          if (document.hidden && active && (active.phase === 'recording' || active.phase === 'requesting')) {
            cancelRef.current();
          }
        };
        const onKeyDown = (event) => {
          if (event.key === 'Escape' && phaseRef.current !== 'idle') {
            event.preventDefault();
            cancelRef.current();
          }
        };

        window.addEventListener('blur', onBlur);
        document.addEventListener('visibilitychange', onVisibility);
        document.addEventListener('keydown', onKeyDown);
        return () => {
          window.removeEventListener('blur', onBlur);
          document.removeEventListener('visibilitychange', onVisibility);
          document.removeEventListener('keydown', onKeyDown);
          generationRef.current += 1;
          pendingStartRef.current = null;
          clearActive();
        };
      }, [sessionId]);

      function failCurrent(active, text) {
        if (activeRef.current === active) activeRef.current = null;
        stopTimers(active);
        pendingStartRef.current = null;
        setPending('');
        setMessage(text);
        setPreparation(null);
        setFileProgress(null);
        setPhase('feedback');
      }

      function completeTranscript(active, text) {
        const run = active.run;
        if (generationRef.current !== run || activeRef.current !== active) return;
        stopTimers(active);
        activeRef.current = null;
        pendingStartRef.current = null;
        setFileProgress(null);
        setPreparation(null);
        setSetupFailed(false);
        if (inputActions.insertText(text, active.span)) {
          setPending('');
          setMessage('');
          setElapsed(0);
          setPhase('idle');
        } else {
          setPending(text);
          setMessage(t('conflict'));
          setPhase('feedback');
        }
      }

      /**
       * Let the Session's current model correct ASR errors using the whole
       * transcript as context. Any failure falls back to the raw transcript so
       * proofreading can never block the dictation itself.
       */
      async function polishTranscript(active, rawText) {
        if (generationRef.current !== active.run || activeRef.current !== active) return rawText;
        active.phase = 'refining';
        setFileProgress(null);
        setPreparation(null);
        setPending('');
        setPhase('refining');
        try {
          const result = await api.refine(rawText, sessionId, active.abort.signal);
          if (active.abort.signal.aborted) return rawText;
          const text = typeof result?.text === 'string' ? result.text.trim() : '';
          if (text === '') return rawText;
          if (result?.polished === false) {
            console.warn('[english-voice] context polish unavailable; raw transcript kept.', result.warning);
          }
          return text;
        } catch (failure) {
          if (active.abort.signal.aborted) return rawText;
          console.warn('[english-voice] context polish failed; raw transcript kept.', failure);
          return rawText;
        }
      }

      function showSetup(status) {
        setPreparation(null);
        setPending('');
        if (status.phase === 'failed') {
          setSetupFailed(true);
          setMessage(
            t('prepareFailed', {
              message: typeof status.message === 'string' && status.message !== ''
                ? status.message
                : t('unknown'),
            }),
          );
        } else if (status.phase === 'cancelled') {
          setSetupFailed(true);
          setMessage(t('prepareCancelled'));
        } else {
          setSetupFailed(false);
          setMessage(t('setup'));
        }
        setPhase('setup');
      }

      function preparationText(status) {
        if (!status) return t('preparing');
        if (status.phase === 'checking') return t('checking');
        if (status.phase === 'loading') return t('loading');
        if (status.phase === 'waking') return t('waking');
        if (status.phase === 'downloading') {
          const completed = typeof status.completedBytes === 'number' ? status.completedBytes : 0;
          if (typeof status.totalBytes === 'number' && status.totalBytes > 0) {
            return t('downloading', {
              completed: megabytes(completed),
              total: megabytes(status.totalBytes),
            });
          }
          return t('downloadingUnknown', { completed: megabytes(completed) });
        }
        return t('preparing');
      }

      async function startCapture() {
        const run = generationRef.current;
        const active = {
          run,
          phase: 'requesting',
          abort: new AbortController(),
          capture: new Recording(),
          span: inputActions.captureInsertion(),
          startedAt: 0,
          elapsedTimer: null,
          durationTimer: null,
        };
        activeRef.current = active;
        setPreparation(null);
        setPending('');
        setMessage('');
        setElapsed(0);
        setFileProgress(null);
        setPhase('requesting');

        try {
          await active.capture.start((failure) => {
            if (generationRef.current !== run || activeRef.current !== active) return;
            failCurrent(active, recordingFailureText(failure, t));
          });
          if (generationRef.current !== run || activeRef.current !== active) {
            active.capture.dispose().catch(() => {});
            return;
          }

          active.phase = 'recording';
          active.startedAt = performance.now();
          setPhase('recording');
          setElapsed(0);
          active.elapsedTimer = window.setInterval(() => {
            if (activeRef.current !== active || active.phase !== 'recording') return;
            setElapsed((performance.now() - active.startedAt) / 1000);
          }, 250);
          active.durationTimer = window.setTimeout(() => {
            if (activeRef.current === active && active.phase === 'recording') finish(active);
          }, MAX_RECORD_MS);
        } catch (failure) {
          if (generationRef.current !== run || activeRef.current !== active) return;
          failCurrent(active, recordingFailureText(failure, t));
          active.capture.dispose().catch(() => {});
        }
      }

      async function finish(active) {
        if (!active || active.phase !== 'recording') return;
        const run = active.run;
        active.phase = 'transcribing';
        stopTimers(active);
        if (generationRef.current !== run || activeRef.current !== active) return;
        setElapsed(0);
        setPhase('transcribing');

        try {
          const audio = await active.capture.stop(MAX_RECORD_SECONDS);
          if (generationRef.current !== run || activeRef.current !== active) return;
          if (audio.byteLength > MAX_AUDIO_BYTES) {
            failCurrent(active, t('tooLarge'));
            return;
          }

          const result = await api.transcribe(audio, active.abort.signal);
          if (generationRef.current !== run || activeRef.current !== active) return;
          const text = typeof result?.text === 'string' ? result.text.trim() : '';
          if (text === '') {
            failCurrent(active, t('empty'));
            return;
          }

          const polished = await polishTranscript(active, text);
          if (generationRef.current !== run || activeRef.current !== active) return;
          completeTranscript(active, polished);
        } catch (failure) {
          if (generationRef.current !== run || activeRef.current !== active) return;
          if (active.abort.signal.aborted) return;
          const text = failure instanceof RecordingError
            ? recordingFailureText(failure, t)
            : t('failed', { message: apiFailureText(failure, t) });
          failCurrent(active, text);
        } finally {
          if (generationRef.current === run && activeRef.current === active) {
            activeRef.current = null;
          }
        }
      }

      async function pollUntilUsable(run, unpreparedGrace) {
        const graceUntil = unpreparedGrace ? performance.now() + 2000 : 0;
        while (generationRef.current === run) {
          const status = await api.status();
          if (generationRef.current !== run) return;

          if (status?.usable) {
            const start = pendingStartRef.current;
            pendingStartRef.current = null;
            if (start) await start();
            else setPhase('idle');
            return;
          }
          if (!status?.ok) {
            pendingStartRef.current = null;
            setPending('');
            setPreparation(null);
            setFileProgress(null);
            setMessage(
              t('voiceFailed', {
                message:
                  typeof status?.message === 'string' && status.message !== ''
                    ? status.message
                    : t('missingProvider'),
              }),
            );
            setPhase('feedback');
            return;
          }
          if (status.phase === 'unprepared') {
            if (performance.now() < graceUntil) {
              setPreparation(status);
              setPhase('preparing');
              await sleep(400);
              continue;
            }
            showSetup(status);
            return;
          }
          if (status.phase === 'failed' || status.phase === 'cancelled') {
            showSetup(status);
            return;
          }

          setPreparation(status);
          setPhase('preparing');
          await sleep(400);
        }
      }

      async function beginWith(action, kind) {
        if (locked || activeRef.current) return;
        const run = generationRef.current + 1;
        generationRef.current = run;
        pendingStartRef.current = action;
        setLastAction(kind);
        setSetupFailed(false);
        setPreparation({ phase: 'checking' });
        setPending('');
        setMessage('');
        setElapsed(0);
        setFileProgress(null);
        setPhase('preparing');
        try {
          await pollUntilUsable(run, false);
        } catch (failure) {
          if (generationRef.current !== run) return;
          pendingStartRef.current = null;
          setPreparation(null);
          setPending('');
          setFileProgress(null);
          setMessage(t('voiceFailed', { message: apiFailureText(failure, t) }));
          setPhase('feedback');
        }
      }

      function begin() {
        return beginWith(startCapture, 'mic');
      }

      function beginFile(file) {
        return beginWith(() => startFile(file), 'file');
      }

      async function prepare() {
        if (activeRef.current) return;
        const run = generationRef.current + 1;
        generationRef.current = run;
        setSetupFailed(false);
        setPreparation({ phase: 'checking' });
        setPending('');
        setMessage('');
        setElapsed(0);
        setFileProgress(null);
        setPhase('preparing');
        try {
          await api.prepare();
          if (generationRef.current !== run) return;
          await pollUntilUsable(run, true);
        } catch (failure) {
          if (generationRef.current !== run) return;
          setPreparation(null);
          setFileProgress(null);
          setSetupFailed(true);
          setMessage(t('prepareFailed', { message: apiFailureText(failure, t) }));
          setPhase('setup');
        }
      }

      function showFileError(text) {
        generationRef.current += 1;
        pendingStartRef.current = null;
        clearActive();
        setLastAction('file');
        setSetupFailed(false);
        setPreparation(null);
        setPending('');
        setMessage(text);
        setElapsed(0);
        setFileProgress(null);
        setPhase('feedback');
      }

      function pickFile() {
        if (locked || activeRef.current) return;
        const input = fileInputRef.current;
        if (!input) return;
        input.value = '';
        input.click();
      }

      function handleFileSelection(event) {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file || locked || activeRef.current) return;
        if (!isSupportedAudioFile(file)) {
          showFileError(t('fileUnsupported'));
          return;
        }
        if (file.size === 0) {
          showFileError(t('fileEmpty'));
          return;
        }
        if (file.size > MAX_FILE_BYTES) {
          showFileError(t('fileTooLarge'));
          return;
        }
        void beginFile(file);
      }

      async function startFile(file) {
        const run = generationRef.current;
        const active = {
          run,
          phase: 'transcribingFile',
          abort: new AbortController(),
          capture: null,
          span: inputActions.captureInsertion(),
          startedAt: performance.now(),
          elapsedTimer: null,
          durationTimer: null,
        };
        activeRef.current = active;
        setPreparation(null);
        setPending('');
        setMessage('');
        setElapsed(0);
        setFileProgress(null);
        setPhase('transcribingFile');
        active.elapsedTimer = window.setInterval(() => {
          if (
            activeRef.current !== active
            || (active.phase !== 'transcribingFile' && active.phase !== 'refining')
          ) return;
          setElapsed((performance.now() - active.startedAt) / 1000);
        }, 250);

        let duration = null;
        try {
          duration = await probeAudioDuration(file, active.abort.signal);
        } catch (failure) {
          if (generationRef.current !== run || activeRef.current !== active) return;
          if (active.abort.signal.aborted) return;
          // A metadata failure is not itself fatal: the decode step below gets
          // the final say and reports unsupported audio with one clear message.
        }
        if (generationRef.current !== run || activeRef.current !== active) return;
        if (active.abort.signal.aborted) return;
        if (duration !== null && duration > MAX_FILE_SECONDS) {
          failCurrent(active, t('fileTooLong'));
          return;
        }

        let samples;
        try {
          samples = await decodeAudioFile(file, active.abort.signal);
        } catch (failure) {
          if (generationRef.current !== run || activeRef.current !== active) return;
          if (active.abort.signal.aborted) return;
          failCurrent(active, t('fileDecode'));
          return;
        }
        if (generationRef.current !== run || activeRef.current !== active) return;
        if (active.abort.signal.aborted) return;

        if (!samples || samples.length === 0) {
          failCurrent(active, t('fileEmpty'));
          return;
        }
        const seconds = samples.length / 16000;
        if (seconds > MAX_FILE_SECONDS + 0.25) {
          failCurrent(active, t('fileTooLong'));
          return;
        }
        if (seconds < 0.05) {
          failCurrent(active, t('fileEmpty'));
          return;
        }

        const chunks = splitAudioChunks(samples);
        const parts = [];
        try {
          for (let index = 0; index < chunks.length; index += 1) {
            if (generationRef.current !== run || activeRef.current !== active) return;
            active.abort.signal.throwIfAborted();
            if (chunks.length > 1) {
              setFileProgress({ current: index + 1, total: chunks.length });
            }
            const wav = encodeWave(chunks[index]);
            const result = await api.transcribe(wav, active.abort.signal);
            if (generationRef.current !== run || activeRef.current !== active) return;
            const text = typeof result?.text === 'string' ? result.text.trim() : '';
            if (text !== '') parts.push(text);
          }
        } catch (failure) {
          if (generationRef.current !== run || activeRef.current !== active) return;
          if (active.abort.signal.aborted) return;
          failCurrent(active, t('failed', { message: apiFailureText(failure, t) }));
          return;
        }

        if (generationRef.current !== run || activeRef.current !== active) return;
        const transcript = parts.join(' ').replace(/\s+/g, ' ').trim();
        if (transcript === '') {
          failCurrent(active, t('empty'));
          return;
        }
        const polished = await polishTranscript(active, transcript);
        if (generationRef.current !== run || activeRef.current !== active) return;
        completeTranscript(active, polished);
      }

      function insertPending() {
        if (pending === '') return;
        if (inputActions.insertText(pending, inputActions.captureInsertion())) {
          setPending('');
          setMessage('');
          setElapsed(0);
          setPreparation(null);
          setSetupFailed(false);
          setPhase('idle');
        }
      }

      const style = h('style', { 'data-plugin-style': NS }, CSS);
      const fileInput = h('input', {
        type: 'file',
        accept: AUDIO_ACCEPT,
        ref: fileInputRef,
        tabIndex: -1,
        'aria-hidden': true,
        'data-evi-file-input': 'true',
        style: { display: 'none' },
        onChange: handleFileSelection,
      });

      if (!expanded) {
        return h(
          React.Fragment,
          null,
          style,
          fileInput,
          h(
            'span',
            {
              className: 'evi-root',
              'data-evi-root': 'true',
              'data-evi-phase': phase,
              'data-evi-expanded': 'false',
            },
            h(
              'button',
              {
                type: 'button',
                className: 'evi-trigger',
                'data-evi-upload': 'true',
                'aria-label': t('uploadFile'),
                title: t('uploadFile'),
                disabled: locked,
                onMouseDown: (event) => event.preventDefault(),
                onClick: pickFile,
              },
              iconUpload(),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'evi-trigger',
                'data-evi-trigger': 'true',
                'aria-label': t('start'),
                title: t('dictate'),
                disabled: locked,
                onMouseDown: (event) => event.preventDefault(),
                onClick: begin,
              },
              iconMic(),
            ),
          ),
        );
      }

      let leading = null;
      let displayText = message;
      let busy = false;
      if (phase === 'recording') {
        leading = h('span', { className: 'evi-dot', 'aria-hidden': true });
        displayText = `${t('recording')} ${formatDuration(elapsed)}`;
      } else if (phase === 'requesting') {
        busy = true;
        displayText = t('requesting');
      } else if (phase === 'transcribing') {
        busy = true;
        displayText = t('transcribing');
      } else if (phase === 'transcribingFile') {
        busy = true;
        const progress = fileProgress && fileProgress.total > 1
          ? t('transcribingFileProgress', {
              current: fileProgress.current,
              total: fileProgress.total,
            })
          : t('transcribingFile');
        displayText = `${progress} · ${formatDuration(elapsed)}`;
      } else if (phase === 'refining') {
        busy = true;
        displayText = lastAction === 'file'
          ? `${t('refining')} · ${formatDuration(elapsed)}`
          : t('refining');
      } else if (phase === 'preparing') {
        busy = true;
        displayText = preparationText(preparation);
      } else if (phase === 'setup') {
        displayText = message || t('setup');
      } else if (phase === 'feedback') {
        displayText = message || t('unknown');
      }
      if (busy) {
        leading = h('span', { className: 'evi-spinner', 'aria-hidden': true });
      } else if (phase !== 'recording' && displayText === '') {
        displayText = t('unknown');
      }

      let trailing = null;
      if (phase === 'recording') {
        trailing = h(
          'button',
          {
            type: 'button',
            className: 'evi-round',
            'data-evi-action': 'stop',
            'aria-label': t('stop'),
            title: t('stop'),
            onMouseDown: (event) => event.preventDefault(),
            onClick: () => {
              const active = activeRef.current;
              if (active?.phase === 'recording') finish(active);
            },
          },
          iconStop(),
        );
      } else if (phase === 'setup') {
        trailing = h(
          'button',
          {
            type: 'button',
            className: 'evi-text-button evi-primary',
            'data-evi-action': setupFailed ? 'retry' : 'download',
            disabled: locked,
            onClick: prepare,
          },
          setupFailed ? t('retry') : t('download'),
        );
      } else if (phase === 'feedback') {
        if (pending !== '') {
          trailing = h(
            'button',
            {
              type: 'button',
              className: 'evi-text-button evi-primary',
              'data-evi-action': 'insert',
              disabled: locked,
              onClick: insertPending,
            },
            t('insert'),
          );
        } else if (lastAction === 'file') {
          trailing = h(
            'button',
            {
              type: 'button',
              className: 'evi-round',
              'data-evi-action': 'retry-file',
              'aria-label': t('chooseAnotherFile'),
              title: t('chooseAnotherFile'),
              disabled: locked,
              onMouseDown: (event) => event.preventDefault(),
              onClick: pickFile,
            },
            iconUpload(),
          );
        } else {
          trailing = h(
            'button',
            {
              type: 'button',
              className: 'evi-round',
              'data-evi-action': 'retry-record',
              'aria-label': t('retryRecording'),
              title: t('retryRecording'),
              disabled: locked,
              onMouseDown: (event) => event.preventDefault(),
              onClick: begin,
            },
            iconMic(),
          );
        }
      }

      const rowClass = `evi-root evi-root-expanded evi-row${(phase === 'feedback' || (phase === 'setup' && setupFailed)) ? ' evi-row-error' : ''}`;

      return h(
        React.Fragment,
        null,
        style,
        fileInput,
        h(
          'div',
          {
            className: rowClass,
            'data-evi-root': 'true',
            'data-evi-phase': phase,
            'data-evi-expanded': 'true',
          },
          h(
            'button',
            {
              type: 'button',
              className: 'evi-round',
              'data-evi-action': pending !== '' ? 'discard' : 'cancel',
              'aria-label': pending !== '' ? t('discard') : t('cancel'),
              title: pending !== '' ? t('discard') : t('cancel'),
              onMouseDown: (event) => event.preventDefault(),
              onClick: cancel,
            },
            iconClose(),
          ),
          h(
            'span',
            {
              className: 'evi-message',
              role: 'status',
              title: displayText,
            },
            leading,
            h('span', { className: 'evi-text' }, displayText),
          ),
          trailing,
        ),
      );
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }));
      ctx.slots.inject('conversation.input.activity', () =>
        ctx.slots.register(
          {
            name: 'conversation.input.activity',
            locale: NS,
          },
          EnglishVoiceInput,
        ),
      );
    }

    return { inject: ['slots', 'locale'], apply };
  },
});
