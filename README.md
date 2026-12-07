# Antigravity Mascot Squad v1.1 🚀🐱🐻🐧🐳

**Antigravity · Claude · Codex · DSH (DeepSeek Harness)** 4대 AI 에이전트가 작업을 마치거나 질문·권한 승인을 기다릴 때, 각 앱의 개성을 닮은 초귀여움 전담 마스코트가 Windows 작업표시줄 우측 하단에서 튀어나와 알려주고 **클릭 한 번으로 해당 앱 창을 최상단으로 바로 띄워주는** 통합 데스크탑 알림 앱입니다.

## 마스코트 4인방

| Antigravity · **그라비** (별빛 우주냥) | Claude · **클로** (햇살 곰돌이) |
| :---: | :---: |
| ![Antigravity Gravi](docs/screenshots/preview-v2-antigravity.png) | ![Claude Chlo](docs/screenshots/preview-v2-claude.png) |

| Codex · **코디** (민트 블로썸 펭귄) | DSH · **딥시** (하네스 아기 고래) |
| :---: | :---: |
| ![Codex Codi](docs/screenshots/preview-v2-codex.png) | ![DSH Deepy](docs/screenshots/preview-v2-dsh.png) |

| 호버 시 반갑게 멈춤 & 클릭 열기 | 4종 통합 마스코트 컨트롤 데크 |
| :---: | :---: |
| ![Hover Happy](docs/screenshots/preview-v2-hover.png) | ![Control Deck](docs/screenshots/preview-v2-settings.png) |

---

## 주요 기능

1. **앱별 시그니처 4종 캐릭터 + 고유 신스 목소리**
   - **Antigravity (`그라비`)**: 고양이 귀 버블 우주 헬멧 + 제미나이 4각 별빛 오브 + 무중력 둥둥 부유
   - **Claude (`클로`)**: 클로드 시그니처 살구 테라코타 곰돌이 + 반짝이는 클로드 선버스트 핀 + 포근한 니트 머플러
   - **Codex (`코디`)**: 민트 헤드폰 + 6잎 지오메트릭 블로썸 배지 + 둥둥 떠다니는 `>_` 코드 칩 아기 펭귄
   - **DSH (`딥시`)**: DeepSeek 시그니처 아기 푸른 고래 + 황금 탐험 하네스 버클 + 반짝이는 물보라 분수
2. **원클릭 창 즉시 활성화 (AGY · Claude · Codex · DSH)**
   - 마스코트나 **말풍선** 위에 마우스를 올리면 캐릭터가 그 자리에 멈춰 `^ ^` 눈웃음과 하트(`💖`)로 반겨줍니다.
   - 클릭 즉시 Windows 11 포커스 잠금을 우회하는 Win32 활성화(`AttachThreadInput` + `SetWindowPos` + MSIX `shell:AppsFolder` 폴백)로 **해당 에이전트 창을 최상단으로 바로 띄워줍니다**.
3. **3단계 감정 에스컬레이션**
   - **1단계 (살짝 빼꼼 × 2회)** → **2단계 (눈물 글썽 삐짐 `🥺` + 땀방울)** → **3단계 (화남 폭주 `💢` + 증기 + 작업표시줄 왕복 행진)**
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
npm test
npm run dist:portable
```

MIT License © 2026 maker-KK
