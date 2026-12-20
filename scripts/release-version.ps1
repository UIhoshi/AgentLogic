# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.

[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern("^V[0-9A-Za-z._-]+$")]
    [string]$NewVersion,
    [string]$RepoRoot,
    [switch]$SkipVersionFileCopy
)

$ErrorActionPreference = "Stop"

if (-not $RepoRoot) {
    $RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}

function Read-Utf8File {
    param([string]$Path)
    return [System.IO.File]::ReadAllText($Path, [System.Text.UTF8Encoding]::new($false))
}

function Write-Utf8File {
    param(
        [string]$Path,
        [string]$Content
    )

    [System.IO.File]::WriteAllText($Path, $Content, [System.Text.UTF8Encoding]::new($false))
}

function Replace-InFile {
    param(
        [string]$Path,
        [string]$OldValue,
        [string]$NewValue
    )

    $content = Read-Utf8File -Path $Path
    $updated = $content.Replace($OldValue, $NewValue)
    if ($updated -ne $content) {
        if ($PSCmdlet.ShouldProcess($Path, "Replace '$OldValue' with '$NewValue'")) {
            Write-Utf8File -Path $Path -Content $updated
        }
    }
}

$manifestPath = Join-Path $RepoRoot "manifest.json"
if (-not (Test-Path $manifestPath)) {
    throw "manifest.json not found at $manifestPath"
}

$manifest = Get-Content -Raw -Encoding UTF8 -Path $manifestPath | ConvertFrom-Json
$oldVersion = [string]$manifest.current_version
$oldMainLogicFile = [string]$manifest.main_logic_file
$oldVersionFileToken = ($oldVersion -replace '\.', '_')
$newVersionFileToken = ($NewVersion -replace '\.', '_')
if ($oldMainLogicFile.StartsWith('kernel/')) {
    $oldVersionToken = "00_version_{0}" -f ($oldVersion.ToLowerInvariant() -replace '\.', '_')
    $newVersionToken = "00_version_{0}" -f ($NewVersion.ToLowerInvariant() -replace '\.', '_')
    $newMainLogicFile = "kernel/{0}.cmap" -f $newVersionToken
} else {
    $newMainLogicFile = "versions/AgentLogic_{0}.md" -f $newVersionFileToken
    $oldVersionToken = "AgentLogic_{0}" -f $oldVersionFileToken
    $newVersionToken = "AgentLogic_{0}" -f $newVersionFileToken
}

if ($oldVersion -eq $NewVersion) {
    throw "NewVersion matches the current version '$oldVersion'."
}

$oldMainLogicPath = Join-Path $RepoRoot $oldMainLogicFile
$newMainLogicPath = Join-Path $RepoRoot $newMainLogicFile

if (-not (Test-Path $oldMainLogicPath)) {
    throw "Current main logic file not found: $oldMainLogicFile"
}

if ((Test-Path $newMainLogicPath) -and -not $SkipVersionFileCopy) {
    throw "Target version file already exists: $newMainLogicFile"
}

if (-not $SkipVersionFileCopy) {
    $versionContent = Read-Utf8File -Path $oldMainLogicPath
    $versionContent = $versionContent.Replace($oldVersionToken, $newVersionToken)
    $versionContent = $versionContent.Replace($oldMainLogicFile, $newMainLogicFile)
    $versionContent = $versionContent.Replace($oldVersion, $NewVersion)

    if ($PSCmdlet.ShouldProcess($newMainLogicPath, "Create new version file from $oldMainLogicFile")) {
        $newMainLogicDir = Split-Path -Parent $newMainLogicPath
        if ($newMainLogicDir) {
            New-Item -ItemType Directory -Force -Path $newMainLogicDir | Out-Null
        }
        Write-Utf8File -Path $newMainLogicPath -Content $versionContent
    }
}

$manifest.current_version = $NewVersion
$manifest.main_logic_file = $newMainLogicFile

foreach ($profile in $manifest.profiles.PSObject.Properties.Value) {
    for ($i = 0; $i -lt $profile.files.Count; $i++) {
        if ($profile.files[$i] -eq $oldMainLogicFile) {
            $profile.files[$i] = $newMainLogicFile
        }
    }
}
if ($manifest.optional_modules -and ($manifest.optional_modules.PSObject.Properties.Name -contains 'machine_native_kernel')) {
    $mnk = @($manifest.optional_modules.machine_native_kernel)
    for ($i = 0; $i -lt $mnk.Count; $i++) {
        if ($mnk[$i] -eq $oldMainLogicFile) {
            $mnk[$i] = $newMainLogicFile
        }
    }
    $manifest.optional_modules.machine_native_kernel = $mnk
}

if ($PSCmdlet.ShouldProcess($manifestPath, "Update manifest current_version and main_logic_file")) {
    $manifestJson = $manifest | ConvertTo-Json -Depth 10
    Write-Utf8File -Path $manifestPath -Content ($manifestJson + "`r`n")
}

$skillUsagePath = Join-Path $RepoRoot ".agentlogic\skill-usage.json"
if (Test-Path -LiteralPath $skillUsagePath) {
    $suObj = Get-Content -Raw -Encoding UTF8 -LiteralPath $skillUsagePath | ConvertFrom-Json
    if ($suObj.reviewed_commit -eq $oldVersion) {
        $suObj.reviewed_commit = $NewVersion
        if ($PSCmdlet.ShouldProcess($skillUsagePath, "Update reviewed_commit to $NewVersion")) {
            Write-Utf8File -Path $skillUsagePath -Content (($suObj | ConvertTo-Json -Depth 10) + "`n")
        }
    }
}

$gitPrefix = (Join-Path $RepoRoot ".git") + [System.IO.Path]::DirectorySeparatorChar
$distPrefix = (Join-Path $RepoRoot "dist") + [System.IO.Path]::DirectorySeparatorChar
$refPrefix = (Join-Path $RepoRoot "reference") + [System.IO.Path]::DirectorySeparatorChar
$specifyPrefix = (Join-Path $RepoRoot ".specify") + [System.IO.Path]::DirectorySeparatorChar
$learningsPrefix = (Join-Path $RepoRoot ".learnings") + [System.IO.Path]::DirectorySeparatorChar
$versionsPrefix = (Join-Path $RepoRoot "versions") + [System.IO.Path]::DirectorySeparatorChar
$skillsPrefix = (Join-Path $RepoRoot "skills") + [System.IO.Path]::DirectorySeparatorChar
$changelogPath = Join-Path $RepoRoot "CHANGELOG.md"

$targetFiles = @()
$targetFiles += Get-ChildItem -Path $RepoRoot -Recurse -File -Filter *.md |
    Where-Object {
        $_.FullName -ne $oldMainLogicPath -and
        $_.FullName -ne $changelogPath -and
        -not $_.FullName.StartsWith($gitPrefix, [System.StringComparison]::OrdinalIgnoreCase) -and
        -not $_.FullName.StartsWith($distPrefix, [System.StringComparison]::OrdinalIgnoreCase) -and
        -not $_.FullName.StartsWith($refPrefix, [System.StringComparison]::OrdinalIgnoreCase) -and
        -not $_.FullName.StartsWith($specifyPrefix, [System.StringComparison]::OrdinalIgnoreCase) -and
        -not $_.FullName.StartsWith($learningsPrefix, [System.StringComparison]::OrdinalIgnoreCase) -and
        -not $_.FullName.StartsWith($versionsPrefix, [System.StringComparison]::OrdinalIgnoreCase) -and
        -not $_.FullName.StartsWith($skillsPrefix, [System.StringComparison]::OrdinalIgnoreCase)
    }
$kernelDir = Join-Path $RepoRoot "kernel"
if (Test-Path -LiteralPath $kernelDir) {
    $targetFiles += Get-ChildItem -Path $kernelDir -File -Filter *.cmap |
        Where-Object { $_.FullName -ne $oldMainLogicPath }
}

foreach ($file in $targetFiles) {
    Replace-InFile -Path $file.FullName -OldValue $oldMainLogicFile -NewValue $newMainLogicFile
    Replace-InFile -Path $file.FullName -OldValue $oldVersionToken -NewValue $newVersionToken
}

# Version labels belong only to active entry/install surfaces. Historical specifications and
# historical version files must keep their original version references.
foreach ($relativePath in @("README.md", "AGENTS.md", "kernel/01_entry_and_gates.cmap", "kernel/06_memory_and_maps.cmap", "kernel/07_publishing_and_release.cmap")) {
    $path = Join-Path $RepoRoot $relativePath
    if (Test-Path $path) {
        Replace-InFile -Path $path -OldValue $oldVersion -NewValue $NewVersion
    }
}

Write-Host "Prepared AgentLogic release update."
Write-Host "Old version: $oldVersion"
Write-Host "New version: $NewVersion"
Write-Host "Main logic file: $newMainLogicFile"
Write-Host "Next step: run scripts/maintainer-check.ps1, scripts/audit-skill-duplicates.ps1 -FailOnCandidates, and install.ps1 across antigravity/codex."
