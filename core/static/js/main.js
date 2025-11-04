document.addEventListener('DOMContentLoaded', () => {

  const observers = [];

  const cleanupObservers = () => {
    observers.forEach(observer => observer.disconnect());
  };

  const initScrollReveal = () => {
    const animatedElements = document.querySelectorAll('[data-animate]');
    if (animatedElements.length === 0) return;

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    animatedElements.forEach(el => observer.observe(el));
    observers.push(observer);
  };

  const initCounters = () => {
    const counters = document.querySelectorAll('.stat__num[data-to]');
    if (counters.length === 0) return;

    const animateCount = (el) => {
      const from = parseInt(el.dataset.from || 0, 10);
      const to = parseInt(el.dataset.to, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1500;
      let startTime = null;

      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const current = Math.floor(progress * (to - from) + from);
        el.textContent = current.toLocaleString('ru-RU') + suffix;
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
    observers.push(observer);
  };

  const initTiltEffect = () => {
    const tiltElements = document.querySelectorAll('.tilt');
    if (tiltElements.length === 0) return;

    tiltElements.forEach(tilt => {
      tilt.addEventListener('mousemove', (e) => {
        const rect = tilt.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const { width, height } = rect;
        const rotateX = (y / height - 0.5) * -14;
        const rotateY = (x / width - 0.5) * 14;
        tilt.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      tilt.addEventListener('mouseleave', () => {
        tilt.style.transform = 'rotateX(0) rotateY(0)';
      });
    });
  };

  const initMarqueeRail = () => {
    const wrappers = document.querySelectorAll('.reviews-rail-wrapper');
    if (wrappers.length === 0) return;

    wrappers.forEach(wrapper => {
      const rail = wrapper.querySelector('.reviews-rail');
      if (!rail) return;

      let speed = 0.5;
      const mobileSpeed = 0.35;
      let position = 0;
      let rafId = null;
      let isPaused = false;

      const originalContent = Array.from(rail.children);
      if (originalContent.length === 0) return;

      const cloneContent = () => {
        let railWidth = rail.scrollWidth;
        const wrapperWidth = wrapper.offsetWidth;
        let cloneCount = 1;

        while (railWidth < wrapperWidth * 3) {
          originalContent.forEach(item => {
            rail.appendChild(item.cloneNode(true));
          });
          railWidth = rail.scrollWidth;
          cloneCount++;
          if (cloneCount > 10) break;
        }
      };

      const setSpeed = () => {
        speed = window.innerWidth <= 480 ? mobileSpeed : 0.5;
      };

      const animate = () => {
        if (!isPaused) {
          position -= speed;
          if (position < -rail.scrollWidth / 2) {
            position = 0;
          }
          rail.style.transform = `translateX(${position}px)`;
        }
        rafId = requestAnimationFrame(animate);
      };

      cloneContent();
      setSpeed();
      window.addEventListener('resize', () => {
        setSpeed();
      });

      wrapper.addEventListener('mouseenter', () => isPaused = true);
      wrapper.addEventListener('mouseleave', () => isPaused = false);

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      rafId = requestAnimationFrame(animate);
    });
  };

  const initReviewSlider = () => {
    const carousel = document.getElementById('revCarousel');
    if (!carousel) return;

    const track = carousel.querySelector('.reviews3');
    const dotsContainer = carousel.querySelector('.rev-nav');
    if (!track || !dotsContainer) return;

    const items = track.querySelectorAll('.review-card');
    if (items.length === 0) return;

    let idx = 0;
    let itemsToShow = 3;
    let totalItems = items.length;
    let autoPlayTimer = null;

    const updateItemsToShow = () => {
      if (window.innerWidth <= 640) itemsToShow = 1;
      else if (window.innerWidth <= 980) itemsToShow = 2;
      else itemsToShow = 3;
    };

    const setupDots = () => {
      dotsContainer.innerHTML = '';
      const dotCount = Math.ceil(totalItems / itemsToShow);
      for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('button');
        dot.classList.add('rev-dot');
        dot.addEventListener('click', () => show(i));
        dotsContainer.appendChild(dot);
      }
    };

    const show = (newIdx) => {
      const dotCount = Math.ceil(totalItems / itemsToShow);
      if (newIdx < 0) idx = dotCount - 1;
      else if (newIdx >= dotCount) idx = 0;
      else idx = newIdx;

      const offset = (idx * (100 / dotCount)) * (dotCount / itemsToShow);
      track.style.transform = `translateX(-${offset}%)`;

      const allDots = dotsContainer.querySelectorAll('.rev-dot');
      allDots.forEach(d => d.classList.remove('active'));
      if (allDots[idx]) {
        allDots[idx].classList.add('active');
      }
    };

    const setupSlider = () => {
      updateItemsToShow();
      setupDots();
      show(idx);
    };

    const startAutoplay = () => {
      if (autoPlayTimer) clearInterval(autoPlayTimer);
      autoPlayTimer = setInterval(() => show(idx + 1), 4000);
    };

    const stopAutoplay = () => {
      clearInterval(autoPlayTimer);
    };

    window.addEventListener('resize', setupSlider);
    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setupSlider();
      return;
    }

    setupSlider();
    startAutoplay();
  };

  const initFab = () => {
    const fab = document.querySelector('.fab');
    const toggle = document.querySelector('.fab__toggle');
    if (!fab || !toggle) return;

    toggle.addEventListener('click', () => {
      fab.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (!fab.contains(e.target)) {
        fab.classList.remove('open');
      }
    });
  };

  const initModals = () => {
    const triggers = document.querySelectorAll('[data-modal-toggle]');
    const closers = document.querySelectorAll('[data-modal-close]');

    triggers.forEach(trigger => {
      trigger.addEventListener('click', () => {
        const targetId = trigger.dataset.modalToggle;
        const modal = document.getElementById(targetId);
        if (modal) {
          modal.classList.add('open');
        }
      });
    });

    closers.forEach(closer => {
      closer.addEventListener('click', () => {
        const modal = closer.closest('.modal-backdrop');
        if (modal) {
          modal.classList.remove('open');
        }
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('open');
        }
      });
    });
  };

  const initNavToggle = () => {
      const toggle = document.querySelector('.nav-toggle');
      const navLinks = document.querySelector('.nav__links');
      if(!toggle || !navLinks) return;

  };

  cleanupObservers();
  initScrollReveal();
  initCounters();
  initTiltEffect();
  initMarqueeRail();
  initReviewSlider();
  initFab();
  initModals();

});
