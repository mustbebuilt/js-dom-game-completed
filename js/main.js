(() => {
  const startGameBtn = document.getElementById('startGameBtn');
  const difficultySelect = document.getElementById('difficulty');
  const playGround = document.querySelector('.playGround');
  const myFound = document.getElementById('found');
  const myTimer = document.getElementById('timer');
  const myBestTime = document.getElementById('bestTime');

  const difficulties = {
    easy: { dots: 8, size: 25 },
    normal: { dots: 12, size: 25 },
    hard: { dots: 20, size: 18 },
  };

  let dotSize = difficulties.normal.size;
  let numDots = difficulties.normal.dots;
  let numFound = 0;
  let startTime = 0;
  let timerFrameId;
  let audioCtx;

  function formatTime(elapsedMs) {
    const totalCentiseconds = Math.floor(Math.max(0, elapsedMs) / 10);
    const seconds = Math.floor(totalCentiseconds / 100);
    const centiseconds = String(totalCentiseconds % 100).padStart(2, '0');
    return `${seconds}:${centiseconds}`;
  }

  function getBestTimeKey() {
    return `bestTime-${difficultySelect.value}`;
  }

  function loadBestTime() {
    myBestTime.classList.remove('new-record');
    try {
      const saved = localStorage.getItem(getBestTimeKey());
      if (saved !== null) {
        myBestTime.textContent = formatTime(Number(saved));
        return;
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
    myBestTime.textContent = '--:--';
  }

  function updateBestTime(elapsedMs) {
    try {
      const key = getBestTimeKey();
      const saved = localStorage.getItem(key);
      if (saved === null || elapsedMs < Number(saved)) {
        localStorage.setItem(key, String(Math.round(elapsedMs)));
        myBestTime.textContent = formatTime(elapsedMs);
        myBestTime.classList.remove('new-record');
        void myBestTime.offsetWidth;
        myBestTime.classList.add('new-record');
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  function playPop(isRespawn = false) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const duration = isRespawn ? 0.09 : 0.08;

    osc.type = 'sine';
    if (isRespawn) {
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(960, now + duration);
    } else {
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + duration);
    }

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function placeDots() {
    for (let i = 0; i < numDots; i++) {
      const newDot = document.createElement('div');
      newDot.classList.add('dot');

      const dotTop = Math.random() * (playGround.offsetHeight - dotSize);
      const dotLeft = Math.random() * (playGround.offsetWidth - dotSize);
      newDot.style.top = `${dotTop}px`;
      newDot.style.left = `${dotLeft}px`;

      const hue = Math.floor(Math.random() * 360);
      newDot.style.backgroundColor = `hsl(${hue} 75% 55%)`;

      if (Math.random() < 0.5) {
        newDot.classList.add('respawn');
      }

      const randomDelay = Math.random() * 2;
      newDot.style.animationDelay = `${randomDelay}s`;

      newDot.style.setProperty('--transform-size', 1 + Math.random() * 2);

      const driftX = Math.round((Math.random() * 36) - 18);
      const driftY = Math.round((Math.random() * 36) - 18);
      const driftDuration = (2.2 + Math.random() * 2).toFixed(2);
      newDot.style.setProperty('--drift-x', `${driftX}px`);
      newDot.style.setProperty('--drift-y', `${driftY}px`);
      newDot.style.setProperty('--drift-duration', `${driftDuration}s`);

      newDot.addEventListener('pointerdown', dotClick);
      playGround.appendChild(newDot);
    }
  }

  function dotClick(ev) {
    const dotElement = ev.target;

    if (dotElement.classList.contains('respawn')) {
      playPop(true);

      const dotTop = Math.random() * (playGround.offsetHeight - dotSize);
      const dotLeft = Math.random() * (playGround.offsetWidth - dotSize);
      const hue = Math.floor(Math.random() * 360);
      const peakScale = 1 + Math.random() * 2;

      dotElement.style.top = `${dotTop}px`;
      dotElement.style.left = `${dotLeft}px`;
      dotElement.style.backgroundColor = `hsl(${hue} 75% 55%)`;
      dotElement.classList.remove('respawn');

      dotElement.animate(
        [
          { scale: '0' },
          { scale: String(peakScale) },
          { scale: '1' },
        ],
        {
          duration: 600,
          easing: 'ease-out',
        }
      );
    } else {
      playPop(false);
      dotElement.style.pointerEvents = 'none';

      const pop = dotElement.animate(
        [
          { scale: '1', opacity: 1 },
          { scale: '1.8', opacity: 0 },
        ],
        {
          duration: 180,
          easing: 'ease-out',
        }
      );
      pop.finished.then(() => dotElement.remove());

      numFound++;
      myFound.textContent = numFound;

      if (numFound === numDots) {
        endGame();
      }
    }
  }

  function clockCount(now) {
    myTimer.textContent = formatTime(now - startTime);
    timerFrameId = requestAnimationFrame(clockCount);
  }

  function startGame() {
    const preset = difficulties[difficultySelect.value] || difficulties.normal;
    numDots = preset.dots;
    dotSize = preset.size;
    playGround.style.setProperty('--dot-size', `${dotSize}px`);

    startGameBtn.disabled = true;
    difficultySelect.disabled = true;
    myTimer.classList.remove('finished');
    myFound.classList.remove('finished');
    myBestTime.classList.remove('new-record');

    numFound = 0;
    myFound.textContent = numFound;
    startTime = performance.now();
    timerFrameId = requestAnimationFrame(clockCount);
    placeDots();
  }

  function endGame() {
    cancelAnimationFrame(timerFrameId);
    const finalElapsedMs = performance.now() - startTime;
    myTimer.textContent = formatTime(finalElapsedMs);
    myTimer.classList.add('finished');
    myFound.classList.add('finished');
    updateBestTime(finalElapsedMs);
    startGameBtn.disabled = false;
    difficultySelect.disabled = false;
  }

  difficultySelect.addEventListener('change', loadBestTime);
  startGameBtn.addEventListener('click', startGame);
  loadBestTime();
})();
