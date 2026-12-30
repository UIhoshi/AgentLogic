# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.

param(
    [Parameter(Mandatory)][ValidateSet('antigravity', 'codex')][string]$TargetHost,
    [Parameter(Mandatory)][string]$TargetPath,
    [Parameter(Mandatory)][string]$RepoRoot,
    [Parameter(Mandatory)][string]$BundlePath,
    [Parameter(Mandatory)][string]$SkillsRoot,
    [Parameter(Mandatory)][string]$EnforcementRoot,
    [string]$UserHome = $(if ($env:USERPROFILE) { $env:USERPROFILE } else { $HOME })
)

$ErrorActionPreference = 'Stop'

$beginMarker = '<!-- BEGIN AGENTLOGIC HOOK -->'
$endMarker = '<!-- END AGENTLOGIC HOOK -->'

function ConvertTo-FileUriPath {
    param([string]$Path)
    $resolved = ([IO.Path]::GetFullPath($Path)).Replace('\', '/').TrimStart('/')
    return $resolved.Replace('%', '%25').Replace(' ', '%20').Replace('#', '%23').Replace('?', '%3F').Replace('(', '%28').Replace(')', '%29').Replace('[', '%5B').Replace(']', '%5D')
}

$repoRootUri = ConvertTo-FileUriPath -Path $RepoRoot
$bundlePathUri = ConvertTo-FileUriPath -Path $BundlePath
$enforcementScriptUri = ConvertTo-FileUriPath -Path ([IO.Path]::Combine($EnforcementRoot, 'scripts', 'skill-enforcement.ps1'))
$radarScriptUri = ConvertTo-FileUriPath -Path ([IO.Path]::Combine($EnforcementRoot, 'scripts', 'skill-radar.js'))
$cmapScriptUri = ConvertTo-FileUriPath -Path ([IO.Path]::Combine($EnforcementRoot, 'scripts', 'cmap.js'))
$causalScriptUri = ConvertTo-FileUriPath -Path ([IO.Path]::Combine($EnforcementRoot, 'scripts', 'causal-ledger.js'))
$expScriptUri = ConvertTo-FileUriPath -Path ([IO.Path]::Combine($EnforcementRoot, 'scripts', 'exp-manager.js'))
$errorLedgerScriptUri = ConvertTo-FileUriPath -Path ([IO.Path]::Combine($EnforcementRoot, 'scripts', 'error-ledger.js'))
$toolRuntimeScriptUri = ConvertTo-FileUriPath -Path ([IO.Path]::Combine($EnforcementRoot, 'scripts', 'tool-runtime.js'))
$kernelUri = ConvertTo-FileUriPath -Path ([IO.Path]::Combine($EnforcementRoot, 'dist', 'kernel', 'agentlogic.cmap'))
$rolePersonasPath = [IO.Path]::Combine($RepoRoot, 'contracts', 'role-personas.json')
$rolePersonasData = Get-Content -Raw -Encoding UTF8 -LiteralPath $rolePersonasPath | ConvertFrom-Json
$roleMenuLines = (@($rolePersonasData.lead_roles | Sort-Object { [int]$_.number } | ForEach-Object { "     - [$($_.number)] $($_.title)" }) -join "`n")
$rolePersonasUri = ConvertTo-FileUriPath -Path ([IO.Path]::Combine($EnforcementRoot, 'contracts', 'role-personas.json'))
$skillsRootUri = ConvertTo-FileUriPath -Path $SkillsRoot
$bundleFileName = Split-Path -Leaf $BundlePath
$livingUiCatalogPath = if ($env:LIVING_UI_ROOT) { [IO.Path]::Combine($env:LIVING_UI_ROOT, 'catalog.json') } else { [IO.Path]::Combine((Split-Path -Parent $RepoRoot), 'living-ui', 'catalog.json') }
$livingUiRef = if (Test-Path -LiteralPath $livingUiCatalogPath) { '[living-ui](file:///' + (ConvertTo-FileUriPath -Path $livingUiCatalogPath) + ')' } else { '`../living-ui/catalog.json` / `$LIVING_UI_ROOT`' }

$emDash = [regex]::Unescape('\u2014')
$zhStartupPrompt = [regex]::Unescape('\u5f53\u524d\u4efb\u52a1\u662f\u5426\u5c5e\u4e8e\u4e0a\u4e00\u8f6e coding \u7684\u5ef6\u7eed\uff1f\u82e5\u4e0d\u662f\uff0c\u8bf7\u786e\u8ba4\u662f\u5426\u9700\u8981 forget/compress context\u3002')
$zhSkipMockup = [regex]::Unescape('\u4e0d\u9700\u8981\u5148\u753b\u56fe')

$hookTemplate = @'
<!-- BEGIN AGENTLOGIC HOOK -->
# Local AgentLogic Precedence Rule
@agentlogic/7.1 prio=highest root=[AgentLogic](file:///__REPO_ROOT_URI__) kernel=[agentlogic.cmap](file:///__KERNEL_URI__) cmap=[cmap.js](file:///__CMAP_SCRIPT_URI__) bundle=[__BUNDLE_FILENAME__](file:///__BUNDLE_PATH_URI__) roles=[role-personas.json](file:///__ROLE_PERSONAS_URI__)
- On-demand dispatch & paged reads: `node <enforcement>/scripts/cmap.js route "<intent>"` -> `page <bid> --prefetch 1`.

## Default Short Loop (Lazy-Load Everything Else)
- **Greeting / Pure Q&A**: Run **0 scripts** (NO `skill-radar --online`, NO `exp-manager`, NO `causal-ledger`, NO `git fetch`); answer concisely + Gate 1 on Turn 1.
- **Trivial Fix / Small Feature / Small Refactor (`<=3 files`, no schema/public-API/arch change)**: `1=classify -> 2=ask 1 question if ambiguous -> 3=concise plan -> 4=minimal edit -> 5=targeted verification` (skip full SDD, online radar & unrelated domains).
- **Hard Gates Always Preserved**: (1) Gate 2 UI Mockup-Before-Code, (2) Claim-vs-Verified evidence closure, (3) Consent before install/update + `@hard` safety.

## Gate 1: Turn-1 Context-Reset & 12-Role Gate (BLOCKING __EM_DASH__ No Orchestrator Bypass)
- EXECUTE interactively on Turn 1 of every session before any file edit, mutating cmd, or `exit_plan_mode` (read-only Turn-1 entry/detect probes allowed; overrides host `plan_execute_protocol`/`small follow-up`; for pure read-only Turn 1 Q&A, answer concisely + append Gate 1 in the same reply):
  1. **Context-Reset**: zh="__ZH_STARTUP_PROMPT__" | en="Does the current task extend the previous coding round? If not, please confirm whether to forget/compress context."
  2. **Role Gate ([role-persona-router](file:///__SKILLS_ROOT_URI__/role-persona-router/SKILL.md))**: Recommend `#1` Lead Role + 1-sentence rationale (+ 1-line Supporting Subagent Squad only if cross-domain/multi-module), then render the 12-role menu as a clean 1-per-line list (NEVER one pipe-joined line or backtick wall):
__ROLE_MENU_LINES__
     Subagents MUST get Axis A (`explore|plan|implement|review|verify`) + Axis B (`[1]`-`[12]/[subrole]` | `codebase-explorer` | `independent-verifier`), `WriteScope`, `SkipTurn1UserGate=true`, pruned `@hard`/`@catalyst` exp packs, `Bound Skills`, `max_depth=1`, and upward `[BLOCKER]`/`[PROPOSAL]`/`[RISK]` feedback channels.

## Gate 2: Pure UI Design (`ui-ux-pro-max`) + Mockup Gate (BLOCKING Before UI Code)
- Trigger: new UI project, net-new screen/component, or substantial UI refactor (unless user explicitly says "__ZH_SKIP_MOCKUP__" / "skip mockup"):
  1. [product-requirements-grilling](file:///__SKILLS_ROOT_URI__/product-requirements-grilling/SKILL.md) (1 question/turn -> `.specify/<task>/requirements-brief.md` + approve).
  2. [ui-ux-pro-max](file:///__SKILLS_ROOT_URI__/ui-ux-pro-max/SKILL.md) (derive palette, typography, grid spec BEFORE mockup/code; for `Kinetic Stage` add 4-beat Motion Beat Sheet).
  3. Text-to-Image Mockup (`image-generator` / [multimodal-media-director](file:///__SKILLS_ROOT_URI__/multimodal-media-director/SKILL.md) / `nano-banana-pro`) -> MUST live inside project-local `.specify/mockups/` (NEVER leave in conversation/brain history; move + delete source copy) -> user approval BEFORE UI code; log via [skill-enforcement.ps1](file:///__ENFORCEMENT_SCRIPT_URI__). Reopen on post-approval changes.
  4. Real-World Ref & Design QA: existing real-world objects/motion require downloaded photo + GIF/video inspected via `read_file` first; close with side-by-side Design QA (`P0`/`P1`/`P2`, `?t=` for anim).
- **Default-ON Living UI**: On interactive apps/tools/dashboards/media/extension UIs, auto-apply __LIVING_UI_REF__ (use `--preset kinetic` on `Kinetic Stage` showcases; `taste-skill` motion bans apply to static brochure sites only).

## Gate 3: On-Demand Domain Dispatch & Single-Entry Pilots (Zero Double-Reading)
- **Domain Dispatch (`cmap.js route`)**: ONLY when a task enters a specialized domain (UI, AppSec, CI, Office, Viz, Game, Decompile, Media, Novel, Manga, Career, Diagram), run `cmap.js route "<intent>"` -> load **ONE** matched entry (`exp/builtin/*.cmap` OR `SKILL.md`, never both).
- **Single-Entry Domains (8 __EM_DASH__ Zero Double-Reading)**: Load ONLY kernel protocol + `exp/builtin/*.cmap` (not legacy `SKILL.md`): `code-simplifier`->`code-refinement-core`, `appsec-review`->`appsec-review-core`, `gh-pr-ci-triage`->`gh-pr-ci-sop`, `chrome-extensions`->`chrome-mv3-pitfalls`, `diagram-flowchart-architect`->`diagram-clarity-core`, `career-job-search`->`career-resume-craft`, `novel-story-architect`->`novel-story-craft`, `web-game-studio`->`game-gameplay-feel`.
- **On-Demand Readiness ([skill-radar.js](file:///__RADAR_SCRIPT_URI__))**: Run ONLY on unfamiliar stacks or explicit skill/update audits inside a real project root (NEVER on greetings/Q&A or user home dir; default offline, `--online` only for gap/update checks); honor `@consent_bundle`.
- **On-Demand Exp & CLI Tools**: Skip [exp-manager.js](file:///__EXP_SCRIPT_URI__) / [tool-runtime.js](file:///__TOOL_RUNTIME_SCRIPT_URI__) on `greeting|read_only|trivial_fix|small_feature|small_refactor`; run `assign` only for multi-file features or specialized domains (default `.cmap/exp/`, `promote` for `exp/builtin/`).

## Gate 4: Scoped Memory, Sync & Verification (Multi-File Coding / Repo Mutations Only)
- Skip on greetings/Q&A/trivial 1-line edits. Before multi-file coding: `git fetch --prune`; prefer `.cmap/` paged kernel (`cmap.js build|locate|page`, `render-md` on demand); verify UI/container bounds before claiming done.
- **Causal Ledger** ([causal-ledger.js](file:///__CAUSAL_SCRIPT_URI__)): Run `detect` on architectural/multi-file changes (ask user on `non_agentlogic`/`legacy_agentlogic`) and record outcomes in `.cmap/causal.jsonl`.
- **Error Ledger** ([error-ledger.js](file:///__ERROR_LEDGER_SCRIPT_URI__)): Run `match` only when hitting a failure; record/resolve root causes in `.cmap/errors.jsonl` and `promote` recurring lessons.
<!-- END AGENTLOGIC HOOK -->
'@

$hookContent = $hookTemplate.
    Replace('__REPO_ROOT_URI__', $repoRootUri).
    Replace('__BUNDLE_FILENAME__', $bundleFileName).
    Replace('__BUNDLE_PATH_URI__', $bundlePathUri).
    Replace('__ROLE_PERSONAS_URI__', $rolePersonasUri).
    Replace('__ENFORCEMENT_SCRIPT_URI__', $enforcementScriptUri).
    Replace('__RADAR_SCRIPT_URI__', $radarScriptUri).
    Replace('__CMAP_SCRIPT_URI__', $cmapScriptUri).
    Replace('__CAUSAL_SCRIPT_URI__', $causalScriptUri).
    Replace('__EXP_SCRIPT_URI__', $expScriptUri).
    Replace('__ERROR_LEDGER_SCRIPT_URI__', $errorLedgerScriptUri).
    Replace('__TOOL_RUNTIME_SCRIPT_URI__', $toolRuntimeScriptUri).
    Replace('__KERNEL_URI__', $kernelUri).
    Replace('__SKILLS_ROOT_URI__', $skillsRootUri).
    Replace('__LIVING_UI_REF__', $livingUiRef).
    Replace('__ROLE_MENU_LINES__', $roleMenuLines).
    Replace('__EM_DASH__', $emDash).
    Replace('__ZH_STARTUP_PROMPT__', $zhStartupPrompt).
    Replace('__ZH_SKIP_MOCKUP__', $zhSkipMockup).
    Replace("`r`n", "`n").Trim()

$parentDir = Split-Path -Parent $TargetPath
if ($parentDir -and -not (Test-Path -LiteralPath $parentDir)) {
    New-Item -ItemType Directory -Force -Path $parentDir | Out-Null
}

$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$hookBytes = $utf8NoBom.GetByteCount($hookContent + "`n")
if ($TargetHost -eq 'antigravity' -and $hookBytes -gt 12288) {
    throw "Antigravity bounded hook exceeds 12 KB safety budget ($hookBytes bytes)."
}

function Write-BoundedHookResult {
    param([string]$Path, [string]$Text, [string]$HostName, [string]$HookBlock)
    $finalText = $Text
    if ($HostName -eq 'antigravity') {
        $totalBytes = $utf8NoBom.GetByteCount($finalText)
        if ($totalBytes -gt 24576) {
            Write-Warning "Antigravity '$Path' exceeds 24 KB limit ($totalBytes bytes). Placing AgentLogic hook first so Gates 1-4 are not truncated; please trim older custom rules."
            $stripped = $finalText.Replace($HookBlock, '').Trim()
            $finalText = if ($stripped) { $HookBlock + "`n`n" + $stripped + "`n" } else { $HookBlock + "`n" }
        }
    }
    [System.IO.File]::WriteAllText($Path, $finalText, $utf8NoBom)
}

if (-not (Test-Path -LiteralPath $TargetPath)) {
    Write-Host "Creating bounded AgentLogic hook at '$TargetPath'..." -ForegroundColor Cyan
    Write-BoundedHookResult -Path $TargetPath -Text ($hookContent + "`n") -HostName $TargetHost -HookBlock $hookContent
    exit 0
}

$existing = [System.IO.File]::ReadAllText($TargetPath, $utf8NoBom)
$beginIdx = $existing.IndexOf($beginMarker, [System.StringComparison]::Ordinal)
$endIdx = $existing.IndexOf($endMarker, [System.StringComparison]::Ordinal)

if ($beginIdx -ge 0 -and $endIdx -gt $beginIdx) {
    $afterEnd = $endIdx + $endMarker.Length
    $before = $existing.Substring(0, $beginIdx).TrimEnd("`r", "`n")
    $after = $existing.Substring($afterEnd).TrimStart("`r", "`n")
    $parts = @()
    if (-not [string]::IsNullOrWhiteSpace($before)) { $parts += $before }
    $parts += $hookContent
    if (-not [string]::IsNullOrWhiteSpace($after)) { $parts += $after }
    $updated = ($parts -join "`n`n") + "`n"
    Write-Host "Updating bounded AgentLogic hook in '$TargetPath'..." -ForegroundColor Cyan
    Write-BoundedHookResult -Path $TargetPath -Text $updated -HostName $TargetHost -HookBlock $hookContent
    exit 0
}

if ($UserHome) {
    $backupDir = [IO.Path]::Combine($UserHome, '.agentlogic-backup', (Get-Date -Format 'yyyyMMdd-HHmmss'))
    New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
    $bakName = ("{0}.{1}.bak" -f $TargetHost, (Split-Path -Leaf $TargetPath))
    Copy-Item -LiteralPath $TargetPath -Destination (Join-Path $backupDir $bakName) -Force
    Write-Host "Backed up existing '$TargetPath' to '$(Join-Path $backupDir $bakName)'." -ForegroundColor Yellow
}

$legacyHookIdx = $existing.IndexOf('# Local AgentLogic Precedence Rule', [System.StringComparison]::Ordinal)
$legacyBundleIdx = $existing.IndexOf('# MANDATORY AGENT EXECUTIVE PROTOCOL (AgentLogic', [System.StringComparison]::Ordinal)

if ($legacyHookIdx -ge 0) {
    $before = $existing.Substring(0, $legacyHookIdx).TrimEnd("`r", "`n")
    $rest = $existing.Substring($legacyHookIdx)
    $nextHeadingMatch = [System.Text.RegularExpressions.Regex]::Match($rest, '(?m)^# (?!Local AgentLogic Precedence Rule\b)\S')
    $after = if ($nextHeadingMatch.Success) { $rest.Substring($nextHeadingMatch.Index).TrimStart("`r", "`n") } else { '' }
    $parts = @()
    if (-not [string]::IsNullOrWhiteSpace($before)) { $parts += $before }
    $parts += $hookContent
    if (-not [string]::IsNullOrWhiteSpace($after)) { $parts += $after }
    $updated = ($parts -join "`n`n") + "`n"
} elseif ($legacyBundleIdx -eq 0 -or ($TargetHost -eq 'codex' -and (Split-Path -Leaf $TargetPath) -eq 'model_instructions.md')) {
    $updated = $hookContent + "`n"
} else {
    $trimmed = $existing.TrimEnd()
    $updated = if ([string]::IsNullOrWhiteSpace($trimmed)) { $hookContent + "`n" } else { $trimmed + "`n`n" + $hookContent + "`n" }
}

Write-BoundedHookResult -Path $TargetPath -Text $updated -HostName $TargetHost -HookBlock $hookContent
Write-Host "Installed bounded AgentLogic hook into '$TargetPath'." -ForegroundColor Green
