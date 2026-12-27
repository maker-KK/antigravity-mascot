# Antigravity Mascot Squad v1.2 🚀🐱🦊🐧🐳

**Antigravity · Claude · Codex · DSH (DeepSeek Harness)** 4대 AI 에이전트가 작업을 마치거나 질문·권한 승인을 기다릴 때, **Nano Banana 3로 일러스트 제작된 4종 동물 마스코트**가 Windows 작업표시줄 우측 하단에서 튀어나와 알려주고 **클릭 한 번으로 해당 AI 앱 창을 최상단으로 바로 띄워주는** 통합 데스크탑 알림 앱입니다.

## 마스코트 4인방 (Nano Banana 3 Edition)

| Antigravity · **그라비** (스코티시폴드 우주냥) | Claude · **클로** (포근한 아기 레서판다) |
| :---: | :---: |
| ![Antigravity Gravi](docs/screenshots/preview-v3-antigravity.png) | ![Claude Chlo](docs/screenshots/preview-v3-claude.png) |

| Codex · **코디** (민트 블로썸 아기 펭귄) | DSH · **딥시** (하네스 아기 고래) |
| :---: | :---: |
| ![Codex Codi](docs/screenshots/preview-v3-codex.png) | ![DSH Deepy](docs/screenshots/preview-v3-dsh.png) |

| 호버 시 반갑게 멈춤 & 클릭 열기 | 3단계 폭주 (화남 표정 전환) |
| :---: | :---: |
| ![Hover Happy](docs/screenshots/preview-v3-hover.png) | ![Angry Rage](docs/screenshots/preview-v3-angry.png) |

### 4종 통합 마스코트 컨트롤 데크 (캐릭터 클릭 시 삐짐 표정 미리보기)
![Control Deck](docs/screenshots/preview-v3-settings.png)

---

## 주요 기능

1. **Nano Banana 3 고해상도 일러스트 4종 동물 캐릭터 (기본 / 삐짐·폭주 2포즈) + 고유 신스 목소리**
   - **Antigravity (`그라비`)**: 고양이 귀 버블 우주 헬멧과 반짝이는 별빛 오브를 단 스코티시폴드 아기 우주냥
   - **Claude (`클로`)**: 따뜻한 니트 머플러와 선버스트 꽃 머리핀을 단 포근한 아기 레서판다
   - **Codex (`코디`)**: 6잎 블로썸 헤드폰과 떠다니는 `>_` 코드 버블을 달고 있는 민트 아기 황제펭귄
   - **DSH (`딥시`)**: 황금 탐험 하네스 벨트와 반짝이는 머리 위 물보라 분수가 특징인 사파이어 아기 고래
2. **초확실 원클릭 창 전환 (Win32 하드웨어 클릭 감지 + Windows 11 포커스 돌파)**
   - 투명 `focusable: false` 오버레이 창에서 DOM 클릭이 누락되는 Windows 고질 이슈를 해결하기 위해 **20ms Win32 `GetAsyncKeyState` 상승 에지 클릭 감지기**와 DOM 클릭을 이중화했습니다.
   - 좌클릭 즉시 `SwitchToThisWindow` + `AttachThreadInput` + `SetWindowPos(TOPMOST→NOTOPMOST)` + 150ms 자동 재시도 + MSIX `shell:AppsFolder` 폴백으로 **알림을 보낸 AI 앱 창을 최상단으로 바로 띄워줍니다**. (우클릭: 창 전환 없이 조용히 숨김)
   - 서로 다른 AI 앱의 창 제목에 다른 에이전트 이름이 포함돼도 오매칭되지 않도록 `ALL_KNOWN_EXES` 실행 파일 소유권 가드를 적용했습니다.
3. **3단계 감정 에스컬레이션**
   - **1단계 (살짝 빼꼼 × 2회)** → **2단계 (삐짐 표정 전환 + 땀방울 `💧`)** → **3단계 (화남 폭주 `💢` + 증기 + 작업표시줄 왕복 행진)**
4. **4대 에이전트 자동 연동**
   - **Antigravity**: 글로벌 플러그인 (`~/.gemini/config/plugins/antigravity-mascot/hooks.json`) — `Stop`, `PreToolUse(ask_question)`, `PreInvocation` 자동 퇴장
   - **Claude**: `~/.claude/settings.json` 훅 (`Notification`, `PermissionRequest`, `PreToolUse`, `Stop`, `UserPromptSubmit`) + Windows 알림
   - **Codex**: OpenAI Codex 앱 Windows 알림 자동 분류(`OpenAI.Codex_*!App`) + 선택형 `~/.codex/hooks.json`
   - **DSH (DeepSeek Harness)**: 네이티브 Cordis 비동기 확장 (`~/.dsh/bundles/dsh-mascot-notify/index.mjs`) — `approval/asked`, `turn/end`, `tool/call`, `agent/error`, `turn/start` 자동 퇴장

---

## 개발 및 빌드

```powershell
npm install
npm run icons
npm run test:unit      # 모든 OS: 요청 차단, 한글 body, 이벤트 표시
npm test               # Windows: 위 테스트 + 실제 앱 스모크 테스트
npm run dist:portable
```

### 로컬 서버 보안

훅 서버는 `127.0.0.1:47822`에서만 열리지만, 브라우저에 열린 웹페이지도 이 주소로 요청을 보낼 수 있습니다. 그래서 `Origin`이나 `Sec-Fetch-Site`가 붙은 브라우저 요청과 `Host`가 이 컴퓨터가 아닌 요청은 403으로 거절합니다. 훅이 보낸 글자는 관리 화면에 HTML이 아닌 텍스트로만 표시합니다.

MIT License © 2026 maker-KK

## Support

If this project saved you time or helped your workflow, consider buying me a coffee!

<a href="https://buymeacoffee.com/ssoka" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="45"></a>
