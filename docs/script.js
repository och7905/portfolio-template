/* ==========================================================================
   포트폴리오 기본 인터랙션 스크립트 (순수 JavaScript)
   1. 다크 모드 / 라이트 모드 전환 및 localStorage 저장
   2. 모바일 메뉴 열기 / 닫기
   3. 상단 내비게이션 클릭 시 부드러운 스크롤 이동
   ========================================================================== */
(() => {
  const THEME_STORAGE_KEY = 'portfolio-theme-mode';
  const root = document.documentElement;
  const themeToggleBtn = document.querySelector('[data-theme-toggle]');
  const themeLabel = document.querySelector('[data-theme-label]');
  const menuToggleBtn = document.querySelector('[data-menu-toggle]');
  const navList = document.querySelector('[data-nav-list]');
  const navLinks = document.querySelectorAll('.nav-link');

  /**
   * 현재 적용된 모드가 다크 모드인지 판별합니다.
   * 사용자가 직접 누른 값(data-mode)이 없으면 운영체제 기본 설정을 따릅니다.
   */
  function getActiveMode() {
    const explicitMode = root.dataset.mode;
    if (explicitMode === 'dark' || explicitMode === 'light') {
      return explicitMode;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  /**
   * 테마 전환 버튼의 텍스트와 접근성 상태(aria-pressed)를 동기화합니다.
   */
  function syncThemeButton(mode) {
    if (!themeToggleBtn) return;
    const isDark = mode === 'dark';
    themeToggleBtn.setAttribute('aria-pressed', String(isDark));
    themeToggleBtn.setAttribute(
      'aria-label',
      isDark ? '라이트 모드로 전환' : '다크 모드로 전환'
    );
    if (themeLabel) {
      themeLabel.textContent = isDark ? '라이트 모드' : '다크 모드';
    }
  }

  /**
   * 테마를 변경하고 localStorage에 저장합니다.
   */
  function applyTheme(mode) {
    root.dataset.mode = mode;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      /* 파일 직접 열기(file://) 환경 등에서 스토리지 제한 시 무시 */
    }
    syncThemeButton(mode);
  }

  syncThemeButton(getActiveMode());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextMode = getActiveMode() === 'dark' ? 'light' : 'dark';
      applyTheme(nextMode);
    });
  }

  /**
   * 모바일 내비게이션 메뉴를 열고 닫습니다.
   */
  function closeMobileMenu() {
    if (!menuToggleBtn || !navList) return;
    navList.classList.remove('is-open');
    menuToggleBtn.setAttribute('aria-expanded', 'false');
    menuToggleBtn.setAttribute('aria-label', '메뉴 열기');
  }

  if (menuToggleBtn && navList) {
    menuToggleBtn.addEventListener('click', () => {
      const willOpen = !navList.classList.contains('is-open');
      navList.classList.toggle('is-open', willOpen);
      menuToggleBtn.setAttribute('aria-expanded', String(willOpen));
      menuToggleBtn.setAttribute('aria-label', willOpen ? '메뉴 닫기' : '메뉴 열기');
    });
  }

  /**
   * 상단 메뉴 클릭 시 해당 섹션으로 부드럽게 이동하고 모바일 메뉴를 닫습니다.
   */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (!targetId || !targetId.startsWith('#')) return;
      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      event.preventDefault();
      closeMobileMenu();

      targetElement.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });

      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', targetId);
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMobileMenu();
    }
  });
})();
