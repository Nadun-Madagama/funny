document.addEventListener("DOMContentLoaded", () => {
    // ---------------------------------------------------------------- //
    // 1. Loading Screen Logic
    // ---------------------------------------------------------------- //
    const loadingScreen = document.getElementById("loading-screen");
    const loadingPercent = document.getElementById("loading-percent");
    const mainContent = document.getElementById("main-content");

    let percent = 0;
    const interval = setInterval(() => {
        // Randomly increment percentage
        percent += Math.floor(Math.random() * 10) + 2;
        if (percent > 99) percent = 99;
        loadingPercent.innerText = percent;

        if (percent === 99) {
            clearInterval(interval);
            setTimeout(() => {
                loadingScreen.classList.add("fade-out");
                setTimeout(() => {
                    loadingScreen.classList.add("hidden");
                    mainContent.classList.remove("hidden");
                    // Ensure we are at the top when loaded
                    window.scrollTo(0, 0);
                }, 500);
            }, 800); // Hold at 99% briefly for suspense
        }
    }, 150);

    // ---------------------------------------------------------------- //
    // 2. Navigation & Scrolling Logic
    // ---------------------------------------------------------------- //
    const btnContinue = document.getElementById("btn-continue");
    const btnQuestion = document.getElementById("btn-question");

    btnContinue.addEventListener("click", () => {
        const invSection = document.getElementById("investigation");
        invSection.scrollIntoView({ behavior: 'smooth' });

        // Start typing animation once scrolled to section
        setTimeout(() => {
            startInvestigationAnimation();
        }, 500);
    });

    btnQuestion.addEventListener("click", () => {
        document.getElementById("question").scrollIntoView({ behavior: 'smooth' });
        playSuspenseMusic();
    });

    // ---------------------------------------------------------------- //
    // 3. Investigation Section Animation
    // ---------------------------------------------------------------- //
    let investigationStarted = false;
    function startInvestigationAnimation() {
        if (investigationStarted) return;
        investigationStarted = true;

        const lines = [
            document.getElementById("line1"),
            document.getElementById("line2"),
            document.getElementById("line3"),
            document.getElementById("line4")
        ];

        let delay = 300;
        lines.forEach((line) => {
            setTimeout(() => {
                line.classList.add("visible");
            }, delay);
            delay += 1500; // time between lines
        });

        // Show big text conclusion
        setTimeout(() => {
            const conclusion = document.getElementById("conclusion-text");
            conclusion.classList.remove("hidden");
            conclusion.classList.add("animate-pop-in");

            // Show counter 
            setTimeout(() => {
                document.getElementById("counter-container").classList.remove("hidden");
                document.getElementById("counter-container").classList.add("animate-pop-in");
                animateCounter();

                // Show proceed button
                setTimeout(() => {
                    const btnQ = document.getElementById("btn-question");
                    btnQ.classList.remove("hidden");
                    btnQ.classList.add("animate-pop-in");
                }, 1500);

            }, 1200);

        }, delay + 500);
    }

    function animateCounter() {
        const counterEl = document.getElementById("thought-counter");
        let count = 0;
        const target = 173; // The requested magic number
        const duration = 2000; // ms
        const steps = 60;
        const stepTime = duration / steps;
        const increment = target / steps;

        const timer = setInterval(() => {
            count += increment;
            if (count >= target) {
                count = target;
                clearInterval(timer);

                // Add a little pop effect when finished
                counterEl.style.transform = "scale(1.3)";
                setTimeout(() => { counterEl.style.transform = "scale(1)"; }, 200);
                counterEl.style.transition = "transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
            }
            counterEl.innerText = Math.floor(count);
        }, stepTime);
    }

    // ---------------------------------------------------------------- //
    // 4. Fake Dramatic Suspense Music (Web Audio API)
    // ---------------------------------------------------------------- //
    let audioCtx;
    function playSuspenseMusic() {
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume();

            // Generate a tense, low sweeping dramatic drone
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();

            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(120, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + 3);

            gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.4, audioCtx.currentTime + 1);
            gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 4);

            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 4);
        } catch (e) {
            console.log("Audio not supported or blocked");
        }
    }

    // ---------------------------------------------------------------- //
    // 5. NO Button Logic
    // ---------------------------------------------------------------- //
    const noBtn = document.getElementById("btn-no");
    const errorPopup = document.getElementById("error-popup");
    const closePopup = document.getElementById("close-popup");
    const noTexts = [
        "Are you sure?",
        "Think again.",
        "That's illegal.",
        "Try again.",
        "Umm... no.",
        "Not an option!",
        "Error 404: Logic Not Found"
    ];

    let hoverCount = 0;

    noBtn.addEventListener("mouseover", () => {
        hoverCount++;

        // Remove button from flex flow so it jumps around the viewport safely
        noBtn.style.position = 'fixed';

        const btnWidth = noBtn.offsetWidth || 150;
        const btnHeight = noBtn.offsetHeight || 60;

        // Keep within safe screen boundaries
        const maxX = window.innerWidth - btnWidth - 20;
        const maxY = window.innerHeight - btnHeight - 20;

        const randomX = Math.max(20, Math.random() * maxX);
        const randomY = Math.max(20, Math.random() * maxY);

        noBtn.style.left = randomX + 'px';
        noBtn.style.top = randomY + 'px';

        // Make it slightly smaller up to a limit
        const currentScale = Math.max(0.6, 1 - (hoverCount * 0.05));
        noBtn.style.transform = `scale(${currentScale})`;

        // Change text playfully
        noBtn.innerText = noTexts[Math.floor(Math.random() * noTexts.length)];
    });

    noBtn.addEventListener("click", () => {
        // If they bypass hover (e.g. via keyboard focus or touch)
        errorPopup.classList.remove("hidden");
    });

    closePopup.addEventListener("click", () => {
        errorPopup.classList.add("hidden");
    });

    // ---------------------------------------------------------------- //
    // 6. YES Button & Confetti/Celebration Logic
    // ---------------------------------------------------------------- //
    const yesBtn = document.getElementById("btn-yes");
    const celebrationScreen = document.getElementById("celebration-screen");
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");

    yesBtn.addEventListener("click", () => {
        // Hide scrollbars completely to prevent jitter during celebration
        document.body.style.overflow = "hidden";
        celebrationScreen.classList.remove("hidden");

        playSuccessSound();
        startConfetti();
    });

    function playSuccessSound() {
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            // "Level up" sound chord progression
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
            osc.frequency.setValueAtTime(554.37, audioCtx.currentTime + 0.15); // C#5
            osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.3); // E5
            osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.45); // A5

            gain.gain.setValueAtTime(0, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.5);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + 1.5);
        } catch (e) { }
    }

    // Confetti implementation
    let particles = [];
    const colors = ['#FF4D6D', '#FF758F', '#FFB3C6', '#FFE5EC', '#ffffff', '#C9184A'];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);

    function startConfetti() {
        resizeCanvas();
        particles = [];
        for (let i = 0; i < 200; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height, // Starts falling from above
                radius: Math.random() * 6 + 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                speedX: Math.random() * 4 - 2,
                speedY: Math.random() * 3 + 4,
                tilt: Math.random() * 10 - 5
            });
        }
        requestAnimationFrame(updateConfetti);
    }

    function updateConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let active = false;
        particles.forEach(p => {
            p.y += p.speedY;
            p.x += Math.sin(p.tilt) * 2; // subtle sway

            if (p.y < canvas.height) active = true;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
        });

        // Loop animation indefinitely
        if (active) {
            requestAnimationFrame(updateConfetti);
        } else {
            // Once all pass bottom, generate new ones
            startConfetti();
        }
    }
});
