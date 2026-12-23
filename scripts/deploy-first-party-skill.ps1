# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.
param(
    [Parameter(Mandatory)][string]$RepoRoot,
    [Parameter(Mandatory)][string]$TargetPath
)
$ErrorActionPreference = 'Stop'
$capPath = [IO.Path]::Combine($RepoRoot, 'contracts', 'host-skill-capabilities.json')
if (-not (Test-Path -LiteralPath $capPath)) { throw "Missing host skill capabilities contract: $capPath" }
$cap = Get-Content -Raw -Encoding UTF8 -LiteralPath $capPath | ConvertFrom-Json
$primaryRel = ([string]$cap.source).TrimStart('/')
$source = $RepoRoot
foreach ($seg in $primaryRel.Split('/')) { $source = Join-Path $source $seg }
if (-not (Test-Path (Join-Path $source 'SKILL.md'))) { throw "Missing first-party product requirements skill: $source" }
$parent = Split-Path -Parent $TargetPath
if (-not $parent) { throw "Skill target must have a parent directory: $TargetPath" }
New-Item -ItemType Directory -Force -Path $parent | Out-Null
if (Test-Path $TargetPath) { Remove-Item -LiteralPath $TargetPath -Recurse -Force }
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$textExts = @('.md', '.yaml', '.yml', '.json', '.txt', '.js', '.mjs', '.cjs', '.ts', '.ps1', '.py', '.sh', '.css', '.html', '.svg', '.xml', '.cmap')

function Normalize-DeployedTextFilesLf {
    param([Parameter(Mandatory)][string]$RootDir)
    if (-not (Test-Path -LiteralPath $RootDir)) { return }
    foreach ($f in @(Get-ChildItem -LiteralPath $RootDir -Recurse -File -ErrorAction SilentlyContinue)) {
        if ($textExts -notcontains $f.Extension.ToLowerInvariant()) { continue }
        $raw = [System.IO.File]::ReadAllText($f.FullName, $utf8NoBom)
        if ($raw.Contains("`r")) {
            $normalized = $raw.Replace("`r`n", "`n").Replace("`r", "`n")
            [System.IO.File]::WriteAllText($f.FullName, $normalized, $utf8NoBom)
        }
    }
}

Copy-Item -LiteralPath $source -Destination $TargetPath -Recurse -Force
Normalize-DeployedTextFilesLf -RootDir $TargetPath
if (-not (Test-Path (Join-Path $TargetPath 'SKILL.md'))) { throw "Skill deployment did not create SKILL.md: $TargetPath" }
Write-Host "Deployed first-party product requirements skill: $TargetPath"

foreach ($skill in @($cap.additional_first_party_skills)) {
    $skillName = [string]$skill.id
    $skillRel = ([string]$skill.source).TrimStart('/')
    $skillSource = $RepoRoot
    foreach ($seg in $skillRel.Split('/')) { $skillSource = Join-Path $skillSource $seg }
    if (-not (Test-Path (Join-Path $skillSource 'SKILL.md'))) { throw "Missing first-party skill '$skillName': $skillSource" }
    $skillDest = Join-Path $parent $skillName
    if (Test-Path $skillDest) { Remove-Item -LiteralPath $skillDest -Recurse -Force }
    Copy-Item -LiteralPath $skillSource -Destination $skillDest -Recurse -Force
    Normalize-DeployedTextFilesLf -RootDir $skillDest
    if (-not (Test-Path (Join-Path $skillDest 'SKILL.md'))) { throw "Skill deployment did not create SKILL.md: $skillDest" }
    Write-Host "Deployed first-party skill: $skillDest"
}
