(() => {
  const byId = id => document.getElementById(id);
  const dialog = byId('micSettingsDialog');
  if (!dialog) return;
  const status = byId('micStatus');
  const device = byId('micDevice');
  const level = byId('micLevel');
  const start = byId('micTestStart');
  const stop = byId('micTestStop');
  let stream = null, context = null, frame = 0, generation = 0;
  function endTest() {
    generation++;
    cancelAnimationFrame(frame);
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    if (context) context.close().catch(() => {});
    context = null;
    level.style.width = '0%';
    start.disabled = false;
    stop.disabled = true;
  }
  function open() {
    if (!dialog.open) dialog.showModal();
    status.textContent = 'माइक बंद है। Allow & Test Mic दबाएँ।';
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      status.textContent = 'माइक के लिए HTTPS या localhost और समर्थित ब्राउज़र चाहिए।';
      start.disabled = true;
    }
  }
  async function test() {
    endTest();
    const current = generation;
    if (!navigator.mediaDevices?.getUserMedia) return;
    start.disabled = true;
    status.textContent = 'ब्राउज़र की अनुमति में Allow चुनें।';
    try {
      const selected = device.value;
      const media = await navigator.mediaDevices.getUserMedia({
        audio: selected ? { deviceId: { exact: selected } } : true,
        video: false
      });
      if (current !== generation || !dialog.open) {
        media.getTracks().forEach(track => track.stop());
        return;
      }
      stream = media;
      stop.disabled = false;
      const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
      if (current !== generation) return;
      device.replaceChildren(new Option('System default', ''));
      devices.filter(d => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default')
        .forEach((d, i) => device.add(new Option(d.label || 'Microphone ' + (i + 1), d.deviceId)));
      if ([...device.options].some(o => o.value === selected)) device.value = selected;
      status.textContent = '✅ माइक चालू है। बोलकर पट्टी जाँचें।';
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      context = new AudioCtx();
      await context.resume();
      if (current !== generation || !context) return;
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      context.createMediaStreamSource(media).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      function meter() {
        if (current !== generation) return;
        analyser.getByteTimeDomainData(samples);
        const rms = Math.sqrt(samples.reduce((sum, v) => sum + ((v - 128) / 128) ** 2, 0) / samples.length);
        level.style.width = Math.min(100, rms * 450) + '%';
        frame = requestAnimationFrame(meter);
      }
      meter();
    } catch (error) {
      if (current !== generation) return;
      endTest();
      const messages = {
        NotAllowedError: 'अनुमति नहीं मिली। साइट और फोन/Windows की माइक सेटिंग में Allow करें।',
        NotFoundError: 'कोई माइक नहीं मिली। डिवाइस जोड़कर दोबारा कोशिश करें।',
        NotReadableError: 'माइक उपलब्ध नहीं है। दूसरे ऐप बंद करके दोबारा कोशिश करें।',
        OverconstrainedError: 'चुनी हुई माइक उपलब्ध नहीं है। System default चुनें।'
      };
      status.textContent = messages[error.name] || 'माइक टेस्ट नहीं चला। ब्राउज़र और डिवाइस सेटिंग जाँचें।';
    }
  }
  byId('micSettingsBtn').addEventListener('click', open);
  start.addEventListener('click', test);
  stop.addEventListener('click', () => { endTest(); status.textContent = 'माइक टेस्ट बंद है।'; });
  device.addEventListener('change', () => { if (stream) test(); });
  byId('micSettingsClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', endTest);
  window.VSMicSettings = { open };
})();
