/** Schedule a quiet downstroke, from the lowest sounding string upwards. */
export function strum(context: AudioContext, notes: readonly number[]) {
  const start = context.currentTime;
  notes.forEach((note, index) => {
    const time = start + index * 0.032;
    const voice = context.createOscillator();
    const envelope = context.createGain();
    voice.type = "triangle";
    voice.frequency.value = 440 * 2 ** ((note - 69) / 12);
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(
      0.15 / Math.sqrt(notes.length),
      time + 0.008,
    );
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + 1.6);
    voice.connect(envelope).connect(context.destination);
    voice.onended = () => {
      voice.disconnect();
      envelope.disconnect();
    };
    voice.start(time);
    voice.stop(time + 1.62);
  });
}
