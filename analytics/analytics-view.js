/** 고유 출처로 격리된 통계 프레임에서 BeforeDoc의 메뉴 조회 한 건을 보낸다. */
(() => {
  const script = document.currentScript;
  const id = script?.dataset.ga4Id;
  const origin = 'https://beforedoc.richwind.co.kr';
  // CDN에 게시된 통계 문서에 직접 접속하거나 referrer를 전달한 프레임은 측정하지 않는다.
  if (location.origin !== origin || window.origin !== 'null' || window.top === window
      || document.referrer || !/^G-[A-Z0-9]{6,20}$/.test(id || '')) return;

  const sections = {
    home: ['/', '홈'],
    clinics: ['/clinics/', '전체 목록'],
    discover: ['/discover/', '병원 콘텐츠'],
    clinic: ['/clinic/', '기관 안내'],
    compare: ['/compare/', '비교'],
    read: ['/read/', '가이드'],
    ax: ['/ax/', '병의원 AX']
  };
  const key = new URLSearchParams(location.search).get('section');
  if (!Object.hasOwn(sections, key)) return;
  const [path, label] = sections[key];
  const page = {page_location: origin + path, page_title: 'BeforeDoc | ' + label,
    page_referrer: origin + '/', ignore_referrer: true};
  window.dataLayer = [];

  /** 공식 Google 태그 명령 큐에 옵션을 전달한다. */
  function gtag() {
    window.dataLayer.push(arguments);
  }

  gtag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied',
    ad_user_data:'denied', ad_personalization:'denied'});
  gtag('js', new Date());
  gtag('set', page);
  gtag('config', id, {...page, send_page_view:false, allow_google_signals:false,
    allow_ad_personalization_signals:false});
  gtag('event', 'page_view', {...page, send_to:id});

  const tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'no-referrer';
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.append(tag);
})();
