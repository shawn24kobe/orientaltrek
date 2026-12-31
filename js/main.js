// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('active');
        menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
    }));
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-container')) {
            navLinks.classList.remove('active');
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

// Hero slider (supports legacy .slides/.slide and new .hero-slide)
const slides = document.querySelector('.slides');
const slideItems = document.querySelectorAll('.slide');
const prevBtn = document.querySelector('.slide-btn.prev, [data-slide="prev"]');
const nextBtn = document.querySelector('.slide-btn.next, [data-slide="next"]');
let currentIndex = 0;
let startX = 0;
let isDragging = false;
let autoTimer = null;

const heroSlides = document.querySelectorAll('.hero-slide');
const useFade = heroSlides.length > 0 && !slides;

const updateSlide = () => {
    if (slides) slides.style.transform = `translateX(-${currentIndex * 100}%)`;
    if (useFade) heroSlides.forEach((s, i) => s.classList.toggle('active', i === currentIndex));
    const dots = document.querySelectorAll('.hero-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
};

const count = useFade ? heroSlides.length : slideItems.length;
const showPrev = () => { if (!count) return; currentIndex = (currentIndex - 1 + count) % count; updateSlide(); resetAuto(); };
const showNext = () => { if (!count) return; currentIndex = (currentIndex + 1) % count; updateSlide(); resetAuto(); };

if (prevBtn) prevBtn.addEventListener('click', showPrev);
if (nextBtn) nextBtn.addEventListener('click', showNext);

document.querySelectorAll('.hero-dot').forEach((dot, i) => {
    dot.addEventListener('click', () => { currentIndex = i; updateSlide(); resetAuto(); });
});

const sliderRoot = document.querySelector('.hero-slider, .hero');
if (sliderRoot) {
    sliderRoot.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; isDragging = true; }, {passive:true});
    sliderRoot.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const diff = e.touches[0].clientX - startX;
        if (Math.abs(diff) > 50) { diff > 0 ? showPrev() : showNext(); isDragging = false; }
    }, {passive:true});
    sliderRoot.addEventListener('touchend', () => { isDragging = false; });
}

function resetAuto(){
    if (autoTimer) clearInterval(autoTimer);
    if (count > 1) autoTimer = setInterval(() => { currentIndex = (currentIndex + 1) % count; updateSlide(); }, 5000);
}
if (count > 1) { updateSlide(); resetAuto(); }

// Header shrink on scroll
const header = document.querySelector('.site-header');
const onScroll = () => { if (header) header.classList.toggle('scrolled', window.scrollY > 10); };
window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

// Inquiry form submission via FormSubmit.co AJAX
const inquiryForm = document.getElementById('inquiry-form');
if (inquiryForm) {
    const statusEl = document.getElementById('form-status');
    const submitBtn = document.getElementById('submit-btn');
    const endpoint = inquiryForm.getAttribute('action').replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/');
    inquiryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }
        if (statusEl) { statusEl.className = 'form-status'; statusEl.textContent = ''; }
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: new FormData(inquiryForm)
            });
            const data = await response.json();
            if (response.ok && String(data.success) === 'true') {
                if (statusEl) { statusEl.className = 'form-status success'; statusEl.textContent = 'Thank you! Your inquiry has been sent. We will reply soon.'; }
                inquiryForm.reset();
            } else {
                throw new Error(data.message || 'Submission failed');
            }
        } catch (err) {
            if (statusEl) { statusEl.className = 'form-status error'; statusEl.textContent = 'Could not send your message. Please try WhatsApp or email us directly.'; }
        } finally {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Inquiry'; }
        }
    });
}
