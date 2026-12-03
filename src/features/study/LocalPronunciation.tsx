import { useEffect, useRef, useState } from 'react';

export function LocalPronunciation({ headword }: { headword: string }) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const utterance = useRef<SpeechSynthesisUtterance>(null);

  useEffect(() => {
    const speech = window.speechSynthesis;
    if (!speech) return;
    function loadVoice() {
      setVoice(
        speech.getVoices().find((voice) => voice.localService && /^en(-|$)/i.test(voice.lang)),
      );
    }
    speech.addEventListener('voiceschanged', loadVoice);
    loadVoice();
    return () => {
      speech.removeEventListener('voiceschanged', loadVoice);
      if (utterance.current) {
        speech.cancel();
        utterance.current = null;
      }
    };
  }, [headword]);

  if (!voice) return null;
  return (
    <button
      className="editorial-pill pronunciation"
      type="button"
      aria-label={`播放 ${headword} 发音`}
      onClick={() => {
        const speech = window.speechSynthesis;
        if (utterance.current) speech.cancel();
        const next = new SpeechSynthesisUtterance(headword);
        next.voice = voice;
        next.lang = voice.lang;
        next.onend = next.onerror = () => {
          if (utterance.current === next) utterance.current = null;
        };
        utterance.current = next;
        speech.speak(next);
      }}
    >
      播放发音
    </button>
  );
}
