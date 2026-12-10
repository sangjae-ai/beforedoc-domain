/** 동의한 BeforeDoc 방문의 공개 홈·목록 조회만 GA4에 전송한다. */
(() => {
  const settings = document.querySelector('[data-bd-ga4]');
  const id = settings?.dataset.bdGa4;
  const origin = 'https://beforedoc.richwind.co.kr';
  if (location.origin !== origin || window.top !== window || !/^G-[A-Z0-9]{6,20}$/.test(id || '')) return;

  const pages = new Map([
    ['/', '홈'], ['/clinics/', '전체 목록'], ['/discover/', '병원 콘텐츠'], ['/ax/', '병의원 AX']
  ]);
  const status = settings.querySelector('[data-bd-analytics-status]');
  const key = 'beforedoc-visit-analytics-v1';
  const disableKey = 'ga-disable-' + id;
  let allowed = false;
  let started = false;

  /** GA가 읽을 수 있는 방문 및 참조 URL이 공개 목록이나 외부 출처 주소인지 확인한다. */
  function safeView() {
    if (location.search || location.hash || !pages.has(location.pathname)) return false;
    if (!document.referrer) return true;
    const referrer = new URL(document.referrer);
    if (referrer.search || referrer.hash || referrer.username || referrer.password) return false;
    if (!['http:', 'https:'].includes(referrer.protocol)) return false;
    return referrer.origin === origin ? pages.has(referrer.pathname) : referrer.pathname === '/';
  }

  /** 브라우저의 기존 동의를 읽는다. 저장소가 차단된 경우 기본 거부를 적용한다. */
  function storedConsent() {
    try {
      return localStorage.getItem(key) === 'allow';
    } catch {
      return false;
    }
  }

  /** 표준 gtag 명령을 전송 대기열에 추가한다. */
  function gtag() {
    window.dataLayer.push(arguments);
  }

  /** 안전한 화면에서 동의한 경우에만 단일 페이지 조회 태그를 초기화한다. */
  function update() {
    const enabled = allowed && safeView();
    window[disableKey] = !enabled;
    if (!enabled || started) return;
    started = true;

    // 자동으로 원본 URL을 읽는 경로도 보호하기 위해 설정 단계 전에 현재 URL과 referrer를 허용 목록으로 검사한다.
    const page = {page_location: origin + location.pathname, page_title: 'BeforeDoc | ' + pages.get(location.pathname),
      page_referrer: origin + '/', ignore_referrer: true};
    window.dataLayer ||= [];
    gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'});
    gtag('js', new Date());
    gtag('set', page);
    gtag('config', id, {...page, send_page_view: true,
      allow_google_signals: false, allow_ad_personalization_signals: false});

    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(tag);
  }

  /** 방문 통계 선택을 즉시 적용하고 허용 설정을 브라우저에 저장한다. */
  function choose(value, persist) {
    allowed = value === 'allow';
    if (persist) {
      try {
        localStorage.setItem(key, value);
      } catch {
        // 저장소를 사용할 수 없는 방문에는 이 문서에서만 선택을 반영한다.
      }
    }
    update();
    status.textContent = allowed ? '방문 통계를 허용한 상태입니다.' : '방문 통계를 허용하지 않는 상태입니다.';
  }

  settings.querySelector('[data-bd-analytics="allow"]').addEventListener('click', () => choose('allow', true));
  settings.querySelector('[data-bd-analytics="deny"]').addEventListener('click', () => choose('deny', true));
  window.addEventListener('hashchange', update);
  settings.hidden = false;
  choose(storedConsent() ? 'allow' : 'deny', false);
})();
