import { AlertCircle, Mic, MicOff, Send } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Language } from '../types/shop';
import { t } from '../i18n/translations';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

interface VoiceCommandBarProps {
  lang: Language;
  onRunCommand: (commandText: string) => void;
}

export function VoiceCommandBar({ lang, onRunCommand }: VoiceCommandBarProps) {
  const [textInput, setTextInput] = useState('');
  const [voiceLang, setVoiceLang] = useState<'en-IN' | 'te-IN'>(lang === 'te' ? 'te-IN' : 'en-IN');
  const [isListening, setIsListening] = useState(false);
  const [lastHeard, setLastHeard] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    setVoiceLang(lang === 'te' ? 'te-IN' : 'en-IN');
  }, [lang]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, []);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : undefined;

  const isSpeechSupported = Boolean(SpeechRecognitionCtor);

  const handleToggleMic = () => {
    setVoiceError(null);

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    if (!SpeechRecognitionCtor) {
      setVoiceError(t(lang, 'voiceNotSupported'));
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = voiceLang;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      let finalTranscript = '';

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript = combined.trim();
          }
        }
        const preview = combined.trim();
        if (preview) {
          setLastHeard(preview);
          setTextInput(preview);
        }
        if (finalTranscript) {
          onRunCommand(finalTranscript);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError(t(lang, 'voicePermissionDenied'));
        } else if (event.error === 'no-speech') {
          setVoiceError(t(lang, 'voiceNoSpeech'));
        } else if (event.error !== 'aborted') {
          setVoiceError(t(lang, 'voiceNoSpeech'));
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      setLastHeard(null);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError(t(lang, 'voiceNotSupported'));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = textInput.trim();
    if (!trimmed) return;
    setVoiceError(null);
    setLastHeard(trimmed);
    onRunCommand(trimmed);
    setTextInput('');
  };

  const quickCommands = [
    { label: t(lang, 'cmdTodaySales'), cmd: lang === 'te' ? 'ఈరోజు అమ్మకాలు' : 'Today sales' },
    { label: t(lang, 'cmdYesterdaySales'), cmd: lang === 'te' ? 'నిన్నటి అమ్మకాలు' : 'Yesterday sales' },
    { label: t(lang, 'cmdShowSales'), cmd: lang === 'te' ? 'అమ్మకాలు చూపించు' : 'Show sales' },
    { label: t(lang, 'cmdShowStock'), cmd: lang === 'te' ? 'స్టాక్ చూపించు' : 'Show stock' },
    { label: t(lang, 'cmdShowPayments'), cmd: lang === 'te' ? 'పేమెంట్స్ చూపించు' : 'Show payments' },
  ];

  return (
    <section
      aria-label={t(lang, 'voiceBarTitle')}
      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900">
            {t(lang, 'voiceBarTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{t(lang, 'tagline')}</p>
        </div>

        <div
          role="group"
          aria-label="Speech recognition language"
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
        >
          <button
            type="button"
            onClick={() => setVoiceLang('en-IN')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
              voiceLang === 'en-IN'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t(lang, 'voiceLangEn')}
          </button>
          <button
            type="button"
            onClick={() => setVoiceLang('te-IN')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
              voiceLang === 'te-IN'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t(lang, 'voiceLangTe')}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="flex-1 flex items-center gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={t(lang, 'voicePlaceholder')}
            aria-label={t(lang, 'voiceBarTitle')}
            className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0D6E52] focus:ring-2 focus:ring-[#0D6E52]/15"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 min-h-[46px] min-w-[46px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors active:scale-[0.98]"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t(lang, 'voiceSend')}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleMic}
          className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
            isListening
              ? 'bg-[#B91C1C] hover:bg-[#991B1B] text-white focus-visible:ring-[#B91C1C]'
              : 'bg-[#0D6E52] hover:bg-[#09523D] text-white focus-visible:ring-[#0D6E52]'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="w-4 h-4" aria-hidden="true" />
              <span>{t(lang, 'voiceMicStop')}</span>
            </>
          ) : (
            <>
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>{t(lang, 'voiceMicStart')}</span>
            </>
          )}
        </button>
      </form>

      {!isSpeechSupported && (
        <p className="mt-2.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t(lang, 'voiceNotSupported')}</span>
        </p>
      )}

      {voiceError && (
        <p
          role="alert"
          className="mt-2.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{voiceError}</span>
        </p>
      )}

      {lastHeard && !voiceError && (
        <p className="mt-2.5 text-xs text-slate-600">
          <span className="font-medium text-slate-700">{t(lang, 'voiceHeard')}:</span> “{lastHeard}”
        </p>
      )}

      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-slate-500 mr-1">{t(lang, 'quickCommandsLabel')}</span>
        {quickCommands.map((qc) => (
          <button
            key={qc.cmd}
            type="button"
            onClick={() => {
              setLastHeard(qc.cmd);
              onRunCommand(qc.cmd);
            }}
            className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium whitespace-nowrap transition-colors active:scale-[0.98]"
          >
            {qc.label}
          </button>
        ))}
      </div>
    </section>
  );
}
