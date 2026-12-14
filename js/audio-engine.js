(function () {
  "use strict";

  function createAudioEngine(onUnavailable, onBlocked) {
    let audioContext = null;
    let ambientNodes = null;

    function start() {
      if (!audioContext) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
          onUnavailable();
          return false;
        }
        audioContext = new AudioContextClass();
      }
      if (audioContext.state === "suspended") {
        audioContext.resume().catch(onBlocked);
      }
      return true;
    }

    function playKeySound(key) {
      if (!start()) return;
      const now = audioContext.currentTime;
      const duration = key === "Enter" ? 0.055 : 0.024;
      const buffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length);
      }
      const noise = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const clickGain = audioContext.createGain();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      noise.buffer = buffer;
      filter.type = "highpass";
      filter.frequency.value = 1250;
      clickGain.gain.setValueAtTime(key === "Enter" ? 0.022 : 0.014, now);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      noise.connect(filter);
      filter.connect(clickGain);
      clickGain.connect(audioContext.destination);
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(key === "Enter" ? 460 : 720 + Math.random() * 180, now);
      oscillator.frequency.exponentialRampToValueAtTime(key === "Enter" ? 180 : 330, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(key === "Enter" ? 0.018 : 0.012, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      noise.start(now);
      noise.stop(now + duration);
      oscillator.start(now);
      oscillator.stop(now + duration);
    }

    function playTone(frequency, startTime, duration) {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.025, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    }

    function playEchoSequence(sequence) {
      if (!start()) return;
      const frequencies = [330, 392, 440, 523];
      const firstNote = audioContext.currentTime + 0.12;
      sequence.forEach(function (note, index) {
        playTone(frequencies[note - 1], firstNote + index * 0.34, 0.19);
      });
    }

    function startAmbient() {
      if (ambientNodes || !start()) return;
      const oscillator = audioContext.createOscillator();
      const overtone = audioContext.createOscillator();
      const toneGain = audioContext.createGain();
      const overtoneGain = audioContext.createGain();
      const filter = audioContext.createBiquadFilter();
      const noiseGain = audioContext.createGain();
      const buffer = audioContext.createBuffer(1, audioContext.sampleRate, audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.16;
      const noise = audioContext.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      filter.type = "lowpass";
      filter.frequency.value = 420;
      oscillator.type = "sine";
      oscillator.frequency.value = 58;
      overtone.type = "sine";
      overtone.frequency.value = 116;
      toneGain.gain.value = 0.008;
      overtoneGain.gain.value = 0.0035;
      noiseGain.gain.value = 0.004;
      oscillator.connect(toneGain);
      toneGain.connect(audioContext.destination);
      overtone.connect(overtoneGain);
      overtoneGain.connect(audioContext.destination);
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(audioContext.destination);
      oscillator.start();
      overtone.start();
      noise.start();
      ambientNodes = { oscillator: oscillator, overtone: overtone, toneGain: toneGain, overtoneGain: overtoneGain, noise: noise, noiseGain: noiseGain };
    }

    function stopAmbient() {
      if (!ambientNodes) return;
      ambientNodes.toneGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.04);
      ambientNodes.overtoneGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.04);
      ambientNodes.noiseGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.04);
      const nodes = ambientNodes;
      ambientNodes = null;
      window.setTimeout(function () {
        nodes.oscillator.stop();
        nodes.overtone.stop();
        nodes.noise.stop();
      }, 220);
    }

    return {
      playEchoSequence: playEchoSequence,
      playKeySound: playKeySound,
      start: start,
      startAmbient: startAmbient,
      stopAmbient: stopAmbient
    };
  }

  window.VesperAudio = { create: createAudioEngine };
}());
