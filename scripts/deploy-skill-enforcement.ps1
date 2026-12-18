# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.

param(
    [Parameter(Mandatory)][string]$RepoRoot,
    [Parameter(Mandatory)][string]$TargetPath,
    [switch]$Verify
)

$ErrorActionPreference = 'Stop'
$hostCapsPath = [IO.Path]::Combine($RepoRoot, 'contracts', 'host-skill-capabilities.json')
if (-not (Test-Path -LiteralPath $hostCapsPath)) {
    throw "Missing host skill capabilities contract: $hostCapsPath"
}
$hostCaps = Get-Content -Raw -Encoding UTF8 -LiteralPath $hostCapsPath | ConvertFrom-Json
$payload = @($hostCaps.enforcement_payload.files)
if ($payload.Count -eq 0) {
    throw "host-skill-capabilities.json enforcement_payload.files is empty."
}
foreach ($relative in $payload) {
    $segments = $relative.Split('/')
    $source = $RepoRoot
    $target = $TargetPath
    foreach ($seg in $segments) {
        $source = Join-Path $source $seg
        $target = Join-Path $target $seg
    }
    if ($Verify) {
        if (-not (Test-Path -LiteralPath $target)) { throw "Skill enforcement payload is missing: $target" }
        if ((Get-FileHash -Algorithm SHA256 -LiteralPath $source).Hash -ne (Get-FileHash -Algorithm SHA256 -LiteralPath $target).Hash) { throw "Skill enforcement payload differs from source: $relative" }
        continue
    }
    $parent = Split-Path -Parent $target
    New-Item -ItemType Directory -Force -Path $parent | Out-Null
    Copy-Item -LiteralPath $source -Destination $target -Force
}
if ($Verify) {
    Write-Host "Verified skill enforcement payload: $TargetPath"
} else {
    Write-Host "Deployed skill enforcement payload: $TargetPath"
}
