(function () {
  "use strict";

  function createAudioEngine(onUnavailable, onBlocked) {
    let audioContext = null;
    let effectsGain = null;
    let whiteNoiseNodes = null;
    let archiveVoice = null;
    let stationAmbience = null;

    function start() {
      if (!audioContext) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
          onUnavailable();
          return false;
        }
        audioContext = new AudioContextClass();
        effectsGain = audioContext.createGain();
        effectsGain.gain.value = 4;
        const limiter = audioContext.createDynamicsCompressor();
        limiter.threshold.value = -6;
        limiter.knee.value = 0;
        limiter.ratio.value = 12;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.15;
        effectsGain.connect(limiter);
        limiter.connect(audioContext.destination);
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
      clickGain.connect(effectsGain);
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(key === "Enter" ? 460 : 720 + Math.random() * 180, now);
      oscillator.frequency.exponentialRampToValueAtTime(key === "Enter" ? 180 : 330, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(key === "Enter" ? 0.018 : 0.012, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(effectsGain);
      noise.start(now);
      noise.stop(now + duration);
      oscillator.start(now);
      oscillator.stop(now + duration);
    }

    function playUnplugSound() {
      if (!start()) return;
      const now = audioContext.currentTime;
      const duration = 0.46;
      const buffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      const bursts = [0.17, 0.24, 0.31, 0.39];
      for (let i = 0; i < samples.length; i++) {
        const time = i / audioContext.sampleRate;
        let envelope = time < 0.012 ? 0.45 * (1 - time / 0.012) : 0;
        for (let j = 0; j < bursts.length; j++) {
          const age = time - bursts[j];
          if (age >= 0 && age < 0.025) envelope += (1 - age / 0.025) * 0.35;
        }
        samples[i] = (Math.random() * 2 - 1) * envelope;
      }

      const noise = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const noiseGain = audioContext.createGain();
      const click = audioContext.createOscillator();
      const clickGain = audioContext.createGain();
      noise.buffer = buffer;
      filter.type = "highpass";
      filter.frequency.value = 1400;
      noiseGain.gain.value = 0.022;
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(effectsGain);
      click.type = "triangle";
      click.frequency.setValueAtTime(165, now);
      click.frequency.exponentialRampToValueAtTime(65, now + 0.08);
      clickGain.gain.setValueAtTime(0.0001, now);
      clickGain.gain.exponentialRampToValueAtTime(0.024, now + 0.004);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      click.connect(clickGain);
      clickGain.connect(effectsGain);
      noise.start(now);
      noise.stop(now + duration);
      click.start(now);
      click.stop(now + 0.1);
    }

    function playReconnectSound() {
      if (!start()) return;
      const now = audioContext.currentTime;
      const duration = 0.16;
      const buffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const time = i / audioContext.sampleRate;
        const first = time < 0.018 ? 1 - time / 0.018 : 0;
        const second = time >= 0.07 && time < 0.09 ? 0.6 * (1 - (time - 0.07) / 0.02) : 0;
        samples[i] = (Math.random() * 2 - 1) * (first + second);
      }
      const noise = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const noiseGain = audioContext.createGain();
      const click = audioContext.createOscillator();
      const clickGain = audioContext.createGain();
      noise.buffer = buffer;
      filter.type = "highpass";
      filter.frequency.value = 1000;
      noiseGain.gain.value = 0.016;
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(effectsGain);
      click.type = "triangle";
      click.frequency.setValueAtTime(210, now);
      click.frequency.exponentialRampToValueAtTime(100, now + 0.09);
      clickGain.gain.setValueAtTime(0.0001, now);
      clickGain.gain.exponentialRampToValueAtTime(0.02, now + 0.004);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      click.connect(clickGain);
      clickGain.connect(effectsGain);
      noise.start(now);
      noise.stop(now + duration);
      click.start(now);
      click.stop(now + 0.11);
    }

    function playMemoryLatch(delay) {
      if (!start()) return;
      const duration = 0.1;
      const buffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const time = i / audioContext.sampleRate;
        const first = time < 0.016 ? Math.exp(-time * 180) : 0;
        const secondAge = time - 0.055;
        const second = secondAge >= 0 && secondAge < 0.016 ? Math.exp(-secondAge * 180) * 0.8 : 0;
        samples[i] = (Math.random() * 2 - 1) * (first + second);
      }
      const noise = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();
      noise.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.value = 3200;
      gain.gain.value = 0.055;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(effectsGain);
      const startTime = audioContext.currentTime + delay;
      noise.start(startTime);
      noise.stop(startTime + duration);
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
      gain.connect(effectsGain);
      oscillator.start(now);
      oscillator.stop(now + 0.41);
      playTone(520, now + 0.46, 0.12);
      playTone(780, now + 0.65, 0.2);
    }

    function playBootError() {
      if (!start()) return;
      const now = audioContext.currentTime + 0.05;
      [0, 0.3, 0.6].forEach(function (offset) {
        playTone(660, now + offset, 0.18);
      });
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
      gain.connect(effectsGain);
      noise.start(startTime);
      noise.stop(startTime + duration);
    }

    function startWhiteNoise(level) {
      if (whiteNoiseNodes) return true;
      if (!start()) return false;
      const buffer = audioContext.createBuffer(1, audioContext.sampleRate, audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * 0.3;

      const source = audioContext.createBufferSource();
      const gain = audioContext.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = level === undefined ? 0.025 : level;
      source.connect(gain);
      gain.connect(effectsGain);
      source.start();
      whiteNoiseNodes = { source: source, gain: gain };
      return true;
    }

    function setWhiteNoiseLevel(level) {
      if (!whiteNoiseNodes) return;
      whiteNoiseNodes.gain.gain.setTargetAtTime(level, audioContext.currentTime, 0.08);
    }

    function stopWhiteNoise() {
      if (!whiteNoiseNodes) return;
      const nodes = whiteNoiseNodes;
      whiteNoiseNodes = null;
      nodes.gain.gain.setTargetAtTime(0, audioContext.currentTime, 0.02);
      window.setTimeout(function () { nodes.source.stop(); }, 140);
    }

    function startStationAmbience() {
      if (stationAmbience) return;
      if (!start()) return;
      const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 3, audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * 0.25;
      const noise = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const hum = audioContext.createOscillator();
      const humGain = audioContext.createGain();
      const gain = audioContext.createGain();
      noise.buffer = buffer;
      noise.loop = true;
      filter.type = "lowpass";
      filter.frequency.value = 320;
      hum.type = "sine";
      hum.frequency.value = 52;
      humGain.gain.value = 0.18;
      gain.gain.setValueAtTime(0, audioContext.currentTime);
      gain.gain.linearRampToValueAtTime(0.035, audioContext.currentTime + 1.5);
      noise.connect(filter);
      filter.connect(gain);
      hum.connect(humGain);
      humGain.connect(gain);
      gain.connect(effectsGain);
      noise.start();
      hum.start();
      stationAmbience = { noise: noise, hum: hum, gain: gain };
    }

    function stopStationAmbience() {
      if (!stationAmbience) return;
      const nodes = stationAmbience;
      stationAmbience = null;
      const now = audioContext.currentTime;
      nodes.gain.gain.cancelScheduledValues(now);
      nodes.gain.gain.setValueAtTime(nodes.gain.gain.value, now);
      nodes.gain.gain.linearRampToValueAtTime(0, now + 0.2);
      nodes.noise.stop(now + 0.21);
      nodes.hum.stop(now + 0.21);
    }

    function playStationDoor(kind) {
      if (!start()) return;
      playMemoryLatch(0);
      if (kind === "locked") return;

      const now = audioContext.currentTime;
      const duration = kind === "open" ? 0.86 : 1.16;
      const buffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const time = i / audioContext.sampleRate;
        const progress = (time - 0.1) / 0.68;
        const movement = progress > 0 && progress < 1
          ? Math.sin(Math.PI * progress) * (0.35 + 0.65 * Math.pow(Math.sin(progress * 33), 2))
          : 0;
        const impactAge = time - 0.87;
        const impact = kind !== "open" && impactAge >= 0 && impactAge < 0.12
          ? Math.exp(-impactAge * 32) * 0.9 : 0;
        samples[i] = (Math.random() * 2 - 1) * (movement * 0.45 + impact);
      }
      const source = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.value = 1200;
      gain.gain.value = 0.035;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(effectsGain);
      source.start(now);
      source.stop(now + duration);

      if (kind !== "open") {
        const impact = audioContext.createOscillator();
        const impactGain = audioContext.createGain();
        const impactTime = now + 0.87;
        impact.type = "sine";
        impact.frequency.setValueAtTime(105, impactTime);
        impact.frequency.exponentialRampToValueAtTime(42, impactTime + 0.2);
        impactGain.gain.setValueAtTime(0.0001, impactTime);
        impactGain.gain.exponentialRampToValueAtTime(0.025, impactTime + 0.008);
        impactGain.gain.exponentialRampToValueAtTime(0.0001, impactTime + 0.22);
        impact.connect(impactGain);
        impactGain.connect(effectsGain);
        impact.start(impactTime);
        impact.stop(impactTime + 0.23);
      }
    }

    function startArchiveVoice() {
      if (archiveVoice) return;
      const voice = new Audio("assets/audio/archive-voice.wav");
      voice.volume = 0.02;
      archiveVoice = voice;
      voice.addEventListener("ended", function () {
        if (archiveVoice === voice) archiveVoice = null;
      });
      voice.addEventListener("error", function () {
        if (archiveVoice !== voice) return;
        archiveVoice = null;
        onBlocked(new Error("Le fichier audio de l'archive est illisible ou introuvable."));
      });
      voice.play().catch(function (error) {
        if (archiveVoice !== voice) return;
        archiveVoice = null;
        onBlocked(error);
      });
    }

    function stopArchiveVoice() {
      if (!archiveVoice) return;
      const voice = archiveVoice;
      archiveVoice = null;
      voice.pause();
    }

    function playReceptionSound(from, to, duration, volume) {
      if (!start()) return;
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(from, now);
      oscillator.frequency.exponentialRampToValueAtTime(to, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(effectsGain);
      oscillator.start(now);
      oscillator.stop(now + duration);
    }

    function playReceptionApproach() {
      playReceptionSound(170, 105, 0.12, 0.008);
    }

    function playReceptionTick() {
      playReceptionSound(340, 140, 0.025, 0.005);
    }

    function playReceptionRestored() {
      playReceptionSound(280, 420, 0.18, 0.009);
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
      gain.connect(effectsGain);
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

    return {
      playEchoSequence: playEchoSequence,
      playBootSound: playBootSound,
      playBootError: playBootError,
      playKeySound: playKeySound,
      playUnplugSound: playUnplugSound,
      playReconnectSound: playReconnectSound,
      playMemoryLatch: playMemoryLatch,
      playReceptionApproach: playReceptionApproach,
      playReceptionTick: playReceptionTick,
      playReceptionRestored: playReceptionRestored,
      start: start,
      startArchiveVoice: startArchiveVoice,
      stopArchiveVoice: stopArchiveVoice,
      startWhiteNoise: startWhiteNoise,
      setWhiteNoiseLevel: setWhiteNoiseLevel,
      stopWhiteNoise: stopWhiteNoise,
      startStationAmbience: startStationAmbience,
      stopStationAmbience: stopStationAmbience,
      playStationDoor: playStationDoor
    };
  }

  window.VesperAudio = { create: createAudioEngine };
}());
