/** 방문자의 통계 선택을 저장하고 동의한 경우에만 격리된 GA4 페이지를 연다. */
(() => {
  const settings = document.querySelector('[data-bd-ga4]');
  const id = settings?.dataset.bdGa4;
  if (location.origin !== 'https://beforedoc.richwind.co.kr' || !/^G-[A-Z0-9]{6,20}$/.test(id || '')) return;

  const sections = new Set(['clinics', 'discover', 'clinic', 'compare', 'read', 'ax']);
  const key = 'beforedoc-visit-analytics-v1';
  const status = settings.querySelector('[data-bd-analytics-status]');
  let frame;
  let loaded = false;

  /** 저장된 선택을 읽는다. 저장소에 접근할 수 없는 방문은 기본 거부를 유지한다. */
  function storedConsent() {
    try {
      return localStorage.getItem(key) === 'allow';
    } catch {
      return false;
    }
  }

  /** 한 번만 조회 프레임을 열거나 동의 철회 시 닫는다. 상세 URL과 참조 주소는 전달하지 않는다. */
  function update(allowed) {
    if (!allowed) {
      frame?.remove();
      return;
    }
    if (loaded) return;
    loaded = true;
    const segment = location.pathname.split('/')[1];
    const section = sections.has(segment) ? segment : 'home';
    frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = 'BeforeDoc 방문 통계';
    frame.referrerPolicy = 'no-referrer';
    // 고유 출처를 부여해 외부 분석 스크립트가 상위 문서의 URL과 쿼리를 읽을 수 없게 한다.
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.src = '/assets/analytics-view.html?section=' + section;
    document.body.append(frame);
  }

  /** 현재 페이지에 선택을 적용하고 다음 방문에서 사용하도록 저장한다. */
  function choose(value, persist) {
    const allowed = value === 'allow';
    if (persist) {
      try {
        localStorage.setItem(key, value);
      } catch {
        // 저장소를 사용할 수 없으면 선택을 현재 페이지에서만 반영한다.
      }
    }
    update(allowed);
    status.textContent = allowed ? '방문 통계를 허용한 상태입니다.' : '방문 통계를 허용하지 않는 상태입니다.';
  }

  settings.querySelector('[data-bd-analytics="allow"]').addEventListener('click', () => choose('allow', true));
  settings.querySelector('[data-bd-analytics="deny"]').addEventListener('click', () => choose('deny', true));
  settings.hidden = false;
  choose(storedConsent() ? 'allow' : 'deny', false);
})();
