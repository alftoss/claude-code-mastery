/* ============================================
   개발자 웹 이력서 - JavaScript
   ============================================ */

// DOM이 완전히 로드된 후 실행
document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileMenu();
    initSmoothScroll();
    initScrollAnimations();
    initHeaderScroll();
    initMouseGlow();
});

/* ============================================
   1. 테마 토글 (다크/라이트 모드)
   ============================================ */
function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;

    if (!themeToggle) return;

    // 저장된 테마 또는 시스템 설정 확인
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // 초기 테마 설정 (기본: 다크 모드)
    if (savedTheme) {
        html.setAttribute('data-theme', savedTheme);
    } else if (!prefersDark) {
        // 시스템이 라이트 모드인 경우에만 라이트 적용, 그 외에는 다크 유지
        html.setAttribute('data-theme', 'light');
    }
    // 다크 모드가 기본이므로 data-theme 속성이 없으면 다크 모드

    // 아이콘 상태 업데이트
    updateThemeIcon();

    // 토글 버튼 클릭 이벤트
    themeToggle.addEventListener('click', () => {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? null : 'light';

        if (newTheme) {
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        } else {
            html.removeAttribute('data-theme');
            localStorage.setItem('theme', 'dark');
        }

        updateThemeIcon();

        // 테마 변경 애니메이션
        document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    });

    // 시스템 테마 변경 감지
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
            if (e.matches) {
                html.removeAttribute('data-theme');
            } else {
                html.setAttribute('data-theme', 'light');
            }
            updateThemeIcon();
        }
    });

    function updateThemeIcon() {
        const isDark = !html.getAttribute('data-theme') || html.getAttribute('data-theme') === 'dark';
        const sunIcon = themeToggle.querySelector('.icon-sun');
        const moonIcon = themeToggle.querySelector('.icon-moon');

        if (sunIcon && moonIcon) {
            sunIcon.style.display = isDark ? 'block' : 'none';
            moonIcon.style.display = isDark ? 'none' : 'block';
        }
    }
}

/* ============================================
   2. 모바일 메뉴 토글
   ============================================ */
function initMobileMenu() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav__link');

    if (!navToggle || !navMenu) return;

    // 햄버거 메뉴 클릭 시 메뉴 토글
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');

        // 접근성: aria 속성 업데이트
        const isOpen = navMenu.classList.contains('active');
        navToggle.setAttribute('aria-expanded', isOpen);
        navToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');

        // 메뉴 열릴 때 스크롤 방지
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // 메뉴 링크 클릭 시 메뉴 닫기
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // 메뉴 외부 클릭 시 메뉴 닫기
    document.addEventListener('click', (e) => {
        if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // ESC 키로 메뉴 닫기
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

/* ============================================
   3. 스무스 스크롤
   ============================================ */
function initSmoothScroll() {
    // 앵커 링크에 스무스 스크롤 적용
    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');

            // '#'만 있는 경우 무시
            if (href === '#') return;

            const target = document.querySelector(href);

            if (target) {
                e.preventDefault();

                // 헤더 높이를 고려한 스크롤 위치 계산
                const header = document.querySelector('.header');
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = target.offsetTop - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/* ============================================
   4. 스크롤 애니메이션 (Intersection Observer)
   ============================================ */
function initScrollAnimations() {
    // 애니메이션 적용할 요소들 선택
    const animateElements = document.querySelectorAll(
        '.section__title, .skills__category, .timeline__item, .project-card, .about__content, .contact__content, .contact__item'
    );

    if (animateElements.length === 0) return;

    // 초기 상태: 보이지 않음
    animateElements.forEach(el => {
        el.classList.add('animate-on-scroll');
    });

    // Intersection Observer 설정
    const observerOptions = {
        root: null,           // 뷰포트 기준
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1        // 10% 보일 때 트리거
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // 요소가 뷰포트에 들어오면 애니메이션 실행
                entry.target.classList.add('visible');

                // 한 번 실행 후 관찰 중지 (성능 최적화)
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // 각 요소 관찰 시작
    animateElements.forEach(el => observer.observe(el));
}

/* ============================================
   5. 헤더 스크롤 효과
   ============================================ */
function initHeaderScroll() {
    const header = document.querySelector('.header');

    if (!header) return;

    let lastScrollY = 0;

    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;

        // 스크롤 다운 시 헤더 스타일 변경
        if (currentScrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        lastScrollY = currentScrollY;
    }, { passive: true }); // 스크롤 성능 최적화
}

/* ============================================
   6. 마우스 글로우 효과
   ============================================ */
function initMouseGlow() {
    // 마우스 위치에 따른 그라데이션 효과
    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;

        document.body.style.setProperty('--mouse-x', `${x}%`);
        document.body.style.setProperty('--mouse-y', `${y}%`);
    }, { passive: true });
}

/* ============================================
   7. 타이핑 애니메이션 (옵션)
   ============================================ */
function initTypingAnimation() {
    const subtitle = document.querySelector('.hero__subtitle');
    if (!subtitle) return;

    const text = subtitle.textContent;
    subtitle.textContent = '';
    subtitle.style.borderRight = '2px solid var(--color-primary)';

    let i = 0;
    const typeSpeed = 100;

    function type() {
        if (i < text.length) {
            subtitle.textContent += text.charAt(i);
            i++;
            setTimeout(type, typeSpeed);
        } else {
            // 타이핑 완료 후 커서 깜빡임
            setTimeout(() => {
                subtitle.style.borderRight = 'none';
            }, 1000);
        }
    }

    // 약간의 딜레이 후 시작
    setTimeout(type, 500);
}
