/* ============================================================
   DATA & STATE
============================================================ */
const tracks = [
    { title: 'Midnight Groove', meta: 'Electronic • 4:32', art: '🎸', bg: 'rgba(124,106,247,0.2)', dur: 272 },
    { title: 'Ocean Dreams', meta: 'Ambient • 5:18', art: '🎹', bg: 'rgba(247,106,140,0.2)', dur: 318 },
    { title: 'Urban Pulse', meta: 'Hip Hop • 3:45', art: '🥁', bg: 'rgba(106,247,200,0.2)', dur: 225 },
    { title: 'Jazz Nights', meta: 'Jazz • 6:02', art: '🎷', bg: 'rgba(247,170,50,0.2)', dur: 362 },
];

let curTrack = 0;
let isPlaying = false;
let progress = 0;
let timer = null;
let shuffle = false;
let repeat = false;

/* ============================================================
   SISTEM ALERT KUSTOM
============================================================ */
const ALERT_ICONS = { success: '✅', error: '❌', info: '💡', warning: '⚠️' };

function showAlert(type, title, msg, duration = 3500) {
    const container = document.getElementById('alert-container');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `custom-alert alert-${type}`;
    el.innerHTML = `
        <div class="alert-accent"></div>
        <div class="alert-icon">${ALERT_ICONS[type]}</div>
        <div class="alert-body">
            <div class="alert-title">${title}</div>
            <div class="alert-msg">${msg}</div>
        </div>
        <button class="alert-close" onclick="dismissAlert(this.closest('.custom-alert'))">✕</button>
        <div class="alert-progress" style="width:100%"></div>
    `;
    container.appendChild(el);

    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));

    const prog = el.querySelector('.alert-progress');
    prog.style.transition = `width ${duration}ms linear`;
    requestAnimationFrame(() => requestAnimationFrame(() => (prog.style.width = '0%')));

    setTimeout(() => dismissAlert(el), duration);
}

function dismissAlert(el) {
    if (!el || el.classList.contains('hide')) return;
    el.classList.add('hide');
    setTimeout(() => el.remove(), 400);
}

/* ============================================================
   AUDIO PLAYER LOGIC
============================================================ */
function buildWaveform() {
    const wf = document.getElementById('waveform');
    if (!wf) return;
    wf.innerHTML = '';
    for (let i = 0; i < 40; i++) {
        const b = document.createElement('div');
        b.className = 'wbar';
        b.style.height = (8 + Math.random() * 22) + 'px';
        b.id = 'wb' + i;
        wf.appendChild(b);
    }
}

function updateWaveform() {
    const pct = progress / tracks[curTrack].dur;
    const active = Math.floor(pct * 40);
    for (let i = 0; i < 40; i++) {
        const b = document.getElementById('wb' + i);
        if (b) b.classList.toggle('active', i <= active);
    }
}

function fmtTime(s) {
    return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + Math.floor(s % 60);
}

function selectTrack(i) {
    document.getElementById('tc' + curTrack).classList.remove('playing');
    curTrack = i;
    progress = 0;
    document.getElementById('tc' + curTrack).classList.add('playing');

    const t = tracks[i];
    document.getElementById('np-art').textContent = t.art;
    document.getElementById('np-art').style.background = t.bg;
    document.getElementById('np-title').textContent = t.title;
    document.getElementById('np-artist').textContent = t.meta;
    document.getElementById('time-tot').textContent = fmtTime(t.dur);

    buildWaveform();
    updateProgress();

    showAlert('info', 'Track Dipilih', `Memutar "${t.title}"`);
    if (!isPlaying) togglePlay();
}

function updateProgress() {
    const dur = tracks[curTrack].dur;
    const pct = (progress / dur * 100).toFixed(1);
    document.getElementById('progress-fill').style.width = pct + '%';
    document.getElementById('time-cur').textContent = fmtTime(Math.floor(progress));
    updateWaveform();
}

function togglePlay() {
    isPlaying = !isPlaying;
    const btn = document.getElementById('main-play-btn');

    if (isPlaying) {
        btn.textContent = '⏸';
        showAlert('success', 'Musik Diputar', `"${tracks[curTrack].title}" sedang diputar`);
        timer = setInterval(() => {
            progress += 0.5;
            if (progress >= tracks[curTrack].dur) {
                if (repeat) { progress = 0; }
                else nextTrack();
            }
            updateProgress();
        }, 500);
    } else {
        btn.textContent = '▶';
        showAlert('warning', 'Musik Dijeda', `"${tracks[curTrack].title}" dijeda`);
        clearInterval(timer);
    }
}

function nextTrack() {
    clearInterval(timer);
    isPlaying = false;
    const idx = shuffle
        ? Math.floor(Math.random() * tracks.length)
        : (curTrack + 1) % tracks.length;
    showAlert('info', 'Track Berikutnya', `Beralih ke "${tracks[idx].title}"`);
    selectTrack(idx);
}

function prevTrack() {
    clearInterval(timer);
    isPlaying = false;
    const idx = (curTrack - 1 + tracks.length) % tracks.length;
    showAlert('info', 'Track Sebelumnya', `Kembali ke "${tracks[idx].title}"`);
    selectTrack(idx);
}

function toggleShuffle() {
    shuffle = !shuffle;
    document.getElementById('shuffle-btn').style.color = shuffle ? 'var(--accent)' : '';
    showAlert(shuffle ? 'success' : 'info', shuffle ? 'Shuffle Aktif' : 'Shuffle Nonaktif', shuffle ? 'Urutan putar diacak' : 'Kembali ke urutan normal');
}

function toggleRepeat() {
    repeat = !repeat;
    document.getElementById('repeat-btn').style.color = repeat ? 'var(--accent)' : '';
    showAlert(repeat ? 'success' : 'info', repeat ? 'Repeat Aktif' : 'Repeat Nonaktif', repeat ? 'Track akan diulang terus' : 'Mode pengulangan dimatikan');
}

function seekTo(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    progress = pct * tracks[curTrack].dur;
    updateProgress();
    showAlert('info', 'Seek', 'Posisi diubah ke ' + fmtTime(Math.floor(progress)));
}

/* ============================================================
   TABS, VIDEO, & GALLERY MODALS
============================================================ */
function switchTab(name) {
    ['audio', 'video', 'gallery'].forEach(t => {
        document.getElementById('panel-' + t).classList.toggle('active', t === name);
        document.getElementById('tab-' + t).classList.toggle('active', t === name);
    });
    document.querySelectorAll('.nav-btn').forEach((b, i) => {
        b.classList.toggle('active', ['audio', 'video', 'gallery'][i] === name);
    });
    const labels = { audio: '🎵 Audio Player', video: '▶ Video YouTube', gallery: '🖼 Galeri Foto' };
    showAlert('info', 'Tab Diganti', `Membuka ${labels[name]}`);
}

function openVideo(id, title, channel) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-channel').textContent = 'Saluran: ' + channel;
    document.getElementById('yt-iframe').src = `https://www.youtube.com/embed/${id}?autoplay=1`;
    document.getElementById('video-modal').classList.add('open');
    showAlert('success', 'Video Dibuka', `"${title}" siap ditonton!`);
}

function closeVideoModal() {
    document.getElementById('yt-iframe').src = '';
    document.getElementById('video-modal').classList.remove('open');
    showAlert('info', 'Video Ditutup', 'Player YouTube dimatikan');
}

function openImg(icon, title, desc) {
    document.getElementById('img-modal-icon').textContent = icon;
    document.getElementById('img-modal-title').textContent = title;
    document.getElementById('img-modal-desc').textContent = desc;
    document.getElementById('img-modal').classList.add('open');
    showAlert('success', 'Foto Dibuka', `Melihat "${title}"`);
}

function closeImgModal() {
    document.getElementById('img-modal').classList.remove('open');
    showAlert('info', 'Galeri Ditutup', 'Kembali ke galeri foto');
}

function handleModalBgClick(event, modalId) {
    if (event.target.id === modalId) {
        if (modalId === 'video-modal') closeVideoModal();
        else closeImgModal();
    }
}

/* ============================================================
   INITIALIZATION
============================================================ */
window.onload = () => {
    buildWaveform();
    const firstTrack = document.getElementById('tc0');
    if (firstTrack) firstTrack.classList.add('playing');
    setTimeout(() => showAlert('success', 'Selamat Datang!', 'MediaHub siap digunakan 🎉'), 600);
};