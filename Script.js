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
    document.querySelectorAll('.track-card').forEach(c => c.classList.remove('playing'));
    curTrack = i;
    const t = tracks[i];

    const selectedCard = document.getElementById('tc' + i);
    if (selectedCard) selectedCard.classList.add('playing');

    document.getElementById('np-art').textContent = t.art;
    document.getElementById('np-art').style.background = t.bg;
    document.getElementById('np-title').textContent = t.title;
    document.getElementById('np-artist').textContent = t.meta;
    document.getElementById('time-tot').textContent = fmtTime(t.dur);

    audio.src = t.url;
    buildWaveform();
    updateProgressUI();

    showAlert('info', 'Track Dipilih', `Memutar "${t.title}"`);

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

audio.onended = () => {
    if (repeat) audio.play();
    else nextTrack();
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
        const navBtn = document.querySelector(`.nav-btn[onclick="switchTab('${t}')"]`);

        if (panel) {
            if (t === name) {
                panel.style.display = 'block'; // Benar-benar memisahkan panel
                panel.classList.add('active');
            } else {
                panel.style.display = 'none'; // Sembunyikan panel yang tidak aktif
                panel.classList.remove('active');
            }
        }
        if (tabBtn) tabBtn.classList.toggle('active', t === name);
        if (navBtn) navBtn.classList.toggle('active', t === name);
    });

    const labels = { audio: '🎵 Audio Player', video: '▶ Video Lokal', gallery: '🖼 Galeri Foto' };
    showAlert('info', 'Tab Diganti', `Membuka ${labels[name]}`);

    // Hentikan video jika pindah ke tab lain
    const localPlayer = document.getElementById('local-video-player');
    if (name !== 'video' && localPlayer) {
        localPlayer.pause();
    }
}

function openLocalVideo(path, title, artist) {
    const modal = document.getElementById('video-modal');
    const localPlayer = document.getElementById('local-video-player');
    const iframe = document.getElementById('yt-iframe');

    if (modal && localPlayer) {
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-channel').textContent = 'Artis: ' + artist;

        // Sembunyikan iframe jika sebelumnya dipakai
        if (iframe) {
            iframe.style.display = 'none';
            iframe.src = '';
        }

        localPlayer.style.display = 'block';
        localPlayer.src = path;

        modal.classList.add('open');
        modal.style.display = 'flex'; // Paksa tampil flex

        localPlayer.load(); // Refresh player
        localPlayer.play().catch(e => {
            console.error("Gagal putar video:", e);
            showAlert('error', 'Gagal Play', 'Pastikan file video sudah di dalam folder proyek.');
        });

        showAlert('success', 'Video Dimulai', `Memutar "${title}"`);
    }
}

function closeVideoModal() {
    const modal = document.getElementById('video-modal');
    const localPlayer = document.getElementById('local-video-player');
    const iframe = document.getElementById('yt-iframe');

    if (modal) {
        modal.classList.remove('open');
        modal.style.display = 'none';
        if (localPlayer) {
            localPlayer.pause();
            localPlayer.src = '';
        }
        if (iframe) iframe.src = '';
        showAlert('info', 'Video Ditutup', 'Kembali ke menu');
    }
}

function openImg(imgSrc, title, desc) {
    const modal = document.getElementById('img-modal');
    const modalContent = document.getElementById('img-modal-content');
    const modalTitle = document.getElementById('img-modal-title');
    const modalDesc = document.getElementById('img-modal-desc');

    if (modal && modalContent) {
        modalContent.innerHTML = `<img src="${imgSrc}" style="width:100%; height:100%; object-fit:cover; border-radius:12px;">`;
        modalTitle.innerText = title;
        modalDesc.innerText = desc;
        modal.classList.add('active');
        modal.style.display = 'flex';
    }
}

function closeImgModal() {
    const modal = document.getElementById('img-modal');
    if (modal) {
        modal.classList.remove('active');
        modal.style.display = 'none';
        showAlert('info', 'Galeri Ditutup', 'Kembali ke galeri foto');
    }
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

    // Sembunyikan panel video & gallery di awal secara eksplisit
    document.getElementById('panel-video').style.display = 'none';
    document.getElementById('panel-gallery').style.display = 'none';

    setTimeout(() => showAlert('success', 'Selamat Datang!', 'MediaHub siap digunakan 🎉'), 600);
};