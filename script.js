// --- CONFIGURATION ---
const STAR_COUNT = 5000;
const HEART_COLOR = 0xFF4D6D;
const LETTER_TEXT = "To my dearest,\n\nFrom the moment you entered my life, colors became brighter, laughs became louder, and my heart found its home. Thank you for being my rock, my joy, and my best friend.\n\nI love you more than words can say.";
const START_DATE = new Date("2023-02-14"); // Example date, user can change this

// --- THREE.JS SETUP ---
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.002);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.getElementById('canvas-container').appendChild(renderer.domElement);

// --- FIREFLIES ---
const fireflyContainer = document.getElementById('fireflies');
for (let i = 0; i < 30; i++) {
    const div = document.createElement('div');
    div.classList.add('firefly');
    div.style.left = Math.random() * 100 + 'vw';
    div.style.animationDuration = (Math.random() * 10 + 10) + 's';
    div.style.animationDelay = (Math.random() * 5) + 's';
    fireflyContainer.appendChild(div);
}

// --- OBJECTS ---

// Stars with Colors
const starGeometry = new THREE.BufferGeometry();
const starPos = new Float32Array(STAR_COUNT * 3);
const starColors = new Float32Array(STAR_COUNT * 3);

for (let i = 0; i < STAR_COUNT; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 100;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 100;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 100;

    // Random Colors (Pink, Blue, White)
    const colorType = Math.random();
    if (colorType > 0.8) { // Pink
        starColors[i * 3] = 1; starColors[i * 3 + 1] = 0.3; starColors[i * 3 + 2] = 0.4;
    } else if (colorType > 0.6) { // Blue
        starColors[i * 3] = 0.3; starColors[i * 3 + 1] = 0.3; starColors[i * 3 + 2] = 1;
    } else { // White
        starColors[i * 3] = 1; starColors[i * 3 + 1] = 1; starColors[i * 3 + 2] = 1;
    }
}
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

const starMaterial = new THREE.PointsMaterial({
    size: 0.1,
    vertexColors: true,
    transparent: true,
    opacity: 0.8
});
const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

// Heart Particles
const heartGeometry = new THREE.BufferGeometry();
const heartParticles = 2000;
const heartPos = [];
for (let i = 0; i < heartParticles; i++) {
    const t = Math.PI - 2 * Math.PI * Math.random();
    const u = 2 * Math.PI * Math.random();
    let x = 16 * Math.pow(Math.sin(t), 3);
    let y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    let z = (Math.random() - 0.5) * 5; // Volume
    // Scale down
    x *= 0.1; y *= 0.1; z *= 0.1;
    heartPos.push(x, y, z);
}
heartGeometry.setAttribute('position', new THREE.Float32BufferAttribute(heartPos, 3));
const heartMaterial = new THREE.PointsMaterial({ color: HEART_COLOR, size: 0.05, opacity: 0.8, transparent: true, blending: THREE.AdditiveBlending });
const heartMesh = new THREE.Points(heartGeometry, heartMaterial);
heartMesh.scale.set(3, 3, 3);
heartMesh.position.set(0, 0, -20); // Start far away
scene.add(heartMesh);

// --- AUDIO ANALYSER ---
let analyser, dataArray;
function setupAudio() {
    const music = document.getElementById('bg-music');
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtx.createMediaElementSource(music);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    dataArray = new Uint8Array(analyser.frequencyBinCount);
}

// --- ANIMATION LOOP ---
camera.position.z = 5;

function animate() {
    requestAnimationFrame(animate);
    stars.rotation.y += 0.0005;
    heartMesh.rotation.y += 0.002;

    // Audio Reactivity
    if (analyser) {
        analyser.getByteFrequencyData(dataArray);
        const bass = dataArray[0] / 255; // Low frequency (0-1)
        const trebel = dataArray[50] / 255;

        // Heart beats to bass
        const scale = 3 + bass * 1.5;
        heartMesh.scale.setScalar(scale);

        // Stars twinkle/move to treble
        stars.rotation.x += trebel * 0.001;
    } else {
        // Fallback Pulse
        const time = Date.now() * 0.001;
        heartMesh.scale.setScalar(3 + Math.sin(time * 3) * 0.2);
    }

    renderer.render(scene, camera);
}
animate();

// --- CURSOR & UI LOGIC ---

// Custom Cursor
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');

window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;

    // Dot follows instantly
    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;

    // Outline follows with slight delay (animation in CSS keyframes or just standard transition)
    cursorOutline.animate({
        left: `${posX}px`,
        top: `${posY}px`
    }, { duration: 500, fill: "forwards" });
});

// Interactive Elements Hover
const interactables = document.querySelectorAll('button, .glass-card');
interactables.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorOutline.style.width = '60px';
        cursorOutline.style.height = '60px';
        cursorOutline.style.backgroundColor = 'rgba(255, 77, 109, 0.1)';
    });
    el.addEventListener('mouseleave', () => {
        cursorOutline.style.width = '40px';
        cursorOutline.style.height = '40px';
        cursorOutline.style.backgroundColor = 'transparent';
    });
});

// 3D Tilt Effect for Glass Cards
document.querySelectorAll('.glass-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -10; // Max 10deg rotation
        const rotateY = ((x - centerX) / centerX) * 10;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
    });
});

// --- SCROLL INTERACTIONS (GSAP) ---
gsap.registerPlugin(ScrollTrigger);

// Initial Camera Movement (Fly through stars)
gsap.to(camera.position, {
    z: -10,
    scrollTrigger: {
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 1
    }
});

// Bring Heart Closer at the end
gsap.to(heartMesh.position, {
    z: -5,
    y: 0,
    scrollTrigger: {
        trigger: "#question",
        start: "top bottom",
        end: "center center",
        scrub: 1
    }
});

// Reveal Sections
document.querySelectorAll('.section').forEach(sec => {
    gsap.to(sec, {
        scrollTrigger: {
            trigger: sec,
            start: "top 70%",
            end: "top 30%",
            onEnter: () => sec.classList.add('visible'),
            onLeaveBack: () => sec.classList.remove('visible')
        }
    });
});

// --- UI LOGIC ---

// Typewriter
let typed = false;
ScrollTrigger.create({
    trigger: "#letter",
    start: "top 60%",
    onEnter: () => {
        if (!typed) {
            typed = true;
            typeWriter(0);
        }
    }
});

function typeWriter(i) {
    if (i < LETTER_TEXT.length) {
        const char = LETTER_TEXT.charAt(i);
        document.getElementById("typewriter-text").innerHTML += char === '\n' ? '<br>' : char;
        setTimeout(() => typeWriter(i + 1), 30);
    }
}

// Smart "No" Button Logic
const noBtn = document.getElementById('no-btn');
const noTexts = ["Are you sure?", "Really?", "Think again!", "Last chance!", "Just click Yes!", "Don't do it!", "I'm sad 😢", "Please?"];
let textIndex = 0;

function moveNoButton(e) {
    if (!noBtn) return;

    // Get button dimensions
    const btnRect = noBtn.getBoundingClientRect();
    const btnWidth = btnRect.width || 100; // Default if hidden
    const btnHeight = btnRect.height || 40;

    // Available space
    const maxX = window.innerWidth - btnWidth - 40; // 20px padding
    const maxY = window.innerHeight - btnHeight - 40;

    // Generate random position
    const randomX = Math.random() * maxX;
    const randomY = Math.random() * maxY;

    // We use fixed positioning to move it absolutely on screen
    noBtn.style.position = 'fixed';
    noBtn.style.left = '0';
    noBtn.style.top = '0';
    noBtn.style.transform = `translate(${Math.max(20, randomX)}px, ${Math.max(20, randomY)}px)`;

    // Change text - Ensure array bounds
    if (noTexts && noTexts.length > 0) {
        noBtn.innerText = noTexts[textIndex];
        textIndex = (textIndex + 1) % noTexts.length;
    }

    // Scale down slightly to make it harder
    noBtn.style.transition = "all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
}

noBtn.addEventListener('mouseover', moveNoButton);
noBtn.addEventListener('click', (e) => { e.preventDefault(); moveNoButton(); });
noBtn.addEventListener('touchstart', (e) => { e.preventDefault(); moveNoButton(); });

window.handleYes = function () {
    const music = document.getElementById('bg-music');
    if (music.paused) music.play().catch(e => console.log(e));

    // Hide question
    gsap.to('#question', {
        opacity: 0, duration: 0.5, onComplete: () => {
            document.getElementById('question').style.display = 'none';
            const finale = document.getElementById('finale');
            finale.classList.remove('hidden');
            finale.style.display = 'flex';
            gsap.to(finale, { opacity: 1, duration: 1 });

            // Fireworks using canvas-confetti
            startConfetti();
        }
    });
};

function startConfetti() {
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function random(min, max) { return Math.random() * (max - min) + min; }

    const interval = setInterval(function () {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: random(0.1, 0.3), y: Math.random() - 0.2 } }));
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: random(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
}

// Music Logic
window.startJourney = function () {
    const music = document.getElementById('bg-music');
    music.volume = 0.5;
    music.play().then(() => {
        console.log("Music playing");
    }).catch(e => {
        console.log("User interaction needed for audio");
    });

    // Smooth scroll
    document.getElementById('section-2').scrollIntoView({ behavior: 'smooth' });
};

// Enhanced Timer Logic
function updateTimer() {
    const now = new Date();
    const diff = now - START_DATE;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    document.getElementById('timer-container').innerHTML = `
        <div class="text-center">
            <div class="text-2xl md:text-5xl font-bold text-pink-500 bg-white/10 backdrop-blur-md rounded-lg p-3 md:p-4 border border-white/20 shadow-lg min-w-[60px] md:min-w-[100px]">${days}</div>
            <div class="text-[10px] md:text-sm tracking-widest mt-2 uppercase opacity-80">Days</div>
        </div>
        <div class="text-center">
            <div class="text-2xl md:text-5xl font-bold text-purple-400 bg-white/10 backdrop-blur-md rounded-lg p-3 md:p-4 border border-white/20 shadow-lg min-w-[60px] md:min-w-[100px]">${hours}</div>
            <div class="text-[10px] md:text-sm tracking-widest mt-2 uppercase opacity-80">Hours</div>
        </div>
        <div class="text-center">
            <div class="text-2xl md:text-5xl font-bold text-pink-400 bg-white/10 backdrop-blur-md rounded-lg p-3 md:p-4 border border-white/20 shadow-lg min-w-[60px] md:min-w-[100px]">${minutes}</div>
            <div class="text-[10px] md:text-sm tracking-widest mt-2 uppercase opacity-80">Mins</div>
        </div>
        <div class="text-center">
            <div class="text-2xl md:text-5xl font-bold text-red-400 bg-white/10 backdrop-blur-md rounded-lg p-3 md:p-4 border border-white/20 shadow-lg min-w-[60px] md:min-w-[100px]">${seconds}</div>
            <div class="text-[10px] md:text-sm tracking-widest mt-2 uppercase opacity-80">Secs</div>
        </div>
    `;
}
setInterval(updateTimer, 1000);
updateTimer();

// Navigation Active State Logic
const navItems = document.querySelectorAll('.nav-item');
const sectionsNav = document.querySelectorAll('section');

window.addEventListener('scroll', () => {
    let current = '';
    sectionsNav.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - sectionHeight / 3)) {
            current = section.getAttribute('id');
        }
    });

    navItems.forEach(a => {
        a.classList.remove('active');
        if (a.getAttribute('href').includes(current)) {
            a.classList.add('active');
        }
    });
});

window.toggleMusic = function () {
    const music = document.getElementById('bg-music');
    if (music.paused) music.play();
    else music.pause();
};

// Loader & Entry
window.enterExperience = function () {
    const loader = document.getElementById('loading-screen');
    const music = document.getElementById('bg-music');

    // Play music on click (user interaction)
    setupAudio(); // Initialize Audio Context
    if (analyser && analyser.context.state === 'suspended') {
        analyser.context.resume();
    }
    music.volume = 0.5;
    music.play().then(() => {
        console.log("Audio started successfully");
    }).catch(e => console.log("Audio play failed: ", e));

    // Fade out loader
    gsap.to(loader, {
        opacity: 0,
        duration: 0.5,
        onComplete: () => {
            loader.style.display = 'none';
            // Start Name Reveal
            const nameReveal = document.getElementById('name-reveal');
            const nameText = document.getElementById('name-text');
            nameReveal.classList.remove('hidden');
            nameReveal.style.opacity = 1;

            gsap.fromTo(nameText,
                { scale: 0.5, opacity: 0 },
                { scale: 1, opacity: 1, duration: 2, ease: "power4.out" }
            );

            gsap.to(nameReveal, {
                opacity: 0,
                delay: 2.5,
                duration: 1.5,
                onComplete: () => {
                    nameReveal.style.display = 'none';
                    ScrollTrigger.refresh();
                }
            });
        }
    });
};

/* Removed window.onload auto-fade */
// window.onload = () => { ... } is replaced by enterExperience logic


// Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
