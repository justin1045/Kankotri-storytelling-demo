import { useCallback, useEffect, useRef, useState } from 'react';
import { assetUrl } from '../data/weddingData';

export type SoundSceneKey = 'kankotri' | 'morning' | 'jaan' | 'mandap';

const SCENE_TRACKS: Record<SoundSceneKey, string> = {
  kankotri: assetUrl('/assets/audio/amb_kankotri.mp3'),
  morning: assetUrl('/assets/audio/amb_morning.mp3'),
  jaan: assetUrl('/assets/audio/amb_jaan.mp3'),
  mandap: assetUrl('/assets/audio/amb_mandap.mp3'),
};

/**
 * Muted-by-default guest-controlled ambient soundscape.
 * Only initializes/plays audio after an explicit user toggle tap.
 */
export function useAmbientAudio(activeScene: SoundSceneKey) {
  const [enabled, setEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentSceneRef = useRef<SoundSceneKey>(activeScene);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  const playScene = useCallback(
    async (scene: SoundSceneKey) => {
      if (!audioRef.current) {
        const audio = new Audio(SCENE_TRACKS[scene]);
        audio.loop = true;
        audio.volume = 0.28;
        audioRef.current = audio;
      } else if (currentSceneRef.current !== scene) {
        audioRef.current.pause();
        audioRef.current.src = SCENE_TRACKS[scene];
        audioRef.current.currentTime = 0;
        audioRef.current.volume = 0.28;
      }
      currentSceneRef.current = scene;
      try {
        await audioRef.current.play();
      } catch {
        // Autoplay or decoding blocked cleanly without disrupting UI
      }
    },
    []
  );

  const toggleSound = useCallback(async () => {
    if (enabled) {
      setEnabled(false);
      stopAudio();
    } else {
      setEnabled(true);
      await playScene(activeScene);
    }
  }, [activeScene, enabled, playScene, stopAudio]);

  useEffect(() => {
    if (enabled) {
      void playScene(activeScene);
    }
  }, [activeScene, enabled, playScene]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        stopAudio();
      } else if (enabled) {
        void playScene(currentSceneRef.current);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, [enabled, playScene, stopAudio]);

  return { soundEnabled: enabled, toggleSound };
}
