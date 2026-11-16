/* ===========================
   HRGenX — custom.js (vanilla JS, no jQuery)
   =========================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ---- Dynamic year ---- */
  var yearEl = document.getElementById('displayYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Sticky nav: add .scrolled on scroll ---- */
  var header = document.querySelector('.site-header');
  if (header) {
    function onScroll() {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run on load
  }

  /* ---- Hamburger toggle ---- */
  var hamburger = document.querySelector('.hamburger');
  var mobileNav = document.querySelector('.mobile-nav');
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('open');
      mobileNav.classList.toggle('open');
    });
    // close when a link is clicked
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('open');
      });
    });
  }

  /* ---- Active nav link (matches current page filename) ---- */
  var page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(function (link) {
    var href = link.getAttribute('href') || '';
    if (href === page || (page === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    // fallback: just show everything
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---- Smooth close mobile nav on outside click ---- */
  document.addEventListener('click', function (e) {
    if (mobileNav && mobileNav.classList.contains('open')) {
      if (!header.contains(e.target)) {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('open');
      }
    }
  });

  /* ---- Continuous Infinite Testimonials Carousel ---- */
  (function initTestimonialsCarousel() {
    var track = document.getElementById('hrgTestimonialTrack');
    var outer = document.getElementById('hrgCarouselOuter');
    var prevBtn = document.getElementById('hrgTestimonialPrev');
    var nextBtn = document.getElementById('hrgTestimonialNext');
    var topPrevBtn = document.getElementById('hrgTestimonialTopPrev');
    var topNextBtn = document.getElementById('hrgTestimonialTopNext');

    if (!track || !outer) return;

    var isPaused = false;
    var isManualScrolling = false;
    var currentX = 0;
    var speed = 0.7; // pixels per frame for smooth continuous glide
    var singleSetWidth = 0;
    var cardStep = 0;
    var totalOriginalItems = 5;
    var animId = null;

    function recalcDimensions() {
      if (!track.children || track.children.length < 2) return;
      var first = track.children[0];
      var second = track.children[1];
      var step = second.offsetLeft - first.offsetLeft;
      if (step > 0) {
        cardStep = step;
      } else {
        cardStep = first.offsetWidth + 24;
      }
      singleSetWidth = cardStep * totalOriginalItems;
    }

    // Initial recalculations after layout and image settling
    recalcDimensions();
    setTimeout(recalcDimensions, 150);
    setTimeout(recalcDimensions, 600);

    window.addEventListener('resize', recalcDimensions, { passive: true });

    // Continuous GPU-accelerated requestAnimationFrame loop
    function loop() {
      if (!isPaused && !isManualScrolling) {
        currentX += speed;
        if (singleSetWidth > 0 && currentX >= singleSetWidth) {
          currentX -= singleSetWidth;
        }
        track.style.transform = 'translate3d(-' + currentX + 'px, 0, 0)';
      }
      animId = requestAnimationFrame(loop);
    }
    animId = requestAnimationFrame(loop);

    // Hover & touch pause / resume
    outer.addEventListener('mouseenter', function () { isPaused = true; });
    outer.addEventListener('mouseleave', function () { isPaused = false; });
    outer.addEventListener('touchstart', function () { isPaused = true; }, { passive: true });
    outer.addEventListener('touchend', function () { isPaused = false; }, { passive: true });

    // Smooth manual step with cubic ease-out
    function manualStep(direction) {
      if (isManualScrolling) return;
      if (cardStep <= 0) recalcDimensions();
      if (cardStep <= 0) return;

      isManualScrolling = true;
      var startX = currentX;
      var delta = direction * cardStep;
      var duration = 400; // ms
      var startTime = null;

      function animate(time) {
        if (!startTime) startTime = time;
        var elapsed = time - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var ease = 1 - Math.pow(1 - progress, 3); // cubic ease-out

        var nextX = startX + delta * ease;

        if (singleSetWidth > 0) {
          if (nextX >= singleSetWidth) {
            nextX -= singleSetWidth;
          } else if (nextX < 0) {
            nextX += singleSetWidth;
          }
        }

        currentX = nextX;
        track.style.transform = 'translate3d(-' + currentX + 'px, 0, 0)';

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          isManualScrolling = false;
        }
      }

      requestAnimationFrame(animate);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function (e) {
        e.preventDefault();
        manualStep(-1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function (e) {
        e.preventDefault();
        manualStep(1);
      });
    }
    if (topPrevBtn) {
      topPrevBtn.addEventListener('click', function (e) {
        e.preventDefault();
        manualStep(-1);
      });
    }
    if (topNextBtn) {
      topNextBtn.addEventListener('click', function (e) {
        e.preventDefault();
        manualStep(1);
      });
    }
  })();
});
