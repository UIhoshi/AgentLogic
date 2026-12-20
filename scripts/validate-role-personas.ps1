# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.

param(
    [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path,
    [string]$ContractPath
)

$ErrorActionPreference = 'Stop'

if ([string]::IsNullOrWhiteSpace($ContractPath)) {
    $ContractPath = [IO.Path]::Combine($RepoRoot, 'contracts', 'role-personas.json')
}
if (-not (Test-Path -LiteralPath $ContractPath)) {
    throw "Missing role personas contract: $ContractPath"
}

try {
    $contract = Get-Content -Raw -Encoding UTF8 -LiteralPath $ContractPath | ConvertFrom-Json
} catch {
    throw "Invalid role personas JSON: $($_.Exception.Message)"
}

$knownSkills = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
$routingPath = [IO.Path]::Combine($RepoRoot, 'contracts', 'skill-routing.json')
$registryPath = [IO.Path]::Combine($RepoRoot, 'contracts', 'skill-registry.json')
if (Test-Path -LiteralPath $routingPath) {
    $routingData = Get-Content -Raw -Encoding UTF8 -LiteralPath $routingPath | ConvertFrom-Json
    foreach ($r in @($routingData.routes)) {
        foreach ($alias in @($r.primary_host_skill_aliases) + @($r.conditional_host_skill_aliases)) {
            if (-not [string]::IsNullOrWhiteSpace([string]$alias)) { [void]$knownSkills.Add([string]$alias) }
        }
    }
}
if (Test-Path -LiteralPath $registryPath) {
    $registryData = Get-Content -Raw -Encoding UTF8 -LiteralPath $registryPath | ConvertFrom-Json
    foreach ($rec in @($registryData.records)) {
        if (-not [string]::IsNullOrWhiteSpace([string]$rec.id)) { [void]$knownSkills.Add([string]$rec.id) }
        if ($rec.entrypoint -match '/([^/]+)/SKILL\.md$') { [void]$knownSkills.Add($Matches[1]) }
    }
}

$supersededSkills = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
$provenancePath = [IO.Path]::Combine($RepoRoot, 'contracts', 'skill-provenance.json')
if (Test-Path -LiteralPath $provenancePath) {
    $provData = Get-Content -Raw -Encoding UTF8 -LiteralPath $provenancePath | ConvertFrom-Json
    foreach ($sk in @($provData.skills)) {
        foreach ($sup in @($sk.supersedes)) {
            if (-not [string]::IsNullOrWhiteSpace([string]$sup)) { [void]$supersededSkills.Add([string]$sup) }
        }
    }
}

if ($contract.schema_version -ne 1) {
    throw "Unsupported role personas schema_version: $($contract.schema_version)"
}

$leadRoles = @($contract.lead_roles)
if ($leadRoles.Count -ne 12) {
    throw "Expected exactly 12 orthogonal lead_roles in contracts/role-personas.json, found $($leadRoles.Count)."
}

$seenIds = @{}
$seenNums = @{}
foreach ($role in $leadRoles) {
    foreach ($field in @('id', 'title', 'domain')) {
        if ([string]::IsNullOrWhiteSpace([string]$role.$field)) {
            throw "Lead role missing required field '$field'."
        }
    }
    $num = [int]$role.number
    if ($num -lt 1 -or $num -gt 12 -or $seenNums.ContainsKey($num)) {
        throw "Lead role '$($role.id)' has invalid or duplicate number '$($role.number)'."
    }
    $seenNums[$num] = $true
    if ($seenIds.ContainsKey([string]$role.id)) {
        throw "Duplicate lead role id '$($role.id)'."
    }
    $seenIds[[string]$role.id] = $true
    $hasSkills = ($null -ne $role.default_skills -and @($role.default_skills).Count -gt 0)
    $hasExpPacks = ($null -ne $role.default_experience_packs -and @($role.default_experience_packs).Count -gt 0)
    if (-not $hasSkills -and -not $hasExpPacks) {
        throw "Lead role '$($role.id)' must declare at least one default_skills or default_experience_packs entry."
    }
    if ($hasExpPacks) {
        foreach ($ep in @($role.default_experience_packs)) {
            $epPath = [IO.Path]::Combine($RepoRoot, 'exp', 'builtin', ("{0}.cmap" -f [string]$ep))
            if (-not (Test-Path -LiteralPath $epPath)) {
                throw "Lead role '$($role.id)' references missing built-in experience pack '$ep' ($epPath)."
            }
        }
    }
    if ($null -ne $role.sub_roles) {
        $seenSr = @{}
        foreach ($sr in @($role.sub_roles)) {
            $srKey = [string]$sr
            if ([string]::IsNullOrWhiteSpace($srKey)) {
                throw "Lead role '$($role.id)' has empty sub_roles entry."
            }
            if ($seenSr.ContainsKey($srKey)) {
                throw "Lead role '$($role.id)' has duplicate sub_roles entry '$srKey'."
            }
            $seenSr[$srKey] = $true
        }
    }
    if ($hasSkills -and $knownSkills.Count -gt 0) {
        foreach ($ds in @($role.default_skills)) {
            if (-not $knownSkills.Contains([string]$ds)) {
                throw "Lead role '$($role.id)' references unknown default_skill '$ds' (missing from contracts/skill-routing.json and contracts/skill-registry.json)."
            }
            if ($supersededSkills.Contains([string]$ds)) {
                throw "Lead role '$($role.id)' references superseded default_skill '$ds' (marked superseded in contracts/skill-provenance.json)."
            }
        }
    }
}

$funcRoles = @($contract.subagent_functional_roles)
if ($funcRoles.Count -lt 2) {
    throw "Expected at least 2 subagent_functional_roles."
}
$funcIds = @($funcRoles | ForEach-Object { [string]$_.id })
foreach ($reqFunc in @('codebase-explorer', 'independent-verifier')) {
    if ($funcIds -notcontains $reqFunc) {
        throw "Missing required subagent functional role '$reqFunc'."
    }
}
foreach ($fRole in $funcRoles) {
    foreach ($field in @('id', 'title', 'default_posture', 'capability', 'purpose')) {
        if ([string]::IsNullOrWhiteSpace([string]$fRole.$field)) {
            throw "Subagent functional role '$($fRole.id)' missing '$field'."
        }
    }
    if ($seenIds.ContainsKey([string]$fRole.id)) {
        throw "Subagent functional role id '$($fRole.id)' collides with a lead role id."
    }
}

$dispatch = $contract.subagent_dispatch_contract
if ($null -eq $dispatch) {
    throw "Missing subagent_dispatch_contract."
}
$expectedPostures = @('explore', 'implement', 'plan', 'review', 'verify')
if ((@($dispatch.execution_postures | Sort-Object) -join '|') -ne ($expectedPostures -join '|')) {
    throw "subagent_dispatch_contract.execution_postures must match explore|implement|plan|review|verify."
}
if ($null -ne $dispatch.upward_feedback_channels) {
    $expectedChannels = @('BLOCKER', 'PROPOSAL', 'RISK')
    if ((@($dispatch.upward_feedback_channels | Sort-Object) -join '|') -ne ($expectedChannels -join '|')) {
        throw "subagent_dispatch_contract.upward_feedback_channels must match BLOCKER|PROPOSAL|RISK."
    }
}
if ($null -eq $dispatch.guardrails -or $dispatch.guardrails.max_depth -ne 1 -or $dispatch.guardrails.disjoint_write_ownership -ne $true -or $dispatch.guardrails.propagate_bound_skills -ne $true -or $dispatch.guardrails.lead_synthesizes_and_updates_maps -ne $true) {
    throw "subagent_dispatch_contract.guardrails must enforce max_depth=1, disjoint_write_ownership=true, propagate_bound_skills=true, and lead_synthesizes_and_updates_maps=true."
}

Write-Host "Role personas contract validation passed ($($leadRoles.Count) lead roles, $($funcRoles.Count) subagent functional roles)."
