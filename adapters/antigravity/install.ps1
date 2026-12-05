# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.

param(
    [string]$ProfileName = "core-enhanced",
    [string]$TargetPath,
    [string]$UserHome = $(if ($env:USERPROFILE) { $env:USERPROFILE } else { $HOME })
)

$ErrorActionPreference = "Stop"
$psExe = if ($PSVersionTable.PSEdition -eq 'Core') { 'pwsh' } else { 'powershell' }

$repoRoot = (Resolve-Path ([IO.Path]::Combine($PSScriptRoot, '..', '..'))).Path
$buildScript = [IO.Path]::Combine($repoRoot, 'scripts', 'build-profile.ps1')
$skillsGovernanceScript = [IO.Path]::Combine($repoRoot, 'scripts', 'skills-governance.ps1')
$deploySkillScript = [IO.Path]::Combine($repoRoot, 'scripts', 'deploy-first-party-skill.ps1')
$deployEnforcementScript = [IO.Path]::Combine($repoRoot, 'scripts', 'deploy-skill-enforcement.ps1')
$hookScript = [IO.Path]::Combine($repoRoot, 'scripts', 'install-hook.ps1')
$skillsRoot = [IO.Path]::Combine($UserHome, '.gemini', 'skills')
$productSkillTarget = [IO.Path]::Combine($skillsRoot, 'product-requirements-grilling')
$enforcementTarget = [IO.Path]::Combine($UserHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'skill-enforcement')

if (-not $TargetPath) {
    $TargetPath = [IO.Path]::Combine($UserHome, '.gemini', 'GEMINI.md')
}
$defaultGlobalTarget = [IO.Path]::Combine($UserHome, '.gemini', 'GEMINI.md')
$isDefaultGlobalTarget = [string]::Equals([IO.Path]::GetFullPath($TargetPath), [IO.Path]::GetFullPath($defaultGlobalTarget), [System.StringComparison]::OrdinalIgnoreCase)

$bundlePath = [IO.Path]::Combine($UserHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'AGENTS_BUNDLE.md')
$bundleDir = Split-Path -Parent $bundlePath
if ($bundleDir) {
    New-Item -ItemType Directory -Force -Path $bundleDir | Out-Null
}

# 1. Build the profile bundle to the dedicated bundle path
& $psExe -NoProfile -ExecutionPolicy Bypass -File $buildScript -ProfileName $ProfileName -TargetHost antigravity -OutputPath $bundlePath
if ($LASTEXITCODE -ne 0) { throw "build-profile.ps1 failed with exit code $LASTEXITCODE." }
& $psExe -NoProfile -ExecutionPolicy Bypass -File $deploySkillScript -RepoRoot $repoRoot -TargetPath $productSkillTarget
if ($LASTEXITCODE -ne 0) { throw "deploy-first-party-skill.ps1 failed with exit code $LASTEXITCODE." }
& $psExe -NoProfile -ExecutionPolicy Bypass -File $deployEnforcementScript -RepoRoot $repoRoot -TargetPath $enforcementTarget
if ($LASTEXITCODE -ne 0) { throw "deploy-skill-enforcement.ps1 failed with exit code $LASTEXITCODE." }
& $psExe -NoProfile -ExecutionPolicy Bypass -File $deployEnforcementScript -RepoRoot $repoRoot -TargetPath $enforcementTarget -Verify
if ($LASTEXITCODE -ne 0) { throw "Skill enforcement payload verification failed with exit code $LASTEXITCODE." }
& $psExe -NoProfile -ExecutionPolicy Bypass -File $skillsGovernanceScript -TargetHost antigravity -UserHome $UserHome
if ($LASTEXITCODE -ne 0) { throw "skills-governance.ps1 failed with exit code $LASTEXITCODE." }

$configSkillsPath = $null
$configHooksPath = $null
if ($isDefaultGlobalTarget) {
    $utf8NoBom = [System.Text.UTF8Encoding]::new($false)

    # 2. Ensure ~/.gemini/config/skills.json registers resolved absolute skills path so deployed skills are discoverable across all workspaces
    $configDir = [IO.Path]::Combine($UserHome, '.gemini', 'config')
    if (-not (Test-Path -LiteralPath $configDir)) {
        New-Item -ItemType Directory -Force -Path $configDir | Out-Null
    }
    $configSkillsPath = [IO.Path]::Combine($configDir, 'skills.json')
    $resolvedSkillsPath = ([IO.Path]::GetFullPath($skillsRoot)).Replace('\', '/')
    $legacyTildePath = "~/.gemini/skills"
    $legacyBackslashPath = $skillsRoot.Replace('/', '\')

    $skillsConfigObj = $null
    if (Test-Path -LiteralPath $configSkillsPath) {
        $rawSkillsJson = Get-Content -Raw -Encoding UTF8 -LiteralPath $configSkillsPath
        if (-not [string]::IsNullOrWhiteSpace($rawSkillsJson)) {
            try {
                $skillsConfigObj = $rawSkillsJson | ConvertFrom-Json
            } catch {
                $bakDir = [IO.Path]::Combine($UserHome, '.agentlogic-backup', (Get-Date -Format 'yyyyMMdd-HHmmss'))
                New-Item -ItemType Directory -Force -Path $bakDir | Out-Null
                $bakPath = Join-Path $bakDir 'antigravity.skills.json.corrupt.bak'
                Copy-Item -LiteralPath $configSkillsPath -Destination $bakPath -Force
                throw "Existing '$configSkillsPath' is not valid JSON: $($_.Exception.Message). Backed up raw file to '$bakPath' and aborted without overwriting."
            }
            if ($null -eq $skillsConfigObj -or ($skillsConfigObj -is [System.Array]) -or ($skillsConfigObj -isnot [pscustomobject])) {
                $bakDir = [IO.Path]::Combine($UserHome, '.agentlogic-backup', (Get-Date -Format 'yyyyMMdd-HHmmss'))
                New-Item -ItemType Directory -Force -Path $bakDir | Out-Null
                $bakPath = Join-Path $bakDir 'antigravity.skills.json.corrupt.bak'
                Copy-Item -LiteralPath $configSkillsPath -Destination $bakPath -Force
                throw "Existing '$configSkillsPath' must be a JSON object. Backed up raw file to '$bakPath' and aborted without overwriting."
            }
        }
    }

    $migratedEntries = @()
    $seenPaths = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
    if ($skillsConfigObj -and ($skillsConfigObj.PSObject.Properties.Name -contains 'entries') -and $null -ne $skillsConfigObj.entries) {
        foreach ($entry in @($skillsConfigObj.entries)) {
            if (-not $entry -or [string]::IsNullOrWhiteSpace($entry.path)) { continue }
            $entryPath = [string]$entry.path
            $normalized = $entryPath.Replace('\', '/')
            if ($entryPath -eq $legacyTildePath -or [string]::Equals($normalized, $resolvedSkillsPath, [System.StringComparison]::OrdinalIgnoreCase) -or [string]::Equals($entryPath, $legacyBackslashPath, [System.StringComparison]::OrdinalIgnoreCase)) {
                if ($seenPaths.Add($resolvedSkillsPath)) {
                    $entry.path = $resolvedSkillsPath
                    $migratedEntries += $entry
                }
            } else {
                if ($seenPaths.Add($normalized)) {
                    $migratedEntries += $entry
                }
            }
        }
    }
    if (-not $seenPaths.Contains($resolvedSkillsPath)) {
        $migratedEntries += [pscustomobject]@{ path = $resolvedSkillsPath }
    }
    if (-not $skillsConfigObj) {
        $skillsConfigObj = [pscustomobject]@{ entries = @($migratedEntries) }
    } else {
        $skillsConfigObj | Add-Member -Force -NotePropertyName entries -NotePropertyValue @($migratedEntries)
    }
    [System.IO.File]::WriteAllText($configSkillsPath, (($skillsConfigObj | ConvertTo-Json -Depth 10) + "`n"), $utf8NoBom)

    # 2b. Deploy and register Antigravity native SessionStart hook in ~/.gemini/config/hooks.json
    $hookSourceScript = [IO.Path]::Combine($repoRoot, 'adapters', 'antigravity', 'session-start-hook.js')
    if (-not (Test-Path -LiteralPath $hookSourceScript)) {
        throw "Missing Antigravity SessionStart hook source script: $hookSourceScript"
    }
    $hookScriptTarget = [IO.Path]::Combine($UserHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'hooks', 'session-start.js')
    $hookScriptDir = Split-Path -Parent $hookScriptTarget
    if ($hookScriptDir -and -not (Test-Path -LiteralPath $hookScriptDir)) {
        New-Item -ItemType Directory -Force -Path $hookScriptDir | Out-Null
    }
    Copy-Item -LiteralPath $hookSourceScript -Destination $hookScriptTarget -Force
    $hookScriptResolved = ([IO.Path]::GetFullPath($hookScriptTarget)).Replace('\', '/')
    $isWin = ($env:OS -eq 'Windows_NT')
    if ($isWin) {
        $hookCommand = ('node "{0}"' -f $hookScriptResolved)
    } else {
        $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
        if ($nodeCmd -and $nodeCmd.Source) {
            $resolvedNodeExe = ([IO.Path]::GetFullPath($nodeCmd.Source)).Replace('\', '/')
            $hookCommand = ('"{0}" "{1}"' -f $resolvedNodeExe, $hookScriptResolved)
        } else {
            $hookCommand = ('node "{0}"' -f $hookScriptResolved)
        }
    }

    $configHooksPath = [IO.Path]::Combine($configDir, 'hooks.json')
    $hooksMap = [ordered]@{}
    if (Test-Path -LiteralPath $configHooksPath) {
        $rawHooksJson = Get-Content -Raw -Encoding UTF8 -LiteralPath $configHooksPath
        if (-not [string]::IsNullOrWhiteSpace($rawHooksJson)) {
            $parsedHooks = $null
            try {
                $parsedHooks = $rawHooksJson | ConvertFrom-Json
            } catch {
                $bakDir = [IO.Path]::Combine($UserHome, '.agentlogic-backup', (Get-Date -Format 'yyyyMMdd-HHmmss'))
                New-Item -ItemType Directory -Force -Path $bakDir | Out-Null
                $bakPath = Join-Path $bakDir 'antigravity.hooks.json.corrupt.bak'
                Copy-Item -LiteralPath $configHooksPath -Destination $bakPath -Force
                throw "Existing '$configHooksPath' is not valid JSON: $($_.Exception.Message). Backed up raw file to '$bakPath' and aborted without overwriting."
            }
            if ($null -eq $parsedHooks -or ($parsedHooks -is [System.Array]) -or ($parsedHooks -isnot [pscustomobject])) {
                $bakDir = [IO.Path]::Combine($UserHome, '.agentlogic-backup', (Get-Date -Format 'yyyyMMdd-HHmmss'))
                New-Item -ItemType Directory -Force -Path $bakDir | Out-Null
                $bakPath = Join-Path $bakDir 'antigravity.hooks.json.corrupt.bak'
                Copy-Item -LiteralPath $configHooksPath -Destination $bakPath -Force
                throw "Existing '$configHooksPath' must be a JSON object. Backed up raw file to '$bakPath' and aborted without overwriting."
            }
            foreach ($prop in $parsedHooks.PSObject.Properties) {
                $hooksMap[$prop.Name] = $prop.Value
            }
        }
    }
    $hooksMap['agentlogic-startup'] = [ordered]@{
        enabled = $true
        SessionStart = @(
            [ordered]@{
                type = 'command'
                command = $hookCommand
                timeout = 10
            }
        )
    }
    [System.IO.File]::WriteAllText($configHooksPath, (($hooksMap | ConvertTo-Json -Depth 10) + "`n"), $utf8NoBom)
}

# 3. Install/update bounded AgentLogic delegation hook without clobbering user rules
$targets = @($TargetPath)
if ($isDefaultGlobalTarget) {
    $legacyTarget = [IO.Path]::Combine($UserHome, '.gemini', 'AgentLogic', 'GEMINI.md')
    $targets += $legacyTarget
}

foreach ($target in $targets) {
    & $psExe -NoProfile -ExecutionPolicy Bypass -File $hookScript -TargetHost antigravity -TargetPath $target -RepoRoot $repoRoot -BundlePath $bundlePath -SkillsRoot $skillsRoot -EnforcementRoot $enforcementTarget -UserHome $UserHome
    if ($LASTEXITCODE -ne 0) { throw "install-hook.ps1 failed for '$target' with exit code $LASTEXITCODE." }
}

Write-Host "Built Antigravity-ready AgentLogic bundle."
Write-Host "Bundle path: $bundlePath"
Write-Host "Workspace rule hook configured at: $TargetPath"
if ($isDefaultGlobalTarget) {
    Write-Host "Registered global skills discovery at: $configSkillsPath"
    Write-Host "Registered Antigravity SessionStart hook at: $configHooksPath"
}
Write-Host "Skill governance inventory: complete (no archive moves applied)"
