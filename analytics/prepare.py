"""GitHub Pages 배포 디렉터리에 BeforeDoc 동의 설정과 계측 파일을 주입한다."""

import argparse
from html import escape
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
FOOTER = "</footer>"
BOOTSTRAP = '<script defer src="/assets/search.js"></script>'


def install(site: Path, measurement_id: str) -> int:
    """공개 진입 페이지에 설정을 추가한다. 형식 오류나 기존 설치가 있으면 실패한다.

    각 디렉터리의 index.html만 수정해 검색 엔진 소유확인 파일과 404는 보존한다.
    GitHub Pages는 Git 원본에서 매번 새로 빌드하므로 중복 주입을 오류로 처리한다.
    """
    if not re.fullmatch(r"G-[A-Z0-9]{6,20}", measurement_id):
        raise ValueError("GA4 측정 ID 형식이 올바르지 않습니다.")

    settings = f'''<details class="container beforedoc-analytics-settings" data-bd-ga4="{escape(measurement_id)}" hidden>
  <summary>방문 통계 설정</summary>
  <p>동의하면 Google Analytics에 방문한 메뉴의 통계를 보냅니다. 이 설정에서 언제든 동의를 바꿀 수 있습니다.</p>
  <button type="button" data-bd-analytics="allow">통계 허용</button>
  <button type="button" data-bd-analytics="deny">허용 안 함</button>
  <p data-bd-analytics-status role="status"></p>
</details>'''
    loader = '<script defer src="/assets/analytics-consent-v2.js"></script>'
    rendered = {}
    for page in sorted(site.rglob("index.html")):
        html = page.read_text(encoding="utf-8")
        if (html.count(FOOTER) != 1 or html.count(BOOTSTRAP) != 1
                or "data-bd-ga4" in html or loader in html):
            raise ValueError(f"계측을 안전하게 추가할 수 없는 공개 문서입니다. {page.relative_to(site)}")
        rendered[page] = html.replace(FOOTER, FOOTER + settings).replace(BOOTSTRAP, BOOTSTRAP + loader)

    if site / "index.html" not in rendered:
        raise ValueError("BeforeDoc 공개 홈페이지를 찾을 수 없습니다.")
    for page, html in rendered.items():
        page.write_text(html, encoding="utf-8")
    asset_dir = site / "assets"
    (asset_dir / "analytics-consent-v2.js").write_bytes((ROOT / "analytics.js").read_bytes())
    (asset_dir / "analytics-view.js").write_bytes((ROOT / "analytics-view.js").read_bytes())
    (asset_dir / "analytics-view.html").write_text(
        f'<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="robots" content="noindex">'
        f'<meta name="referrer" content="no-referrer"><title>BeforeDoc 방문 통계</title>'
        f'<script src="/assets/analytics-view.js" data-ga4-id="{escape(measurement_id)}"></script></html>',
        encoding="utf-8",
    )
    return len(rendered)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("site", type=Path)
    parser.add_argument("measurement_id")
    args = parser.parse_args()
    print(f"GA4 동의 설정을 추가한 공개 페이지 {install(args.site, args.measurement_id)}개")
