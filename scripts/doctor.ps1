# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.

param(
    [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
)

$ErrorActionPreference = "Stop"

function Write-Status {
    param(
        [string]$Label,
        [bool]$Ok,
        [string]$Detail = ""
    )

    $state = if ($Ok) { "OK" } else { "MISSING" }
    if ($Detail) {
        Write-Host ("{0}: {1} - {2}" -f $Label, $state, $Detail)
    }
    else {
        Write-Host ("{0}: {1}" -f $Label, $state)
    }
}

function Test-RelativePath {
    param([string]$RelativePath)
    return Test-Path (Join-Path $RepoRoot $RelativePath)
}

$manifestPath = Join-Path $RepoRoot "manifest.json"

Write-Host "AgentLogic Doctor"
Write-Host "================="
Write-Host "Repo root: $RepoRoot"
Write-Host ""

Write-Status -Label "Repository root" -Ok (Test-RelativePath "README.md") -Detail "README.md"
Write-Status -Label "Agent entry" -Ok (Test-RelativePath "AGENTS.md") -Detail "AGENTS.md"
Write-Status -Label "Stable kernel entry" -Ok (Test-RelativePath "kernel/01_entry_and_gates.cmap") -Detail "kernel/01_entry_and_gates.cmap"
Write-Status -Label "Compiled kernel" -Ok (Test-RelativePath "dist/kernel/agentlogic.cmap") -Detail "dist/kernel/agentlogic.cmap"
Write-Status -Label "Root installer" -Ok (Test-RelativePath "install.ps1") -Detail "install.ps1"
Write-Status -Label "Manifest" -Ok (Test-Path $manifestPath) -Detail "manifest.json"
Write-Host ""

if (-not (Test-Path $manifestPath)) {
    throw "manifest.json was not found. Run this command from the AgentLogic repository root or pass -RepoRoot."
}

$manifest = Get-Content -Raw -Encoding UTF8 -Path $manifestPath | ConvertFrom-Json

Write-Host "Package"
Write-Host "-------"
Write-Host "Name: $($manifest.name)"
Write-Host "Role: $($manifest.role)"
Write-Host "Stable entry: $($manifest.entry)"
Write-Host "Current version: $($manifest.current_version)"
Write-Host "Main logic file: $($manifest.main_logic_file)"
Write-Host "Default profile: $($manifest.default_profile)"
Write-Host ""

Write-Host "Supported hosts"
Write-Host "---------------"
foreach ($adapter in $manifest.adapters.PSObject.Properties) {
    $hostName = $adapter.Name
    $adapterPath = $adapter.Value
    $exists = Test-RelativePath $adapterPath
    $output = $manifest.host_outputs.$hostName
    $command = "powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -TargetHost $hostName"

    Write-Host "- $hostName"
    Write-Host "  Adapter: $adapterPath"
    Write-Host "  Adapter exists: $exists"
    Write-Host "  Output: $output"
    Write-Host "  Command: $command"
}
Write-Host ""

$detected = @()
if ($env:CODEX_HOME -or (Test-Path (Join-Path $HOME ".codex"))) {
    $detected += "codex"
}
if ($env:CLAUDE_CONFIG_DIR -or (Test-Path (Join-Path $HOME ".claude"))) {
    $detected += "claude"
}
if ((Test-Path ([IO.Path]::Combine($HOME, '.gemini', 'antigravity-cli'))) -or
    (Test-Path ([IO.Path]::Combine($HOME, '.gemini', 'GEMINI.md'))) -or
    (Test-Path ([IO.Path]::Combine($HOME, '.gemini', 'AgentLogic', 'GEMINI.md')))) {
    $detected += "antigravity"
}

Write-Host "Local host hints"
Write-Host "----------------"
if ($detected.Count -gt 0) {
    Write-Host ("Detected possible host(s): {0}" -f ($detected -join ", "))
}
else {
    Write-Host "No host-specific directory or environment variable was detected."
}

$recommendedHost = if ($detected.Count -gt 0) { $detected[0] } else { "generic" }
Write-Host ""
Write-Host "Recommended next command"
Write-Host "------------------------"
Write-Host ("powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -TargetHost {0}" -f $recommendedHost)
Write-Host ""
Write-Host "Validation command"
Write-Host "------------------"
Write-Host "powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\validate-package.ps1"
Write-Host ""
Write-Host "Skill governance command"
Write-Host "------------------------"
Write-Host ("powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\skills-governance.ps1 -TargetHost {0}" -f $recommendedHost)
Write-Host "Run this inventory on fresh installs and host-local logic updates; use -Apply only after reviewing archive moves."
Write-Host "This pass governs the host-local skill zone only; it does not define portable repository truth."
Write-Host ""
Write-Host "Tool & skill readiness preflight"
Write-Host "--------------------------------"
Write-Host "node .\scripts\skill-radar.js preflight --project ."

$hygieneScript = Join-Path $RepoRoot "scripts\history-hygiene.js"
if ((Test-Path -LiteralPath $hygieneScript) -and (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host ""
    Write-Host "History & artifact hygiene"
    Write-Host "--------------------------"
    & node $hygieneScript scan
    Write-Host "Preview cleanup: node .\scripts\history-hygiene.js scan --days 30"
    Write-Host "Rescue design mockups: node .\scripts\history-hygiene.js rescue-artifacts --days 30 --apply"
    Write-Host "Apply cleanup: node .\scripts\history-hygiene.js prune --days 30 --apply"
}

if (Get-Command node -ErrorAction SilentlyContinue) {
    Write-Host ""
    Write-Host "Additive Modules (Experience / Error Ledger / CLI Tools)"
    Write-Host "----------------------------------------------------------"
    $expScript = Join-Path $RepoRoot "scripts\exp-manager.js"
    if (Test-Path -LiteralPath $expScript) {
        $expJson = (& node $expScript list --project $RepoRoot --json) -join "`n"
        if ($LASTEXITCODE -eq 0 -and $expJson) {
            $expData = $expJson | ConvertFrom-Json
            $expIds = @($expData.packs | ForEach-Object { $_.id }) -join ", "
            Write-Host ("Experience packs: {0} ({1})" -f $expData.count, $expIds)
        }
    }
    $errScript = Join-Path $RepoRoot "scripts\error-ledger.js"
    if (Test-Path -LiteralPath $errScript) {
        $errJson = (& node $errScript check --project $RepoRoot --json) -join "`n"
        if ($LASTEXITCODE -eq 0 -and $errJson) {
            $errData = $errJson | ConvertFrom-Json
            Write-Host ("Error ledger: ok={0}, unique={1}, open={2}, promoted={3}" -f $errData.ok, $errData.stats.uniqueErrors, $errData.stats.open, $errData.stats.promoted)
        }
    }
    $toolScript = Join-Path $RepoRoot "scripts\tool-runtime.js"
    if (Test-Path -LiteralPath $toolScript) {
        $toolJson = (& node $toolScript detect --role 1 --json) -join "`n"
        if ($LASTEXITCODE -eq 0 -and $toolJson) {
            $toolData = $toolJson | ConvertFrom-Json
            $mgrs = @($toolData.available_managers) -join ", "
            Write-Host ("CLI tools (Role 1): missing={0}/{1}, managers=[{2}]" -f $toolData.missing_count, @($toolData.tools).Count, $mgrs)
            Write-Host "Inspect tools: node .\scripts\tool-runtime.js detect --role 1"
        }
    }
}
