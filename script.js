document.addEventListener("DOMContentLoaded", () => {
    // 1. Custom Cursor Logic (Only visible on non-touch devices)
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    let isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    if (!isTouchDevice) {
        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;
            
            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;
            
            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 500, fill: "forwards" });
        });

        // Hover effect for links and buttons
        const hoverables = document.querySelectorAll('a, .magnetic-btn, .bento-card, .slider-handle');
        hoverables.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorOutline.style.width = '60px';
                cursorOutline.style.height = '60px';
                cursorOutline.style.backgroundColor = 'rgba(255, 146, 43, 0.2)'; // Var --secondary with opacity
                cursorOutline.style.borderColor = 'transparent';
                
                // Play tiny tech audio beep on Bento Card hover
                if(el.classList.contains('bento-card')) {
                   playTechHoverSound();
                }
            });
            el.addEventListener('mouseleave', () => {
                cursorOutline.style.width = '40px';
                cursorOutline.style.height = '40px';
                cursorOutline.style.backgroundColor = 'transparent';
                cursorOutline.style.borderColor = 'rgba(255, 255, 255, 0.5)';
            });
        });
    }

    // 2. Synthesize Premium Hover Sounds!
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;

    function initAudio() {
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    }
    
    // Initialize audio on first click anywhere
    document.body.addEventListener('click', initAudio, { once: true });

    function playTechHoverSound() {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.05);
        
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
    }

    // 3. Before/After Slider Interaction
    const baSlider = document.querySelector('.ba-slider');
    const imageBefore = document.querySelector('.image-before');
    const sliderHandle = document.querySelector('.slider-handle');
    
    let isDragging = false;

    baSlider.addEventListener('mousedown', () => isDragging = true);
    window.addEventListener('mouseup', () => isDragging = false);
    
    baSlider.addEventListener('mousemove', (e) => {
        if (!isDragging && e.type !== 'mousemove') return; // Only process mousemove if we want it completely snappy or just hover
        // Wait, let's make it responsive to pure mousemove inside the box for a premium feel without needing to click
        
        let rect = baSlider.getBoundingClientRect();
        let x = e.clientX - rect.left;
        
        // Clamp x to boundaries
        x = Math.max(0, Math.min(x, rect.width));
        let percent = (x / rect.width) * 100;
        
        imageBefore.style.width = `${percent}%`;
        sliderHandle.style.left = `${percent}%`;
    });

    // Touch support for slider
    baSlider.addEventListener('touchmove', (e) => {
        let rect = baSlider.getBoundingClientRect();
        let x = e.touches[0].clientX - rect.left;
        x = Math.max(0, Math.min(x, rect.width));
        let percent = (x / rect.width) * 100;
        imageBefore.style.width = `${percent}%`;
        sliderHandle.style.left = `${percent}%`;
    });

    // 4. GSAP ScrollTrigger Animations
    gsap.registerPlugin(ScrollTrigger);

    // Hero Entry Animation
    const heroTl = gsap.timeline();
    heroTl.fromTo(".fade-up", 
        { y: 30, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: "power3.out" }
    ).fromTo(".fade-up-text",
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, stagger: 0.1, ease: "expo.out" },
        "-=0.8"
    );

    // Parallax floating orbs
    gsap.to(".orb-1", {
        yPercent: 50,
        xPercent: 30,
        ease: "none",
        scrollTrigger: {
            trigger: "body",
            start: "top top",
            end: "bottom bottom",
            scrub: true
        }
    });

    // Bento Grid Reveal
    const bentoCards = document.querySelectorAll('.reveal');
    bentoCards.forEach((card, i) => {
        gsap.fromTo(card, 
            { y: 50, opacity: 0, scale: 0.95 },
            { 
                y: 0, 
                opacity: 1, 
                scale: 1, 
                duration: 0.8, 
                ease: "power2.out",
                scrollTrigger: {
                    trigger: card,
                    start: "top 85%", // Reveal when 85% of it enters viewport
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // Magnetic Button logic (attract to mouse)
    const magneticBtns = document.querySelectorAll('.magnetic-btn');
    magneticBtns.forEach(btn => {
        btn.addEventListener('mousemove', function(e) {
            const position = btn.getBoundingClientRect();
            const x = e.pageX - position.left - position.width / 2;
            const y = e.pageY - position.top - position.height / 2;
            
            gsap.to(btn, {
                x: x * 0.3,
                y: y * 0.3,
                duration: 0.5,
                ease: "power3.out"
            });
            gsap.to(btn.querySelector('.btn-text'), {
                x: x * 0.1,
                y: y * 0.1,
                duration: 0.5,
                ease: "power3.out"
            });
        });
        
        btn.addEventListener('mouseleave', function() {
            gsap.to(btn, {
                x: 0,
                y: 0,
                duration: 0.5,
                ease: "elastic.out(1, 0.3)"
            });
            gsap.to(btn.querySelector('.btn-text'), {
                x: 0,
                y: 0,
                duration: 0.5,
                ease: "elastic.out(1, 0.3)"
            });
        });
    });
});
