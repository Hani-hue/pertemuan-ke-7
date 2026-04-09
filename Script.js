/* ============================================================
    DATA & STATE
============================================================ */
const tracks = [
    {
        title: 'Midnight Groove',
        meta: 'Electronic • 4:32',
        art: '🎸',
        bg: 'rgba(124,106,247,0.2)',
        dur: 272,
        url: 'Midnight_Electronic_Groove_FULL_SONG_MusicGPT.mp3'
    },
    {
        title: 'Ocean Dreams',
        meta: 'Ambient • 5:18',
        art: '🎹',
        bg: 'rgba(247,106,140,0.2)',
        dur: 318,
        url: 'dream-protocol-the-breath-of-the-ocean-ambient-soundscape-135352.mp3'
    },
    {
        title: 'Urban Pulse',
        meta: 'Hip Hop • 3:45',
        art: '🥁',
        bg: 'rgba(106,247,200,0.2)',
        dur: 225,
        url: 'hoggyart-urban-pulse-205943.mp3'
    },
    {
        title: 'Jazz Nights',
        meta: 'Jazz • 6:02',
        art: '🎷',
        bg: 'rgba(247,170,50,0.2)',
        dur: 362,
        url: 'atlasaudio-jazz-490623.mp3'
    },
];

let curTrack = 0;
let isPlaying = false;
let timer = null;
let shuffle = false;
let repeat = false;

// Objek Audio Global
const audio = new Audio();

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

function updateProgressUI() {
    const dur = audio.duration || tracks[curTrack].dur;
    const cur = audio.currentTime || 0;
    const pct = (cur / dur * 100).toFixed(1);

    const fill = document.getElementById('progress-fill');
    const timeCur = document.getElementById('time-cur');

    if (fill) fill.style.width = pct + '%';
    if (timeCur) timeCur.textContent = fmtTime(cur);

    // Update Waveform
    const activeBar = Math.floor((cur / dur) * 40);
    for (let i = 0; i < 40; i++) {
        const b = document.getElementById('wb' + i);
        if (b) b.classList.toggle('active', i <= activeBar);
    }
}

function fmtTime(s) {
    if (isNaN(s)) return "0:00";
    return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + Math.floor(s % 60);
}

function selectTrack(i) {
    // Reset status kartu
    document.querySelectorAll('.track-card').forEach(c => c.classList.remove('playing'));

    curTrack = i;
    const t = tracks[i];

    // Update UI kartu
    const selectedCard = document.getElementById('tc' + i);
    if (selectedCard) selectedCard.classList.add('playing');

    // Update UI Player Utama
    document.getElementById('np-art').textContent = t.art;
    document.getElementById('np-art').style.background = t.bg;
    document.getElementById('np-title').textContent = t.title;
    document.getElementById('np-artist').textContent = t.meta;
    document.getElementById('time-tot').textContent = fmtTime(t.dur);

    // Load Audio
    audio.src = t.url;
    buildWaveform();
    updateProgressUI();

    showAlert('info', 'Track Dipilih', `Memutar "${t.title}"`);

    // Jika sebelumnya sedang main, langsung play lagu baru
    if (isPlaying) {
        audio.play().catch(e => console.log("Autoplay blocked"));
    }
}

function togglePlay() {
    const btn = document.getElementById('main-play-btn');
    if (!audio.src || audio.src === "") {
        audio.src = tracks[curTrack].url;
    }

    if (audio.paused) {
        audio.play().then(() => {
            isPlaying = true;
            btn.textContent = '⏸';
            timer = setInterval(updateProgressUI, 500);
            showAlert('success', 'Musik Diputar', `"${tracks[curTrack].title}" sedang diputar`);
        }).catch(() => {
            showAlert('error', 'Gagal', 'Klik layar dulu untuk memutar audio!');
        });
    } else {
        audio.pause();
        isPlaying = false;
        btn.textContent = '▶';
        if (timer) clearInterval(timer);
        showAlert('warning', 'Musik Dijeda', `"${tracks[curTrack].title}" dijeda`);
    }
}

function nextTrack() {
    let idx = shuffle ? Math.floor(Math.random() * tracks.length) : (curTrack + 1) % tracks.length;
    selectTrack(idx);
}

function prevTrack() {
    let idx = (curTrack - 1 + tracks.length) % tracks.length;
    selectTrack(idx);
}

function toggleShuffle() {
    shuffle = !shuffle;
    document.getElementById('shuffle-btn').style.color = shuffle ? '#7c6af7' : '';
    showAlert(shuffle ? 'success' : 'info', shuffle ? 'Shuffle Aktif' : 'Shuffle Nonaktif', shuffle ? 'Urutan putar diacak' : 'Kembali ke urutan normal');
}

function toggleRepeat() {
    repeat = !repeat;
    document.getElementById('repeat-btn').style.color = repeat ? '#7c6af7' : '';
    showAlert(repeat ? 'success' : 'info', repeat ? 'Repeat Aktif' : 'Repeat Nonaktif', repeat ? 'Track akan diulang terus' : 'Mode pengulangan dimatikan');
}

// Otomatis ke lagu berikutnya jika selesai
audio.onended = () => {
    if (repeat) {
        audio.play();
    } else {
        nextTrack();
    }
};

function seekTo(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    if (audio.duration) {
        audio.currentTime = pct * audio.duration;
        updateProgressUI();
    }
}

/* ============================================================
    TABS, VIDEO, & GALLERY MODALS
============================================================ */
function switchTab(name) {
    const tabs = ['audio', 'video', 'gallery'];
    tabs.forEach(t => {
        const panel = document.getElementById('panel-' + t);
        const tabBtn = document.getElementById('tab-' + t);
        if (panel) panel.classList.toggle('active', t === name);
        if (tabBtn) tabBtn.classList.toggle('active', t === name);
    });

    document.querySelectorAll('.nav-btn').forEach((b, i) => {
        b.classList.toggle('active', tabs[i] === name);
    });

    const labels = { audio: '🎵 Audio Player', video: '▶ Video YouTube', gallery: '🖼 Galeri Foto' };
    showAlert('info', 'Tab Diganti', `Membuka ${labels[name]}`);
}

function openVideo(id, title, channel) {
    const modal = document.getElementById('video-modal');
    const iframe = document.getElementById('yt-iframe');
    const mTitle = document.getElementById('modal-title');
    const mChannel = document.getElementById('modal-channel');

    if (modal && iframe) {
        mTitle.textContent = title;
        mChannel.textContent = 'Saluran: ' + channel;

        // Memasukkan ID video ke URL embed
        iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;

        // Menampilkan modal
        modal.classList.add('open');

        // Alert sukses (jika ada fungsinya)
        if (typeof showAlert === 'function') {
            showAlert('success', 'Video Dibuka', `"${title}" siap ditonton!`);
        }
    }
}

function closeVideoModal() {
    const modal = document.getElementById('video-modal');
    const iframe = document.getElementById('yt-iframe');

    if (modal) {
        modal.classList.remove('open');
        iframe.src = ''; // Penting: supaya suara video berhenti saat ditutup
    }
}

function closeVideoModal() {
    const iframe = document.getElementById('yt-iframe');
    const videoModal = document.getElementById('video-modal');

    if (iframe) iframe.src = ''; // Stop video saat modal ditutup

    if (videoModal) {
        videoModal.classList.remove('open');
        videoModal.style.display = 'none';
    }
}

function closeVideoModal() {
    const iframe = document.getElementById('yt-iframe');
    if (iframe) iframe.src = '';
    document.getElementById('video-modal').classList.remove('open');
    showAlert('info', 'Video Ditutup', 'Player YouTube dimatikan');
}

function openImg(imgSrc, title, desc) {
    const modal = document.getElementById('img-modal');
    const modalIcon = document.getElementById('img-modal-icon');
    const modalTitle = document.getElementById('img-modal-title');
    const modalDesc = document.getElementById('img-modal-desc');

    // Ganti emoji/icon dengan tag img
    modalIcon.innerHTML = `<img src="${imgSrc}" style="width:100%; border-radius:12px;">`;
    modalTitle.innerText = title;
    modalDesc.innerText = desc;

    modal.classList.add('active');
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
    const t = tracks[0];
    const titleEl = document.getElementById('np-title');
    const artistEl = document.getElementById('np-artist');
    const totEl = document.getElementById('time-tot');

    if (titleEl) titleEl.textContent = t.title;
    if (artistEl) artistEl.textContent = t.meta;
    if (totEl) totEl.textContent = fmtTime(t.dur);

    const firstTrack = document.getElementById('tc0');
    if (firstTrack) firstTrack.classList.add('playing');

    setTimeout(() => showAlert('success', 'Selamat Datang!', 'MediaHub siap digunakan 🎉'), 600);
};