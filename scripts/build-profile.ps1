# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.

param(
    [string]$ProfileName = "core-enhanced",
    [ValidateSet("codex", "antigravity", "generic")]
    [string]$TargetHost = "generic",
    [string]$OutputPath,
    [switch]$Verify
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

function Get-RepoRoot {
    return (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}

function Get-Manifest {
    param([string]$RepoRoot)

    $manifestPath = Join-Path $RepoRoot "manifest.json"
    return Get-Content -Raw -Encoding UTF8 -Path $manifestPath | ConvertFrom-Json
}

function Resolve-OutputPath {
    param(
        [string]$RepoRoot,
        [object]$Manifest,
        [string]$TargetHost,
        [string]$RequestedOutputPath
    )

    if ($RequestedOutputPath) {
        return $RequestedOutputPath
    }

    $relative = $Manifest.host_outputs.$TargetHost
    if (-not $relative) {
        throw "No host output configured for '$TargetHost'."
    }

    return Join-Path $RepoRoot $relative
}

function Build-Bundle {
    param(
        [string]$RepoRoot,
        [object]$Manifest,
        [string]$ProfileName,
        [string]$TargetHost
    )

    $profile = $Manifest.profiles.$ProfileName
    if (-not $profile) {
        throw "Unknown profile '$ProfileName'."
    }

    $files = @($profile.files)
    if ($files.Count -eq 0) {
        throw "Profile '$ProfileName' has no files."
    }

    $emDash = [regex]::Unescape('\u2014')
    $zhStartupPrompt = [regex]::Unescape('\u5f53\u524d\u4efb\u52a1\u662f\u5426\u5c5e\u4e8e\u4e0a\u4e00\u8f6e coding \u7684\u5ef6\u7eed\uff1f\u82e5\u4e0d\u662f\uff0c\u8bf7\u786e\u8ba4\u662f\u5426\u9700\u8981 forget/compress context\u3002')

    $builder = New-Object System.Text.StringBuilder
    [void]$builder.AppendLine("# MANDATORY AGENT EXECUTIVE PROTOCOL (AgentLogic $($Manifest.current_version))")
    [void]$builder.AppendLine()
    [void]$builder.AppendLine("- Host target: $TargetHost")
    [void]$builder.AppendLine("- Profile: $ProfileName")
    [void]$builder.AppendLine("- Stable entry: $($Manifest.entry)")
    [void]$builder.AppendLine("- Version: $($Manifest.current_version)")
    [void]$builder.AppendLine()
    [void]$builder.AppendLine("> [!CRITICAL]")
    [void]$builder.AppendLine("> **CROSS-HOST MANDATORY BLOCKING GATES (Antigravity / OpenAI Codex / Generic)**:")
    [void]$builder.AppendLine(">")
    [void]$builder.AppendLine("> **Gate 1 $emDash Startup Context-Reset & Autonomous Role Recommendation Gate (Turn 1 Mandatory $emDash No Orchestrator Bypass)**:")
    [void]$builder.AppendLine("> Do NOT merely read, recite, or summarize AgentLogic rules as passive background text. On Turn 1 of every new session in any workspace, you MUST interactively execute BOTH steps below (read-only Turn-1 entry/detect probes allowed; for pure read-only Turn 1 inspections, answer concisely and include both Gate 1 steps in the same reply rather than skipping). User rules outrank host Orchestrator/plan-execute small-followup shortcuts: if Gate 1 is not yet confirmed in this session, execute Gate 1 before any edit, mutating command, or exit_plan_mode:")
    [void]$builder.AppendLine('> 1. **Context-Reset Confirmation**: Ask whether the current task extends the previous coding round, and if not, whether to `forget/compress context` (in the user''s active language):')
    [void]$builder.AppendLine(">    - Chinese: '$zhStartupPrompt'")
    [void]$builder.AppendLine(">    - English: 'Does the current task extend the previous coding round? If not, please confirm whether to forget/compress context.'")
    [void]$builder.AppendLine('> 2. **Autonomous Role Recommendation & Dual-Axis Subagent Squads (`role-persona-router` / `contracts/role-personas.json`)**: Analyze the project domain, recommend the #1 best-fit Lead Role (with a 1-sentence rationale; plus a 1-line Supporting Subagent Squad for complex cross-domain tasks), and present the 12-role menu as a clean 1-per-line list (never a single wrapped/pipe-joined line or backtick wall):')
    $rolePersonasPath = [IO.Path]::Combine($RepoRoot, 'contracts', 'role-personas.json')
    $rolePersonasData = Get-Content -Raw -Encoding UTF8 -Path $rolePersonasPath | ConvertFrom-Json
    foreach ($role in @($rolePersonasData.lead_roles | Sort-Object { [int]$_.number })) {
        [void]$builder.AppendLine(">    - [$($role.number)] $($role.title)")
    }
    [void]$builder.AppendLine('>    When spawning subagents, assign BOTH execution posture (`explore|plan|implement|review|verify`) and specialist sub-role (`[1]-[12]`, `codebase-explorer`, or `independent-verifier`), propagate `Bound Skills`, enforce disjoint write ownership, and keep `max_depth = 1`.')
    [void]$builder.AppendLine(">")
    [void]$builder.AppendLine("> **Gate 2 $emDash Pure UI Design (``ui-ux-pro-max``) + Mandatory Text-to-Image Preview Gate (Blocking Before UI Code)**:")
    [void]$builder.AppendLine('> Before writing or modifying production frontend/UI code for any new UI or substantial redesign (unless the user explicitly opts out): (a) run `product-requirements-grilling` one question at a time -> (b) run `ui-ux-pro-max` (`skills/design/ui-ux-pro-max/SKILL.md`) to derive a pure UI/UX design specification (industry color palette, font pairing, grid anatomy) -> (c) combine that specification with `imagegen` / `image-generator` / `multimodal-media-director` / `nano-banana-pro` to generate a visual UI mockup image saved/moved strictly inside project-local `.specify/mockups/` (NEVER left in host conversation/brain history) -> (d) obtain user approval before writing UI code (if requirements change after mockup approval, reopen via `skill-enforcement.ps1` and re-approve mockup or recorded delta-confirmation); (e) enforce real-world media download + `read_file` visual inspection for real-world SVGs/Canvas/animations and side-by-side Design QA (`P0`/`P1`/`P2` blocking loop) after implementation.')
    [void]$builder.AppendLine(">")
    [void]$builder.AppendLine("> **Gate 3 $emDash On-Demand Domain Dispatch, Single-Entry Pilots & Lazy Readiness**:")
    [void]$builder.AppendLine('> **DEFAULT SHORT LOOP**: Greeting / pure Q&A runs **0 scripts** (NO `skill-radar --online`, NO `exp-manager`, NO `causal-ledger`, NO `git fetch`). Trivial fix / small feature / small refactor (`<=3 files`, no schema/public-API/arch change) runs `1=classify -> 2=ask 1 question if ambiguous -> 3=concise plan -> 4=minimal edit -> 5=targeted verification`. Hard gates stay locked: Gate 2 UI mockup-before-code, claim-vs-verified evidence closure, and consent before install/update + `@hard` safety.')
    [void]$builder.AppendLine('> **ON-DEMAND DISPATCH (`cmap.js route`) & SINGLE-ENTRY DOMAINS (8)**: Run `cmap.js route "<intent>"` ONLY when a task enters a specialized domain (UI, AppSec, CI, Office, Viz, Game, Decompile, Media, Novel, Manga, Career, Diagram) and load **ONE** matched entry (`exp/builtin/*.cmap` OR `SKILL.md`, never both). Single-entry domains: `code-simplifier`->`code-refinement-core`, `appsec-review`->`appsec-review-core`, `gh-pr-ci-triage`->`gh-pr-ci-sop`, `chrome-extensions`->`chrome-mv3-pitfalls`, `diagram-flowchart-architect`->`diagram-clarity-core`, `career-job-search`->`career-resume-craft`, `novel-story-architect`->`novel-story-craft`, `web-game-studio`->`game-gameplay-feel`.')
    [void]$builder.AppendLine('> **ON-DEMAND READINESS & EXPERIENCE**: Run `skill-radar.js preflight` ONLY on unfamiliar stacks or explicit skill/update audits inside a real project root (never on greetings/Q&A or user home directory; default offline, `--online` only when checking gaps/updates) and honor `@consent_bundle`. Skip `exp-manager.js assign` on `greeting|read_only|trivial_fix|small_feature|small_refactor`; run it only for multi-file features or specialized domains (default `.cmap/exp/`, `promote` for `exp/builtin/`).')
    [void]$builder.AppendLine(">")
    [void]$builder.AppendLine("> **Gate 4 $emDash Scoped ``@cmap/1`` Memory, Sync & Causal Ledger (Multi-File Coding / Repo Mutations Only)**:")
    [void]$builder.AppendLine('> Skip on greetings/Q&A/trivial 1-line edits. Before multi-file coding: run `git fetch --prune`, prefer `.cmap/` paged index (`cmap.js build|locate|page`), and run `causal-ledger.js detect` on architectural/multi-file changes (asking user on `non_agentlogic`/`legacy_agentlogic`) to record outcomes in `.cmap/causal.jsonl`. Run `error-ledger.js match` only when hitting a failure.')
    [void]$builder.AppendLine()
    [void]$builder.AppendLine("This is a generated primary-logic bundle. Regenerate it from scripts/build-profile.ps1 instead of editing it by hand.")
    [void]$builder.AppendLine()

    foreach ($relativePath in $files) {
        $fullPath = $RepoRoot
        foreach ($seg in $relativePath.Split('/')) { $fullPath = Join-Path $fullPath $seg }
        if (-not (Test-Path $fullPath)) {
            throw "Profile file missing: $relativePath"
        }

        $content = Get-Content -Raw -Encoding UTF8 -Path $fullPath
        if ($relativePath.EndsWith('.json', [System.StringComparison]::OrdinalIgnoreCase)) {
            $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
            if ($nodeCmd) {
                $nodeOut = & $nodeCmd.Source -e "const fs=require('fs');process.stdout.write(JSON.stringify(JSON.parse(fs.readFileSync(process.argv[1],'utf8'))));" $fullPath
                if ($LASTEXITCODE -ne 0) {
                    throw "Node JSON canonicalization failed for '$relativePath'."
                }
                $content = ($nodeOut -join "`n")
            } else {
                $parsedJson = $content | ConvertFrom-Json
                $content = $parsedJson | ConvertTo-Json -Depth 30 -Compress
                $content = $content.Replace('\u0027', "'").Replace('\u003c', '<').Replace('\u003e', '>').Replace('\u0026', '&')
            }
        }
        [void]$builder.AppendLine("---")
        [void]$builder.AppendLine()
        [void]$builder.AppendLine("## BEGIN FILE: $relativePath")
        [void]$builder.AppendLine()
        [void]$builder.AppendLine($content.TrimEnd())
        [void]$builder.AppendLine()
        [void]$builder.AppendLine("## END FILE: $relativePath")
        [void]$builder.AppendLine()
    }

    return [System.Text.RegularExpressions.Regex]::Replace($builder.ToString(), "\r\n|\r|\n", "`n")
}

$repoRoot = Get-RepoRoot
$manifest = Get-Manifest -RepoRoot $repoRoot
$resolvedOutputPath = Resolve-OutputPath -RepoRoot $repoRoot -Manifest $manifest -TargetHost $TargetHost -RequestedOutputPath $OutputPath
$bundle = Build-Bundle -RepoRoot $repoRoot -Manifest $manifest -ProfileName $ProfileName -TargetHost $TargetHost

if ($Verify) {
    if (-not (Test-Path $resolvedOutputPath)) {
        throw "Generated bundle is missing: $resolvedOutputPath"
    }

    $existingBundle = [System.IO.File]::ReadAllText($resolvedOutputPath)
    $normalizedExistingBundle = [System.Text.RegularExpressions.Regex]::Replace($existingBundle, "\r\n|\r|\n", "`n")
    if (-not [string]::Equals($normalizedExistingBundle, $bundle, [System.StringComparison]::Ordinal)) {
        throw "Generated bundle is stale: $resolvedOutputPath. Regenerate it with scripts/build-profile.ps1."
    }

    Write-Host "Verified profile '$ProfileName' for host '$TargetHost' -> $resolvedOutputPath"
    return
}

$outputDir = Split-Path -Parent $resolvedOutputPath
if ($outputDir) {
    New-Item -ItemType Directory -Force -Path $outputDir | Out-Null
}

[System.IO.File]::WriteAllText($resolvedOutputPath, $bundle, [System.Text.UTF8Encoding]::new($false))
Write-Host "Built profile '$ProfileName' for host '$TargetHost' -> $resolvedOutputPath"
