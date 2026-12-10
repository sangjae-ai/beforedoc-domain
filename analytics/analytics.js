/** 동의한 BeforeDoc 방문의 메뉴 단위 조회를 GA4에 전송한다. 통계 설정은 같은 출처에 저장한다. */
(() => {
  const settings = document.querySelector('[data-bd-ga4]');
  const id = settings?.dataset.bdGa4;
  const origin = 'https://beforedoc.richwind.co.kr';
  if (location.origin !== origin || !/^G-[A-Z0-9]{6,20}$/.test(id || '')) return;

  const options = {
    '': ['/', '홈'],
    'clinics': ['/clinics/', '전체 목록'],
    'discover': ['/discover/', '병원 콘텐츠'],
    'clinic': ['/clinic/', '기관 안내'],
    'compare': ['/compare/', '비교'],
    'read': ['/read/', '가이드'],
    'ax': ['/ax/', '병의원 AX']
  };
  const key = 'beforedoc-visit-analytics-v1';
  const disableKey = 'ga-disable-' + id;
  const status = settings.querySelector('[data-bd-analytics-status]');
  let allowed = false;
  let loaded = false;

  /** 동의 환경설정을 읽는다. 브라우저가 저장소를 차단할 경우 기본 거부를 유지한다. */
  function storedConsent() {
    try {
      return localStorage.getItem(key) === 'allow';
    } catch {
      return false;
    }
  }

  /** Google 태그가 읽을 명령 큐에 표준 gtag 인수를 추가한다. */
  function gtag() {
    window.dataLayer.push(arguments);
  }

  /** 저장된 동의가 있거나 방문자가 직접 허용하면 현재 공개 메뉴의 조회를 한 번 보낸다. */
  function activate() {
    window[disableKey] = !allowed;
    if (!allowed) return;
    if (loaded) {
      gtag('consent', 'update', {analytics_storage: 'granted'});
      return;
    }
    loaded = true;

    // 기관명, 시술, 검색 파라미터와 외부 참조 주소가 수집되지 않도록 전역 기본값과 이벤트를 함께 고정한다.
    const segment = location.pathname.split('/')[1];
    const [path, label] = Object.hasOwn(options, segment) ? options[segment] : ['/', '기타'];
    const page = {page_location: origin + path, page_title: 'BeforeDoc | ' + label,
      page_referrer: origin + '/', ignore_referrer: true};
    window.dataLayer ||= [];
    gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'});
    gtag('js', new Date());
    gtag('set', page);
    gtag('config', id, {...page, send_page_view: false,
      allow_google_signals: false, allow_ad_personalization_signals: false});
    gtag('event', 'page_view', {...page, send_to: id});

    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(tag);
  }

  /** 설정을 현재 페이지에 즉시 반영한다. 저장소 접근이 막혀도 이 페이지의 선택은 반영한다. */
  function choose(value) {
    allowed = value === 'allow';
    try {
      localStorage.setItem(key, value);
    } catch {
      // 저장소를 사용할 수 없는 방문에서는 다음 페이지에 기본 거부를 적용한다.
    }
    activate();
    status.textContent = allowed ? '방문 통계를 허용했습니다.' : '방문 통계를 허용하지 않습니다.';
  }

  settings.querySelector('[data-bd-analytics="allow"]').addEventListener('click', () => choose('allow'));
  settings.querySelector('[data-bd-analytics="deny"]').addEventListener('click', () => choose('deny'));
  allowed = storedConsent();
  settings.hidden = false;
  activate();
  status.textContent = allowed ? '방문 통계를 허용한 상태입니다.' : '방문 통계를 허용하지 않는 상태입니다.';
})();
