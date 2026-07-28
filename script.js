/* ==========================================
   LOGIKA AKSI & INTERAKSI ULANG TAHUN
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
    // State Aplikasi
    let isPlayingAudio = false;
    let audioCtx = null;
    let candlesLit = 3;
    let poppedBalloons = 0;
    const totalBalloons = 5;

    // Element References
    const heroSection = document.getElementById("hero-section");
    const startBtn = document.getElementById("start-btn");
    const musicBtn = document.getElementById("music-btn");
    const editBtn = document.getElementById("edit-btn");
    const bgAudio = document.getElementById("bg-audio");

    // Init UI dari Config
    // Cek jika ada konfigurasi yang tersimpan di localStorage
    const savedConfig = localStorage.getItem("hbd_config");
    if (savedConfig) {
        try {
            const parsedConfig = JSON.parse(savedConfig);
            // Gabungkan dengan default untuk memastikan semua field ada
            Object.assign(CONFIG, parsedConfig);
        } catch (e) {
            console.error("Gagal memuat konfigurasi tersimpan:", e);
        }
    }
    initUIFromConfig();
    setupCanvasParticles();
    generateBackgroundBalloons();

    // ==========================================
    // 1. INITIALIZE UI FROM CONFIG
    // ==========================================
    function initUIFromConfig() {
        if (typeof CONFIG === "undefined") return;

        // Recipient Data
        document.getElementById("recipient-name").textContent = CONFIG.recipientName || "Seseorang";
        
        if (CONFIG.age) {
            document.getElementById("display-age").textContent = CONFIG.age;
            document.getElementById("age-badge").style.display = "inline-block";
        } else {
            document.getElementById("age-badge").style.display = "none";
        }

        document.getElementById("greeting-title").textContent = CONFIG.greetingTitle || "Happy Birthday!";
        document.getElementById("greeting-subtitle").textContent = CONFIG.subTitle || "";

        // Envelope Letter
        document.getElementById("letter-salutation").textContent = `Dear ${CONFIG.recipientName},`;
        document.getElementById("letter-body").textContent = CONFIG.letterMessage || "";

        // Populate Gallery
        renderGallery();

        // Populate Edit Modal Inputs
        document.getElementById("input-name").value = CONFIG.recipientName || "";
        document.getElementById("input-age").value = CONFIG.age || "";
        document.getElementById("input-title").value = CONFIG.greetingTitle || "";
        document.getElementById("input-subtitle").value = CONFIG.subTitle || "";
        document.getElementById("input-letter").value = CONFIG.letterMessage || "";

        if (CONFIG.gallery && CONFIG.gallery[0]) {
            document.getElementById("input-img-1-url").value = CONFIG.gallery[0].image.startsWith("data:") ? "" : CONFIG.gallery[0].image;
            document.getElementById("input-img-1-caption").value = CONFIG.gallery[0].caption || "";
        }
        if (CONFIG.gallery && CONFIG.gallery[1]) {
            document.getElementById("input-img-2-url").value = CONFIG.gallery[1].image.startsWith("data:") ? "" : CONFIG.gallery[1].image;
            document.getElementById("input-img-2-caption").value = CONFIG.gallery[1].caption || "";
        }
    }

    // Render Gallery Photos
    function renderGallery() {
        const galleryGrid = document.getElementById("gallery-grid");
        galleryGrid.innerHTML = "";

        if (CONFIG.gallery && CONFIG.gallery.length > 0) {
            CONFIG.gallery.forEach((item, index) => {
                const card = document.createElement("div");
                card.className = "polaroid-card";
                card.innerHTML = `
                    <img src="${item.image}" alt="Photo ${index + 1}" loading="lazy">
                    <div class="polaroid-caption">${item.caption}</div>
                `;
                card.addEventListener("click", () => openLightbox(item.image, item.caption));
                galleryGrid.appendChild(card);
            });
        }
    }

    // ==========================================
    // 2. START CELEBRATION
    // ==========================================
    startBtn.addEventListener("click", () => {
        // Show hidden sections smoothly
        document.querySelectorAll(".section-card").forEach(section => {
            section.classList.remove("hidden");
        });

        // Scroll smoothly to cake section
        document.getElementById("cake-section").scrollIntoView({ behavior: "smooth" });

        // Trigger Confetti Celebration
        triggerConfettiBurst();

        // Play Music
        toggleMusic(true);

        // Spawn Balloons Game
        spawnInteractiveBalloons();
    });

    // ==========================================
    // 3. MUSIC & SYNTHESIZER
    // ==========================================
    musicBtn.addEventListener("click", () => {
        toggleMusic(!isPlayingAudio);
    });

    function toggleMusic(play) {
        isPlayingAudio = play;
        if (isPlayingAudio) {
            musicBtn.classList.add("playing");
            if (CONFIG.musicType === "custom" && CONFIG.audioUrl) {
                bgAudio.src = CONFIG.audioUrl;
                bgAudio.play().catch(e => console.log("Audio autoplay prevented", e));
            } else {
                playSynthHappyBirthday();
            }
        } else {
            musicBtn.classList.remove("playing");
            if (bgAudio) bgAudio.pause();
            stopSynthMusic();
        }
    }

    // Web Audio Synthesizer for "Happy Birthday" Tune
    let synthInterval = null;
    function playSynthHappyBirthday() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }

        const notes = [
            { note: "G4", duration: 0.35 }, { note: "G4", duration: 0.15 }, { note: "A4", duration: 0.5 }, { note: "G4", duration: 0.5 }, { note: "C5", duration: 0.5 }, { note: "B4", duration: 1.0 },
            { note: "G4", duration: 0.35 }, { note: "G4", duration: 0.15 }, { note: "A4", duration: 0.5 }, { note: "G4", duration: 0.5 }, { note: "D5", duration: 0.5 }, { note: "C5", duration: 1.0 },
            { note: "G4", duration: 0.35 }, { note: "G4", duration: 0.15 }, { note: "G5", duration: 0.5 }, { note: "E5", duration: 0.5 }, { note: "C5", duration: 0.5 }, { note: "B4", duration: 0.5 }, { note: "A4", duration: 0.8 },
            { note: "F5", duration: 0.35 }, { note: "F5", duration: 0.15 }, { note: "E5", duration: 0.5 }, { note: "C5", duration: 0.5 }, { note: "D5", duration: 0.5 }, { note: "C5", duration: 1.2 }
        ];

        const freqMap = {
            "G4": 392.00, "A4": 440.00, "B4": 493.88, "C5": 523.25,
            "D5": 587.33, "E5": 659.25, "F5": 698.46, "G5": 783.99
        };

        let noteIdx = 0;

        function playNextNote() {
            if (!isPlayingAudio) return;

            const curr = notes[noteIdx];
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(freqMap[curr.note], audioCtx.currentTime);

            gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + curr.duration);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + curr.duration);

            noteIdx = (noteIdx + 1) % notes.length;
            synthInterval = setTimeout(playNextNote, curr.duration * 1000 + 100);
        }

        playNextNote();
    }

    function stopSynthMusic() {
        if (synthInterval) clearTimeout(synthInterval);
    }

    // ==========================================
    // 4. CANDLE BLOWING INTERACTION
    // ==========================================
    const candles = document.querySelectorAll(".candle");
    candles.forEach(candle => {
        candle.addEventListener("click", () => blowCandle(candle));
    });

    function blowCandle(candle) {
        if (!candle.classList.contains("out")) {
            candle.classList.add("out");
            candlesLit--;

            // Play gentle pop sound
            playBeepSound(600, 0.1);

            if (candlesLit <= 0) {
                document.getElementById("wish-status").innerHTML = "🎉 Yeay! Semua lilin berhasil ditiup! Semoga semua keinginanmu terwujud! 🌟✨";
                triggerConfettiBurst();
                playBeepSound(880, 0.3);
            }
        }
    }

    // Simple Audio Beep Helper
    function playBeepSound(freq, duration) {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.frequency.value = freq;
            gain.gain.value = 0.1;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + duration);
        } catch(e) {}
    }

    // ==========================================
    // 5. ENVELOPE INTERACTION
    // ==========================================
    const envelope = document.getElementById("envelope");
    envelope.addEventListener("click", () => {
        envelope.classList.toggle("open");
    });

    // ==========================================
    // 6. BALLOON POP MINIGAME
    // ==========================================
    function spawnInteractiveBalloons() {
        const arena = document.getElementById("balloon-arena");
        arena.innerHTML = "";
        poppedBalloons = 0;
        document.getElementById("pop-count").textContent = "0";
        document.getElementById("secret-reward").classList.add("hidden");

        const colors = ["#ff477e", "#ffb703", "#4cc9f0", "#7209b7", "#06d6a0"];

        for (let i = 0; i < totalBalloons; i++) {
            const balloon = document.createElement("div");
            balloon.className = "interactive-balloon";
            balloon.style.backgroundColor = colors[i % colors.length];
            balloon.style.left = `${15 + i * 18}%`;
            balloon.style.animationDelay = `${i * 0.3}s`;

            balloon.addEventListener("click", (e) => {
                e.stopPropagation();
                popBalloon(balloon);
            });

            arena.appendChild(balloon);
        }
    }

    function popBalloon(balloon) {
        if (balloon.style.display === "none") return;

        balloon.style.display = "none";
        poppedBalloons++;
        document.getElementById("pop-count").textContent = poppedBalloons;

        playBeepSound(400 + poppedBalloons * 100, 0.15);

        // Small Heart Explosion at Pop Location
        confetti({
            particleCount: 20,
            spread: 60,
            origin: { y: 0.8 }
        });

        if (poppedBalloons >= totalBalloons) {
            document.getElementById("secret-reward").classList.remove("hidden");
            triggerConfettiBurst();
        }
    }

    // ==========================================
    // 7. CONFETTI BURST
    // ==========================================
    function triggerConfettiBurst() {
        if (typeof confetti === "function") {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }
    }

    // ==========================================
    // 8. BACKGROUND PARTICLES & BALLOONS
    // ==========================================
    function setupCanvasParticles() {
        const canvas = document.getElementById("bg-canvas");
        const ctx = canvas.getContext("2d");

        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        window.addEventListener("resize", () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        const particles = Array.from({ length: 40 }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 2 + 1,
            color: `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.2})`,
            speedY: Math.random() * 0.5 + 0.1
        }));

        function animate() {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();

                p.y -= p.speedY;
                if (p.y < 0) {
                    p.y = height;
                    p.x = Math.random() * width;
                }
            });
            requestAnimationFrame(animate);
        }
        animate();
    }

    function generateBackgroundBalloons() {
        const container = document.getElementById("balloons-container");
        const colors = ["#ff477e", "#ffb703", "#4cc9f0", "#7209b7", "#ff99ac"];

        for (let i = 0; i < 12; i++) {
            const balloon = document.createElement("div");
            balloon.className = "bg-balloon";
            balloon.style.backgroundColor = colors[i % colors.length];
            balloon.style.left = `${Math.random() * 95}%`;
            balloon.style.animationDuration = `${12 + Math.random() * 10}s`;
            balloon.style.animationDelay = `${Math.random() * 5}s`;
            container.appendChild(balloon);
        }
    }

    // ==========================================
    // 9. LIGHTBOX & MODALS
    // ==========================================
    const lightboxModal = document.getElementById("lightbox-modal");
    const modalImg = document.getElementById("modal-img");
    const modalCaption = document.getElementById("modal-caption");
    const closeModal = document.querySelector(".close-modal");

    function openLightbox(src, caption) {
        modalImg.src = src;
        modalCaption.textContent = caption;
        lightboxModal.classList.remove("hidden");
    }

    closeModal.addEventListener("click", () => {
        lightboxModal.classList.add("hidden");
    });

    lightboxModal.addEventListener("click", (e) => {
        if (e.target === lightboxModal) {
            lightboxModal.classList.add("hidden");
        }
    });

    // EDIT MODAL CUSTOMIZATION
    const editModal = document.getElementById("edit-modal");
    const closeEditModal = document.querySelector(".close-edit-modal");
    const saveConfigBtn = document.getElementById("save-config-btn");

    let img1UploadedBase64 = "";
    let img2UploadedBase64 = "";

    const file1Input = document.getElementById("input-img-1-file");
    const file2Input = document.getElementById("input-img-2-file");

    if (file1Input) {
        file1Input.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (file) {
                document.getElementById("file-1-name").textContent = file.name;
                const reader = new FileReader();
                reader.onload = (event) => {
                    img1UploadedBase64 = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (file2Input) {
        file2Input.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (file) {
                document.getElementById("file-2-name").textContent = file.name;
                const reader = new FileReader();
                reader.onload = (event) => {
                    img2UploadedBase64 = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    editBtn.addEventListener("click", () => {
        editModal.classList.remove("hidden");
    });

    closeEditModal.addEventListener("click", () => {
        editModal.classList.add("hidden");
    });

    saveConfigBtn.addEventListener("click", () => {
        CONFIG.recipientName = document.getElementById("input-name").value || CONFIG.recipientName;
        CONFIG.age = document.getElementById("input-age").value || CONFIG.age;
        CONFIG.greetingTitle = document.getElementById("input-title").value || CONFIG.greetingTitle;
        CONFIG.subTitle = document.getElementById("input-subtitle").value || CONFIG.subTitle;
        CONFIG.letterMessage = document.getElementById("input-letter").value || CONFIG.letterMessage;

        const img1UrlInput = document.getElementById("input-img-1-url").value.trim();
        const img1CaptionInput = document.getElementById("input-img-1-caption").value.trim() || "Momen Spesial ✨";
        let finalImg1 = (CONFIG.gallery && CONFIG.gallery[0]) ? CONFIG.gallery[0].image : "";
        if (img1UploadedBase64) {
            finalImg1 = img1UploadedBase64;
        } else if (img1UrlInput) {
            finalImg1 = img1UrlInput;
        }

        const img2UrlInput = document.getElementById("input-img-2-url").value.trim();
        const img2CaptionInput = document.getElementById("input-img-2-caption").value.trim() || "Kue Ulang Tahun 🎂";
        let finalImg2 = (CONFIG.gallery && CONFIG.gallery[1]) ? CONFIG.gallery[1].image : "";
        if (img2UploadedBase64) {
            finalImg2 = img2UploadedBase64;
        } else if (img2UrlInput) {
            finalImg2 = img2UrlInput;
        }

        CONFIG.gallery = [
            { image: finalImg1, caption: img1CaptionInput },
            { image: finalImg2, caption: img2CaptionInput }
        ];

        // Simpan konfigurasi ke localStorage
        localStorage.setItem("hbd_config", JSON.stringify(CONFIG));

        initUIFromConfig();
        editModal.classList.add("hidden");
        triggerConfettiBurst();
    });
});
