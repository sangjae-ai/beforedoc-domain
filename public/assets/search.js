/** 정적 사이트에서 이미 렌더링한 공개 목록을 검색 URL의 조건으로 필터링한다. */
(() => {
  const count = document.querySelector('#search-count');
  const form = document.querySelector('form.filters');
  if (!count || !form) return;

  const params = new URLSearchParams(location.search);
  const query = params.get('q') || '';
  const district = params.get('district') || '';
  const category = params.get('category') || '';
  const noise = new Set(['추천', '잘하는', '잘', '어디', '가까운', '에서', '진료', '가격', '비교', '서울', '찾기']);
  const terms = (query.toLocaleLowerCase('ko').match(/[\p{L}\p{N}]+/gu) || [])
    .filter(term => !noise.has(term))
    .map(term => term.replace(/에서$/, ''));
  for (const [name, value] of [['q', query], ['district', district], ['category', category]]) {
    form.elements.namedItem(name).value = value;
  }
  let matches = 0;
  for (const item of document.querySelectorAll('[data-search]')) {
    const corpus = item.dataset.search.toLocaleLowerCase('ko');
    const visible = (!district || district === item.dataset.district)
      && (!category || category === item.dataset.category)
      && terms.every(term => corpus.includes(term));
    item.hidden = !visible;
    if (visible) matches += 1;
  }
  count.textContent = `${count.dataset.label} ${matches}곳`;
  if (matches === 0) {
    const empty = document.createElement('p');
    empty.className = 'quiet';
    empty.textContent = '수록 자료에서 조건에 맞는 곳을 찾지 못했습니다.';
    count.closest('section').append(empty);
  }
})();
