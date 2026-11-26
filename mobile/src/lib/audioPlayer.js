import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

let currentPlayer = null;

export async function playAudioFromUrl(audioUrl) {
  if (!audioUrl) return;

  try {
    if (currentPlayer) {
      currentPlayer.release();
      currentPlayer = null;
    }

    await setAudioModeAsync({
      playsInSilentMode: true,
    });

    const player = createAudioPlayer({ uri: audioUrl });
    currentPlayer = player;
    player.play();
  } catch (error) {
    console.warn('[audioPlayer] Failed to play audio:', error.message);
  }
}

export function stopAudio() {
  if (currentPlayer) {
    currentPlayer.pause();
    currentPlayer.release();
    currentPlayer = null;
  }
}
