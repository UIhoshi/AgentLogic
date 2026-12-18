# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.
param(
    [Parameter(Mandatory)][string]$BriefPath,
    [ValidateSet('new_ui','existing_layout_change')][string]$Mode='new_ui',
    [switch]$RequireMockupDecision
)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath $BriefPath)) { throw "Requirements brief not found: $BriefPath" }
$content = Get-Content -Raw -Encoding UTF8 -LiteralPath $BriefPath
$required = @('Goal and users', 'Core flow', 'Scope and non-goals', 'Content, brand, and assets', 'Integrations, data, and permissions', 'Responsive, accessibility, and performance constraints', 'Acceptance criteria', 'Decision log')
function Get-SectionBody([string]$Heading) {
    $pattern = '(?ms)^## ' + [regex]::Escape($Heading) + '\s*\r?\n(.*?)(?=^## |\z)'
    $match = [regex]::Match($content, $pattern)
    if (-not $match.Success) { throw "Brief is missing required section: ## $Heading" }
    return $match.Groups[1].Value.Trim()
}
foreach ($heading in $required) {
    $body = Get-SectionBody $heading
    if ([string]::IsNullOrWhiteSpace($body)) { throw "Brief section has no recorded content: ## $heading" }
    if ($body -match '^(?i)(TBD|TODO|N/A|None|\.\.\.|-)\.?$') { throw "Brief section contains placeholder-only content: ## $heading" }
}
$approvalMatches = [regex]::Matches($content, '(?im)^- User approval:\s*(.+?)\s*$')
if ($approvalMatches.Count -eq 0) { throw 'Brief is not user-approved.' }
foreach ($m in $approvalMatches) {
    if ($m.Groups[1].Value.Trim() -ne 'approved') {
        throw "Brief contains non-approved user approval state: $($m.Groups[1].Value.Trim())"
    }
}
if ($Mode -eq 'existing_layout_change') {
    $existing = Get-SectionBody 'Existing-layout change brief'
    foreach ($field in @('Current screenshot path', 'User dissatisfaction and requested changes')) {
        if ($existing -notmatch ('(?im)^- ' + [regex]::Escape($field) + '.*?:\s*\S.+$')) { throw "Existing-layout brief is missing a value for: $field" }
    }
    $ssMatch = [regex]::Match($existing, '(?im)^- Current screenshot path.*?:\s*(.+?)\s*$')
    if ($ssMatch.Success) {
        $rawShot = $ssMatch.Groups[1].Value.Trim().Trim('`', '"', "'")
        $briefDir = Split-Path -Parent $BriefPath
        $candRel = if ($briefDir) { Join-Path $briefDir $rawShot } else { $rawShot }
        if (-not (Test-Path -LiteralPath $rawShot -PathType Leaf) -and -not (Test-Path -LiteralPath $candRel -PathType Leaf)) {
            throw "Existing-layout brief screenshot path does not exist: $rawShot"
        }
    }
}
if ($RequireMockupDecision) {
    $decMatches = [regex]::Matches($content, '(?im)^- Mockup decision:\s*(.+?)\s*$')
    if ($decMatches.Count -eq 0) { throw 'Brief has no recorded mockup decision.' }
    foreach ($dm in $decMatches) {
        if ($dm.Groups[1].Value.Trim() -notmatch '^(?i)(requested|explicitly opted out)$') {
            throw "Brief has invalid mockup decision: $($dm.Groups[1].Value.Trim())"
        }
    }
}
Write-Host "Requirements brief validation passed: $BriefPath"
