(function () {
  "use strict";

  function createAudioEngine(onUnavailable, onBlocked) {
    let audioContext = null;
    let ambientNodes = null;
    let whiteNoiseNodes = null;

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

    function playBootSound() {
      if (!start()) return;
      playKeySound("Enter");
      const now = audioContext.currentTime + 0.04;
      playFanStart(now);
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sawtooth";
      oscillator.frequency.setValueAtTime(58, now);
      oscillator.frequency.exponentialRampToValueAtTime(118, now + 0.36);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.018, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.41);
      playTone(520, now + 0.46, 0.12);
      playTone(780, now + 0.65, 0.2);
    }

    function playFanStart(startTime) {
      const duration = 1.8;
      const buffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * 0.22;

      const noise = audioContext.createBufferSource();
      const highPass = audioContext.createBiquadFilter();
      const lowPass = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();
      noise.buffer = buffer;
      highPass.type = "highpass";
      highPass.frequency.value = 100;
      lowPass.type = "lowpass";
      lowPass.frequency.setValueAtTime(360, startTime);
      lowPass.frequency.exponentialRampToValueAtTime(1200, startTime + 0.38);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.012, startTime + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      noise.connect(highPass);
      highPass.connect(lowPass);
      lowPass.connect(gain);
      gain.connect(audioContext.destination);
      noise.start(startTime);
      noise.stop(startTime + duration);
    }

    function startWhiteNoise() {
      if (whiteNoiseNodes) return true;
      if (!start()) return false;
      const buffer = audioContext.createBuffer(1, audioContext.sampleRate, audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * 0.3;

      const source = audioContext.createBufferSource();
      const gain = audioContext.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = 0.025;
      source.connect(gain);
      gain.connect(audioContext.destination);
      source.start();
      whiteNoiseNodes = { source: source, gain: gain };
      return true;
    }

    function stopWhiteNoise() {
      if (!whiteNoiseNodes) return;
      const nodes = whiteNoiseNodes;
      whiteNoiseNodes = null;
      nodes.gain.gain.setTargetAtTime(0, audioContext.currentTime, 0.02);
      window.setTimeout(function () { nodes.source.stop(); }, 140);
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
      playBootSound: playBootSound,
      playKeySound: playKeySound,
      start: start,
      startAmbient: startAmbient,
      stopAmbient: stopAmbient,
      startWhiteNoise: startWhiteNoise,
      stopWhiteNoise: stopWhiteNoise
    };
  }

  window.VesperAudio = { create: createAudioEngine };
}());
