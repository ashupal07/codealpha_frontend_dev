const tracks = [
  {
    title: 'Sunday Coffee',
    artist: 'Morning Tape',
    src: 'audio/sunday-coffee.wav',
    cover: 'covers/cover-1.jpg',
    duration: '0:16',
  },
  {
    title: 'Rain on Glass',
    artist: 'Quiet Study',
    src: 'audio/rain-on-glass.wav',
    cover: 'covers/cover-2.jpg',
    duration: '0:16',
  },
  {
    title: 'Late Train',
    artist: 'Nightline',
    src: 'audio/late-train.wav',
    cover: 'covers/cover-3.jpg',
    duration: '0:16',
  },
];

const audio = document.getElementById('audio');
const coverImg = document.getElementById('coverImg');
const trackTitle = document.getElementById('trackTitle');
const trackArtist = document.getElementById('trackArtist');
const progressBar = document.getElementById('progressBar');
const progressFill = document.getElementById('progressFill');
const currentTimeEl = document.getElementById('currentTime');
const totalDurationEl = document.getElementById('totalDuration');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const volumeSlider = document.getElementById('volumeSlider');
const autoplayToggle = document.getElementById('autoplayToggle');
const playlistEl = document.getElementById('playlist');

let currentIndex = 0;
let isPlaying = false;

function formatTime(sec) {
  if (!Number.isFinite(sec)) return '0:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function renderPlaylist() {
  playlistEl.innerHTML = '';
  tracks.forEach((track, idx) => {
    const li = document.createElement('li');
    if (idx === currentIndex) li.classList.add('active');
    li.innerHTML = `
      <span>${track.title} <span class="pl-artist">· ${track.artist}</span></span>
      <span>${track.duration}</span>
    `;
    li.addEventListener('click', () => {
      loadTrack(idx);
      playTrack();
    });
    playlistEl.appendChild(li);
  });
}

function loadTrack(index) {
  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];
  audio.src = track.src;
  coverImg.src = track.cover;
  coverImg.alt = `${track.title} cover`;
  trackTitle.textContent = track.title;
  trackArtist.textContent = track.artist;
  totalDurationEl.textContent = track.duration;
  currentTimeEl.textContent = '0:00';
  progressFill.style.width = '0%';
  renderPlaylist();
}

function playTrack() {
  audio.play();
  isPlaying = true;
  playBtn.innerHTML = '&#10074;&#10074;';
  playBtn.setAttribute('aria-label', 'Pause');
}

function pauseTrack() {
  audio.pause();
  isPlaying = false;
  playBtn.innerHTML = '&#9654;';
  playBtn.setAttribute('aria-label', 'Play');
}

playBtn.addEventListener('click', () => {
  if (isPlaying) pauseTrack();
  else playTrack();
});

prevBtn.addEventListener('click', () => {
  loadTrack(currentIndex - 1);
  if (isPlaying) playTrack();
});

nextBtn.addEventListener('click', () => {
  loadTrack(currentIndex + 1);
  if (isPlaying) playTrack();
});

audio.addEventListener('loadedmetadata', () => {
  totalDurationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width = `${pct}%`;
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener('ended', () => {
  if (autoplayToggle.checked) {
    loadTrack(currentIndex + 1);
    playTrack();
  } else {
    pauseTrack();
  }
});

progressBar.addEventListener('click', (e) => {
  if (!audio.duration) return;
  const rect = progressBar.getBoundingClientRect();
  const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
  audio.currentTime = ratio * audio.duration;
});

volumeSlider.addEventListener('input', () => {
  audio.volume = parseFloat(volumeSlider.value);
});

audio.volume = parseFloat(volumeSlider.value);
loadTrack(0);
