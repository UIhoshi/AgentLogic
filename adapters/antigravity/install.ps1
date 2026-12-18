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
    [string]$UserHome = $(if ($env:USERPROFILE) { $env:USERPROFILE } else { $HOME }),
    [switch]$NonInteractive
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
$installKind = 'fresh'
if (Test-Path -LiteralPath $bundlePath) {
    $priorBundleHead = Get-Content -LiteralPath $bundlePath -Encoding UTF8 -TotalCount 20 -ErrorAction SilentlyContinue
    $priorJoined = ($priorBundleHead -join "`n")
    $priorVerMatch = [regex]::Match($priorJoined, '(?m)^- Version:\s*(V[0-9A-Za-z._-]+)')
    $manifestObj = Get-Content -Raw -Encoding UTF8 -LiteralPath ([IO.Path]::Combine($repoRoot, 'manifest.json')) | ConvertFrom-Json
    $targetVer = [string]$manifestObj.current_version
    if ($priorVerMatch.Success -and $priorVerMatch.Groups[1].Value -eq $targetVer) {
        $installKind = 'same'
    } else {
        $installKind = 'upgrade'
    }
}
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
$statusLinePath = $null
$settingsPath = $null
$statusLineConfigured = $false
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
        if ($hookScriptResolved -match '[%"\s]') {
            $escapedHookSb = [System.Text.StringBuilder]::new()
            foreach ($ch in $hookScriptResolved.ToCharArray()) {
                $code = [int]$ch
                if (($code -ge 48 -and $code -le 57) -or ($code -ge 65 -and $code -le 90) -or ($code -ge 97 -and $code -le 122) -or $ch -eq '_' -or $ch -eq '.' -or $ch -eq '/' -or $ch -eq ':' -or $ch -eq '-') {
                    [void]$escapedHookSb.Append($ch)
                } else {
                    [void]$escapedHookSb.Append(('\u{0:x4}' -f $code))
                }
            }
            $hookCommand = ("node -e require('{0}')" -f $escapedHookSb.ToString())
        } else {
            $hookCommand = ('node "{0}"' -f $hookScriptResolved)
        }
    } else {
        $hookSq = "'" + $hookScriptResolved.Replace("'", "'\''") + "'"
        $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
        if ($nodeCmd -and $nodeCmd.Source) {
            $resolvedNodeExe = ([IO.Path]::GetFullPath($nodeCmd.Source)).Replace('\', '/')
            $nodeSq = "'" + $resolvedNodeExe.Replace("'", "'\''") + "'"
            $hookCommand = ('{0} {1}' -f $nodeSq, $hookSq)
        } else {
            $hookCommand = ('node {0}' -f $hookSq)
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

    # 2c. Deploy and register Antigravity CLI statusLine indicator in ~/.gemini/antigravity-cli/settings.json
    $statusLineSourceScript = [IO.Path]::Combine($repoRoot, 'adapters', 'antigravity', 'status-line.js')
    if (-not (Test-Path -LiteralPath $statusLineSourceScript)) {
        throw "Missing Antigravity statusLine source script: $statusLineSourceScript"
    }
    $statusLineTarget = [IO.Path]::Combine($UserHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'hooks', 'status-line.js')
    $statusLineDir = Split-Path -Parent $statusLineTarget
    if ($statusLineDir -and -not (Test-Path -LiteralPath $statusLineDir)) {
        New-Item -ItemType Directory -Force -Path $statusLineDir | Out-Null
    }
    Copy-Item -LiteralPath $statusLineSourceScript -Destination $statusLineTarget -Force
    $statusLinePath = $statusLineTarget
    $statusLineResolved = ([IO.Path]::GetFullPath($statusLineTarget)).Replace('\', '/')
    if ($isWin) {
        $escapedStatusLineSb = [System.Text.StringBuilder]::new()
        foreach ($ch in $statusLineResolved.ToCharArray()) {
            $code = [int]$ch
            if (($code -ge 48 -and $code -le 57) -or ($code -ge 65 -and $code -le 90) -or ($code -ge 97 -and $code -le 122) -or $ch -eq '_' -or $ch -eq '.' -or $ch -eq '/' -or $ch -eq ':' -or $ch -eq '-') {
                [void]$escapedStatusLineSb.Append($ch)
            } else {
                [void]$escapedStatusLineSb.Append(('\u{0:x4}' -f $code))
            }
        }
        $statusLineCommand = ("node -e require('{0}')" -f $escapedStatusLineSb.ToString())
    } else {
        $slSq = "'" + $statusLineResolved.Replace("'", "'\''") + "'"
        $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
        if ($nodeCmd -and $nodeCmd.Source) {
            $resolvedNodeExe = ([IO.Path]::GetFullPath($nodeCmd.Source)).Replace('\', '/')
            $nodeSq = "'" + $resolvedNodeExe.Replace("'", "'\''") + "'"
            $statusLineCommand = ('{0} {1}' -f $nodeSq, $slSq)
        } else {
            $statusLineCommand = ('node {0}' -f $slSq)
        }
    }

    $settingsPath = [IO.Path]::Combine($UserHome, '.gemini', 'antigravity-cli', 'settings.json')
    $settingsDir = Split-Path -Parent $settingsPath
    if ($settingsDir -and -not (Test-Path -LiteralPath $settingsDir)) {
        New-Item -ItemType Directory -Force -Path $settingsDir | Out-Null
    }
    $settingsMap = [ordered]@{}
    $settingsExisted = Test-Path -LiteralPath $settingsPath
    if ($settingsExisted) {
        $rawSettingsJson = Get-Content -Raw -Encoding UTF8 -LiteralPath $settingsPath
        if (-not [string]::IsNullOrWhiteSpace($rawSettingsJson)) {
            $parsedSettings = $null
            try {
                $parsedSettings = $rawSettingsJson | ConvertFrom-Json
            } catch {
                $bakDir = [IO.Path]::Combine($UserHome, '.agentlogic-backup', (Get-Date -Format 'yyyyMMdd-HHmmss'))
                New-Item -ItemType Directory -Force -Path $bakDir | Out-Null
                $bakPath = Join-Path $bakDir 'antigravity.settings.json.corrupt.bak'
                Copy-Item -LiteralPath $settingsPath -Destination $bakPath -Force
                throw "Existing '$settingsPath' is not valid JSON: $($_.Exception.Message). Backed up raw file to '$bakPath' and aborted without overwriting."
            }
            if ($null -eq $parsedSettings -or ($parsedSettings -is [System.Array]) -or ($parsedSettings -isnot [pscustomobject])) {
                $bakDir = [IO.Path]::Combine($UserHome, '.agentlogic-backup', (Get-Date -Format 'yyyyMMdd-HHmmss'))
                New-Item -ItemType Directory -Force -Path $bakDir | Out-Null
                $bakPath = Join-Path $bakDir 'antigravity.settings.json.corrupt.bak'
                Copy-Item -LiteralPath $settingsPath -Destination $bakPath -Force
                throw "Existing '$settingsPath' must be a JSON object. Backed up raw file to '$bakPath' and aborted without overwriting."
            }
            foreach ($prop in $parsedSettings.PSObject.Properties) {
                $settingsMap[$prop.Name] = $prop.Value
            }
        }
    }

    $existingStatusLine = if ($settingsMap.Contains('statusLine')) { $settingsMap['statusLine'] } else { $null }
    $existingCmdNorm = ''
    $existingEnabled = $false
    if ($null -ne $existingStatusLine -and ($existingStatusLine -is [pscustomobject])) {
        if ($existingStatusLine.PSObject.Properties.Name -contains 'command' -and $null -ne $existingStatusLine.command) {
            $existingCmdNorm = ([string]$existingStatusLine.command).Replace('\', '/')
        }
        if ($existingStatusLine.PSObject.Properties.Name -contains 'enabled') {
            $existingEnabled = [bool]$existingStatusLine.enabled
        }
    }
    $isAgentLogicStatusLine = $existingCmdNorm.IndexOf('AgentLogic/hooks/status-line.js', [System.StringComparison]::OrdinalIgnoreCase) -ge 0
    $hasCustomThirdPartyStatusLine = $existingEnabled -and (-not [string]::IsNullOrWhiteSpace($existingCmdNorm)) -and (-not $isAgentLogicStatusLine)

    if ($hasCustomThirdPartyStatusLine) {
        $statusLineConfigured = $false
        Write-Host "Preserved existing custom statusLine in '$settingsPath'. Deployed AgentLogic statusLine script to: $statusLineResolved" -ForegroundColor Yellow
    } else {
        if ($settingsExisted -and (-not $isAgentLogicStatusLine)) {
            $bakDir = [IO.Path]::Combine($UserHome, '.agentlogic-backup', (Get-Date -Format 'yyyyMMdd-HHmmss'))
            New-Item -ItemType Directory -Force -Path $bakDir | Out-Null
            $bakPath = Join-Path $bakDir 'antigravity.settings.json.bak'
            Copy-Item -LiteralPath $settingsPath -Destination $bakPath -Force
        }
        $settingsMap['statusLine'] = [ordered]@{
            type = 'command'
            command = $statusLineCommand
            enabled = $true
            stack_with_default = $true
        }
        [System.IO.File]::WriteAllText($settingsPath, (($settingsMap | ConvertTo-Json -Depth 10) + "`n"), $utf8NoBom)
        $statusLineConfigured = $true
    }

    $hygieneScript = [IO.Path]::Combine($enforcementTarget, 'scripts', 'history-hygiene.js')
    if (Test-Path -LiteralPath $hygieneScript) {
        $manifestObj2 = Get-Content -Raw -Encoding UTF8 -LiteralPath ([IO.Path]::Combine($repoRoot, 'manifest.json')) | ConvertFrom-Json
        $hygieneArgs = @(
            $hygieneScript,
            'interactive-install-check',
            '--user-home', $UserHome,
            '--version', [string]$manifestObj2.current_version,
            '--install-kind', $installKind
        )
        if ($NonInteractive) {
            $hygieneArgs += '--non-interactive'
        }
        & node @hygieneArgs
        if ($LASTEXITCODE -ne 0) { throw "history-hygiene.js interactive-install-check failed with exit code $LASTEXITCODE." }
    }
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
    Write-Host "Deployed Antigravity statusLine script at: $statusLinePath"
    if ($statusLineConfigured) {
        Write-Host "Configured Antigravity CLI statusLine (stack_with_default=true) at: $settingsPath"
    }
}
Write-Host "Skill governance inventory: complete (no archive moves applied)"
