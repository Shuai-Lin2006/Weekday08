import { useEffect, useRef, useState } from 'react';
import { VolumeIcon } from '../../components/Icons';

export function LocalPronunciation({ headword }: { headword: string }) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const utterance = useRef<SpeechSynthesisUtterance>(null);
  const [playingWord, setPlayingWord] = useState<string>();
  const playing = playingWord === headword;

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
      aria-pressed={playing}
      aria-label={`播放 ${headword} 发音`}
      title={playing ? '停止发音' : '播放发音'}
      onClick={() => {
        const speech = window.speechSynthesis;
        if (utterance.current) {
          utterance.current = null;
          speech.cancel();
          setPlayingWord(undefined);
          return;
        }
        const next = new SpeechSynthesisUtterance(headword);
        next.voice = voice;
        next.lang = voice.lang;
        next.onend = next.onerror = () => {
          if (utterance.current === next) {
            utterance.current = null;
            setPlayingWord(undefined);
          }
        };
        utterance.current = next;
        setPlayingWord(headword);
        speech.speak(next);
      }}
    >
      <VolumeIcon size={17} />
      {playing ? '停止发音' : '发音'}
    </button>
  );
}
