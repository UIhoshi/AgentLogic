# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.
param(
    [Parameter(Mandatory)]
    [ValidateSet('initialize','preflight','record-exp-assignment','record-invocation','closure','reopen','validate','validate-project-usage')]
    [string]$Mode,
    [string]$RepoRoot,
    [string]$TaskStatePath,
    [string]$TaskId,
    [string]$TaskClass,
    [ValidateSet('isolated','multi_file','architectural')]
    [string]$ChangeScope,
    [ValidateSet('none','small_correction','net_new','substantial_refactor')]
    [string]$UiScope,
    [ValidateSet('none','local_package','remote_release')]
    [string]$ExternalEffect,
    [string[]]$ClaimType = @('none'),
    [string[]]$AvailableSkill = @(),
    [string[]]$Artifact = @(),
    [string]$RouteId,
    [string[]]$Evidence = @(),
    [string]$RemoteTarget,
    [string]$Reason,
    [string]$ProjectRoot,
    [switch]$AllowIncomplete,
    [switch]$NewSession,
    [switch]$RequireExpGate,
    [int]$LeadRole = 0,
    [ValidateSet('covered','user_supplied','searched_approved','explicitly_skipped','exempt')]
    [string]$ExpStatus,
    [string[]]$AssignedPack = @(),
    [string[]]$SubagentPack = @()
)

$ErrorActionPreference = 'Stop'
if ([string]::IsNullOrWhiteSpace($RepoRoot)) {
    $RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
}
function Read-Json([string]$Path, [string]$Label) {
    if (-not (Test-Path -LiteralPath $Path)) { throw "Missing ${Label}: $Path" }
    try { return Get-Content -Raw -Encoding UTF8 -LiteralPath $Path | ConvertFrom-Json } catch { throw "Invalid $Label JSON: $($_.Exception.Message)" }
}
function Write-Json([string]$Path, [object]$Value) {
    $parent = Split-Path -Parent $Path
    if ($parent) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
    [IO.File]::WriteAllText($Path, ($Value | ConvertTo-Json -Depth 30), [Text.UTF8Encoding]::new($false))
}
function Get-Route([object]$Routing, [string]$Id) {
    $route = @($Routing.routes | Where-Object { $_.id -eq $Id })
    if ($route.Count -ne 1) { throw "Unknown or duplicate route id: $Id" }
    return $route[0]
}
function Get-RouteRecord([object]$State, [string]$Id) {
    $record = @($State.routes | Where-Object { $_.route_id -eq $Id })
    if ($record.Count -ne 1) { throw "Task state is missing exactly one record for route '$Id'." }
    return $record[0]
}
function Get-UpstreamDependencyIds([object]$Route, [object]$RouteRecord) {
    return @(@($Route.requires_routes) + @($RouteRecord.workflow_requires) | Where-Object { $_ } | Sort-Object -Unique)
}
function Get-DependencyRevisions([object]$State, [object]$Route, [object]$RouteRecord) {
    $revisions = @()
    foreach ($depId in @(Get-UpstreamDependencyIds -Route $Route -RouteRecord $RouteRecord)) {
        $depRecord = Get-RouteRecord -State $State -Id $depId
        $depRoute = Get-Route -Routing $script:routing -Id $depId
        foreach ($kind in @($depRoute.artifact_requirements | Sort-Object)) {
            $artifact = @($depRecord.artifacts | Where-Object kind -eq $kind)
            if ($artifact.Count -eq 1) {
                $revisions += [pscustomobject]@{
                    route_id = $depId
                    kind     = $kind
                    sha256   = [string]$artifact[0].sha256
                }
            }
        }
    }
    return @($revisions)
}
function Assert-DependencyRevisions([object]$State, [object]$RouteRecord) {
    $routeObj = Get-Route -Routing $script:routing -Id $RouteRecord.route_id
    $expectedPairs = @()
    foreach ($depId in @(Get-UpstreamDependencyIds -Route $routeObj -RouteRecord $RouteRecord)) {
        $depRoute = Get-Route -Routing $script:routing -Id $depId
        foreach ($kind in @($depRoute.artifact_requirements | Sort-Object)) {
            $expectedPairs += [pscustomobject]@{ route_id = $depId; kind = $kind }
        }
    }
    $actualRevs = @($RouteRecord.dependency_revisions)
    if ($expectedPairs.Count -gt 0 -and ($null -eq $RouteRecord.dependency_revisions -or $actualRevs.Count -eq 0)) {
        throw "Route '$($RouteRecord.route_id)' approval is missing required dependency_revisions."
    }
    foreach ($exp in $expectedPairs) {
        $matched = @($actualRevs | Where-Object { $_.route_id -eq $exp.route_id -and $_.kind -eq $exp.kind })
        if ($matched.Count -ne 1) {
            throw "Route '$($RouteRecord.route_id)' is missing dependency revision entry for '$($exp.route_id):$($exp.kind)'."
        }
    }
    foreach ($rev in $actualRevs) {
        $upRecord = Get-RouteRecord -State $State -Id $rev.route_id
        if ($upRecord.state -ne 'closed') {
            throw "Route '$($RouteRecord.route_id)' approval is stale: upstream route '$($rev.route_id)' is '$($upRecord.state)', not closed."
        }
        $upArtifact = @($upRecord.artifacts | Where-Object kind -eq $rev.kind)
        if ($upArtifact.Count -ne 1) {
            throw "Route '$($RouteRecord.route_id)' approval is stale: upstream '$($rev.route_id):$($rev.kind)' artifact record is missing."
        }
        if ([string]$upArtifact[0].sha256 -ne [string]$rev.sha256) {
            throw "Route '$($RouteRecord.route_id)' approval is stale: upstream '$($rev.route_id):$($rev.kind)' changed revision since approval."
        }
        if (-not (Test-Path -LiteralPath $upArtifact[0].path -PathType Leaf)) {
            throw "Route '$($RouteRecord.route_id)' approval is stale: upstream file '$($rev.route_id):$($rev.kind)' no longer exists: $($upArtifact[0].path)"
        }
        $diskHash = (Get-FileHash -LiteralPath $upArtifact[0].path -Algorithm SHA256).Hash
        if ($diskHash -ne [string]$rev.sha256) {
            throw "Route '$($RouteRecord.route_id)' approval is stale: upstream file '$($rev.route_id):$($rev.kind)' changed on disk since approval."
        }
    }
}
function Get-DownstreamRouteIds([object]$State, [string]$RootRouteId) {
    $visited = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    [void]$visited.Add($RootRouteId)
    $queue = [Collections.Generic.Queue[string]]::new()
    $queue.Enqueue($RootRouteId)
    $downstream = @()
    while ($queue.Count -gt 0) {
        $current = $queue.Dequeue()
        foreach ($cand in @($State.routes)) {
            $candRoute = Get-Route -Routing $script:routing -Id $cand.route_id
            $deps = @(Get-UpstreamDependencyIds -Route $candRoute -RouteRecord $cand)
            if (($deps -contains $current) -and (-not $visited.Contains($cand.route_id))) {
                [void]$visited.Add($cand.route_id)
                $queue.Enqueue($cand.route_id)
                $downstream += [string]$cand.route_id
            }
        }
    }
    return @($downstream)
}
function Reset-RouteRecordForReopen([object]$TargetRecord, [string]$RootRouteId, [string]$ReasonText) {
    $TargetRecord.state = 'preflight_passed'
    $TargetRecord.invocation_evidence = @($TargetRecord.invocation_evidence | Where-Object { $_ -in @('selected_skill','availability_check') })
    $TargetRecord.closure_evidence = @()
    $TargetRecord | Add-Member -Force -NotePropertyName artifacts -NotePropertyValue @()
    $TargetRecord | Add-Member -Force -NotePropertyName dependency_revisions -NotePropertyValue @()
    $TargetRecord | Add-Member -Force -NotePropertyName invalidated_by -NotePropertyValue $RootRouteId
    $TargetRecord.blocked_reason = $ReasonText
}
function Assert-ClosedDependencies([object]$State, [object]$Route, [object]$RouteRecord, [string]$Transition) {
    $visited = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    $queue = [Collections.Generic.Queue[object]]::new()
    $queue.Enqueue([pscustomobject]@{ route = $Route; record = $RouteRecord })
    while ($queue.Count -gt 0) {
        $cur = $queue.Dequeue()
        foreach ($dependency in @(Get-UpstreamDependencyIds -Route $cur.route -RouteRecord $cur.record)) {
            if (-not $visited.Add([string]$dependency)) { continue }
            $dependencyRecord = Get-RouteRecord -State $State -Id $dependency
            if ($dependencyRecord.state -ne 'closed') {
                throw "Route '$($Route.id)' cannot $Transition before required route '$dependency' closes."
            }
            $depRoute = Get-Route -Routing $script:routing -Id $dependency
            Assert-ArtifactIntegrity -RouteRecord $dependencyRecord -Route $depRoute
            Assert-DependencyRevisions -State $State -RouteRecord $dependencyRecord
            $queue.Enqueue([pscustomobject]@{ route = $depRoute; record = $dependencyRecord })
        }
    }
}
function Get-Signals([object]$Classification, [object]$Contract) {
    $signals = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    foreach ($field in @($Contract.task_classification.required_fields)) {
        if ($null -eq $Classification.$field) { throw "Task classification is missing '$field'." }
        $allowed = @($Contract.task_classification.$field)
        $actual = @($Classification.$field)
        if ($allowed.Count -gt 0 -and @($actual | Where-Object { $allowed -notcontains $_ }).Count -gt 0) {
            throw "Task classification '$field' contains an unsupported value: $(@($actual | Where-Object { $allowed -notcontains $_ }) -join ', ')."
        }
    }
    foreach ($rule in @($Contract.task_classification.signal_rules)) {
        $current = @($Classification.($rule.field))
        if (@($current | Where-Object { @($rule.values) -contains $_ }).Count -gt 0) {
            foreach ($signal in @($rule.signals)) { [void]$signals.Add([string]$signal) }
        }
    }
    return @($signals | Sort-Object)
}
function Get-WorkflowPipelineIds([object]$Classification, [object]$Graph, [object]$Contract) {
    $signals = Get-Signals -Classification $Classification -Contract $Contract
    return @($Graph.default_pipelines | Where-Object { @($_.triggers | Where-Object { $signals -contains $_ }).Count -gt 0 } | ForEach-Object id | Sort-Object -Unique)
}
function Get-MatchedRouteIds([object]$Classification, [object]$Routing, [object]$Contract, [object]$Graph) {
    $signals = Get-Signals -Classification $Classification -Contract $Contract
    $matches = @(foreach ($route in @($Routing.routes)) {
        if (@($route.triggers | Where-Object { $signals -contains $_ }).Count -gt 0) { $route }
    })
    $workflowRouteIds = @(foreach ($pipelineId in @(Get-WorkflowPipelineIds -Classification $Classification -Graph $Graph -Contract $Contract)) {
        $pipeline = @($Graph.default_pipelines | Where-Object id -eq $pipelineId)[0]
        foreach ($nodeId in @($pipeline.nodes)) { @($Graph.nodes | Where-Object id -eq $nodeId)[0].route_ids }
    })
    return @(@($matches | ForEach-Object id) + $workflowRouteIds | Where-Object { $_ } | Sort-Object -Unique | ForEach-Object { @($Routing.routes | Where-Object id -eq $_)[0] } | Sort-Object order | ForEach-Object id)
}
function Get-WorkflowRequires([string]$RouteId, [object]$Classification, [object]$Graph, [object]$Contract) {
    $required = @()
    foreach ($pipelineId in @(Get-WorkflowPipelineIds -Classification $Classification -Graph $Graph -Contract $Contract)) {
        $pipeline = @($Graph.default_pipelines | Where-Object id -eq $pipelineId)[0]
        foreach ($nodeId in @($pipeline.nodes)) {
            $node = @($Graph.nodes | Where-Object id -eq $nodeId)[0]
            if (@($node.route_ids) -contains $RouteId) {
                foreach ($dependencyNodeId in @($node.requires)) {
                    $required += @(@($Graph.nodes | Where-Object id -eq $dependencyNodeId)[0].route_ids)
                }
            }
        }
    }
    return @($required | Where-Object { $_ -and $_ -ne $RouteId } | Sort-Object -Unique)
}
function Assert-TaskState([object]$State, [object]$Routing, [object]$Contract, [object]$Graph) {
    if ($State.schema_version -ne 1) { throw "Unsupported task state schema version: $($State.schema_version)" }
    foreach ($field in @($Contract.task_execution_record.required_fields)) { if ($null -eq $State.$field) { throw "Task state is missing '$field'." } }
    $expected = @(Get-MatchedRouteIds -Classification $State.classification -Routing $Routing -Contract $Contract -Graph $Graph)
    $expectedPipelines = @(Get-WorkflowPipelineIds -Classification $State.classification -Graph $Graph -Contract $Contract)
    if ((@($State.workflow_pipeline_ids) -join '|') -ne ($expectedPipelines -join '|')) { throw "Task state workflow pipelines do not match deterministic classification. Expected '$($expectedPipelines -join ',')'; found '$(@($State.workflow_pipeline_ids) -join ',')'." }
    $actual = @($State.matched_route_ids)
    if (($expected -join '|') -ne ($actual -join '|')) { throw "Task state matched routes do not match deterministic classification. Expected '$($expected -join ',')'; found '$($actual -join ',')'." }
    foreach ($routeId in $expected) {
        $rec = Get-RouteRecord -State $State -Id $routeId
        $expectedWReq = @(Get-WorkflowRequires -RouteId $routeId -Classification $State.classification -Graph $Graph -Contract $Contract | Sort-Object)
        $actualWReq = @($rec.workflow_requires | Where-Object { $_ } | Sort-Object -Unique)
        if (($expectedWReq -join '|') -ne ($actualWReq -join '|')) {
            throw "Task state route '$routeId' workflow_requires tampered or stale. Expected '$($expectedWReq -join ',')'; found '$($actualWReq -join ',')'."
        }
    }
}
function Add-UniqueEvidence([object]$RouteRecord, [string]$Property, [string[]]$Values) {
    $existing = @($RouteRecord.$Property)
    foreach ($value in $Values) { if ($existing -notcontains $value) { $existing += $value } }
    $RouteRecord | Add-Member -Force -NotePropertyName $Property -NotePropertyValue @($existing)
}
function Assert-ProjectLocalMockupPath([string]$Kind, [string]$ResolvedPath) {
    if ($Kind -ne 'mockup_or_opt_out_record') { return }
    $norm = $ResolvedPath.Replace('\', '/')
    if ($norm -match '(?i)/(?:\.gemini/(?:antigravity-cli|antigravity)/brain|\.codex/sessions)/') {
        throw "Artifact '$Kind' must be stored inside the target project folder (e.g. .specify/mockups/), not in host conversation history: $ResolvedPath"
    }
}
function Add-ArtifactEvidence([object]$RouteRecord, [string[]]$Specs) {
    $records = @($RouteRecord.artifacts | Where-Object { $null -ne $_ -and -not [string]::IsNullOrWhiteSpace([string]$_.kind) })
    foreach ($spec in @($Specs)) {
        $parts = $spec -split '=',2
        if ($parts.Count -ne 2 -or [string]::IsNullOrWhiteSpace($parts[0]) -or [string]::IsNullOrWhiteSpace($parts[1])) { throw "Artifact must use kind=path: $spec" }
        $kind = $parts[0].Trim()
        $path = $parts[1].Trim()
        if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "Artifact '$kind' does not exist as a file: $path" }
        $resolved = (Resolve-Path -LiteralPath $path).Path
        Assert-ProjectLocalMockupPath -Kind $kind -ResolvedPath $resolved
        if ((Get-Item -LiteralPath $resolved).Length -le 0) { throw "Artifact '$kind' cannot be empty (0 bytes): $resolved" }
        $hash = (Get-FileHash -LiteralPath $resolved -Algorithm SHA256).Hash
        $records = @($records | Where-Object { $_.kind -ne $kind }) + @([pscustomobject]@{kind=$kind;path=$resolved;sha256=$hash})
    }
    $RouteRecord | Add-Member -Force -NotePropertyName artifacts -NotePropertyValue @($records)
}
function Assert-ArtifactIntegrity([object]$RouteRecord, [object]$Route) {
    foreach ($kind in @($Route.artifact_requirements)) {
        $artifact = @($RouteRecord.artifacts | Where-Object kind -eq $kind)
        if ($artifact.Count -ne 1) { throw "Route '$($Route.id)' requires exactly one '$kind' artifact record." }
        if (-not (Test-Path -LiteralPath $artifact[0].path -PathType Leaf)) { throw "Route '$($Route.id)' artifact '$kind' no longer exists: $($artifact[0].path)" }
        Assert-ProjectLocalMockupPath -Kind $kind -ResolvedPath ([string]$artifact[0].path)
        if ((Get-Item -LiteralPath $artifact[0].path).Length -le 0) { throw "Route '$($Route.id)' artifact '$kind' is empty (0 bytes): $($artifact[0].path)" }
        $currentHash = (Get-FileHash -LiteralPath $artifact[0].path -Algorithm SHA256).Hash
        if ($currentHash -ne $artifact[0].sha256) { throw "Route '$($Route.id)' artifact '$kind' changed after it was recorded." }
    }
}
function Assert-ExpAssignmentReady([object]$State, [string]$RouteId, [string]$ActionLabel) {
    if ($null -eq $State.exp_assignment -or $State.exp_assignment.required -ne $true) { return }
    if ($RouteId -in @('role-selection','requirements-grilling')) { return }
    $allowedStatuses = @('covered','user_supplied','searched_approved','explicitly_skipped','exempt')
    if ($allowedStatuses -notcontains [string]$State.exp_assignment.status) {
        throw "Experience pack assignment gate is pending for task '$($State.task_id)'. Run -Mode record-exp-assignment before $ActionLabel."
    }
}
function Assert-ClosedRouteComplete([object]$State, [object]$Route, [object]$RouteRecord) {
    Assert-ClosedDependencies -State $State -Route $Route -RouteRecord $RouteRecord -Transition 'validate'
    $missingInv = @($Route.invocation_evidence | Where-Object { @($RouteRecord.invocation_evidence) -notcontains $_ })
    $missingCls = @(Get-RequiredClosureEvidence -Route $Route -Classification $State.classification | Where-Object { @($RouteRecord.closure_evidence) -notcontains $_ })
    if ($missingInv.Count -gt 0 -or $missingCls.Count -gt 0) {
        throw "Closed route '$($Route.id)' has incomplete evidence. Missing invocation: $($missingInv -join ', '); missing closure: $($missingCls -join ', ')."
    }
    foreach ($conditional in @($Route.conditional_closure_evidence)) {
        $actual = @($State.classification.($conditional.field))
        if ($conditional.requires_remote_target -and @($actual | Where-Object { @($conditional.values) -contains $_ }).Count -gt 0) {
            if ([string]::IsNullOrWhiteSpace([string]$RouteRecord.remote_target)) {
                throw "Closed route '$($Route.id)' is missing required remote_target."
            }
        }
    }
    Assert-ArtifactIntegrity -RouteRecord $RouteRecord -Route $Route
    Assert-DependencyRevisions -State $State -RouteRecord $RouteRecord
}
function Get-RequiredClosureEvidence([object]$Route, [object]$Classification) {
    $required = @($Route.closure_evidence)
    foreach ($rule in @($Route.conditional_closure_evidence)) {
        if ($null -ne $Classification.($rule.field) -and @($Classification.($rule.field) | Where-Object { @($rule.values) -contains $_ }).Count -gt 0) {
            $required += @($rule.evidence)
        }
    }
    return @($required | Sort-Object -Unique)
}

$script:routing = Read-Json -Path ([IO.Path]::Combine($RepoRoot, 'contracts', 'skill-routing.json')) -Label 'skill routing contract'
$contract = Read-Json -Path ([IO.Path]::Combine($RepoRoot, 'contracts', 'skill-enforcement.json')) -Label 'skill enforcement contract'
$graph = Read-Json -Path ([IO.Path]::Combine($RepoRoot, 'contracts', 'skill-workflow-graph.json')) -Label 'skill workflow graph contract'
if ($script:routing.schema_version -ne 3 -or $contract.schema_version -ne 1 -or $graph.schema_version -ne 1) { throw 'Unsupported enforcement contract versions.' }

if ($Mode -eq 'validate-project-usage') {
    if (-not $ProjectRoot) { throw 'validate-project-usage requires -ProjectRoot.' }
    $usagePath = [IO.Path]::Combine($ProjectRoot, '.agentlogic', 'skill-usage.json')
    $codeMapPath = Join-Path $ProjectRoot 'CODE_MAP.md'
    $usage = Read-Json -Path $usagePath -Label 'project skill usage'
    foreach ($field in @($contract.project_skill_usage.required_fields)) { if ($null -eq $usage.$field) { throw "Project skill usage is missing '$field'." } }
    if ($usage.schema_version -ne 1) { throw "Unsupported project skill usage schema version: $($usage.schema_version)" }
    foreach ($skill in @($usage.skills)) { foreach ($field in @($contract.project_skill_usage.required_skill_fields)) { if ($null -eq $skill.$field -or [string]::IsNullOrWhiteSpace([string]$skill.$field)) { throw "Project skill usage record is missing '$field'." } } }
    if (@($usage.skills).Count -eq 0) { throw 'Project skill usage must contain at least one skill record.' }
    if (-not (Test-Path -LiteralPath $codeMapPath)) {
        $rootCmapPath = [IO.Path]::Combine($ProjectRoot, '.cmap', 'root.cmap')
        if (-not (Test-Path -LiteralPath $rootCmapPath)) { throw "Missing project CODE_MAP.md or .cmap/root.cmap: $codeMapPath" }
        $rootCmapLines = @(Get-Content -Encoding UTF8 -LiteralPath $rootCmapPath | Where-Object { $_ -match '^@skill-usage\b' })
        if ($rootCmapLines.Count -eq 0) { throw ".cmap/root.cmap is missing a @skill-usage summary line." }
        $revEsc = [regex]::Escape([string]$usage.reviewed_commit)
        $matchingLines = @($rootCmapLines | Where-Object { $_ -match ("reviewed=" + $revEsc + "(?:\||$)") })
        if ($matchingLines.Count -eq 0) { throw ".cmap/root.cmap @skill-usage summary does not match reviewed_commit '$($usage.reviewed_commit)'." }
        $usageLine = $matchingLines -join "`n"
        foreach ($skill in @($usage.skills)) {
            $skillEsc = [regex]::Escape([string]$skill.skill_id)
            if ($usageLine -notmatch ("(?:skills=[^\r\n]*\b" + $skillEsc + "\b)")) {
                throw ".cmap/root.cmap @skill-usage summary for reviewed_commit '$($usage.reviewed_commit)' is missing '$($skill.skill_id)'."
            }
        }
        Write-Host "Project skill usage validation passed via .cmap/root.cmap: $ProjectRoot"
        exit 0
    }
    $codeMap = Get-Content -Raw -Encoding UTF8 -LiteralPath $codeMapPath
    if ($codeMap -notmatch '(?m)^## Skill Usage\s*$') { throw 'CODE_MAP.md is missing the required ## Skill Usage summary.' }
    $rows = @($codeMap -split '\r?\n' | Where-Object { $_ -match '^\|\s*[^|-].*\|\s*$' -and $_ -notmatch '^\|\s*Durable flow\s*\|' })
    foreach ($skill in @($usage.skills)) {
        foreach ($flow in @($skill.flows)) {
            $found = $false
            foreach ($row in $rows) {
                $cells = @($row.Trim().Trim('|').Split('|') | ForEach-Object { $_.Trim().Trim('`') })
                if ($cells.Count -ge 5 -and $cells[0] -ieq $flow -and $cells[1] -eq $skill.skill_id -and $cells[2] -eq $skill.trigger -and $cells[3] -eq '.agentlogic/skill-usage.json' -and $cells[4] -eq $usage.reviewed_commit) { $found = $true; break }
            }
            if (-not $found) { throw "CODE_MAP.md is missing a matching Skill Usage row for '$($skill.skill_id)' flow '$flow'." }
        }
    }
    Write-Host "Project skill usage validation passed: $ProjectRoot"
    exit 0
}

if (-not $TaskStatePath) { throw "$Mode requires -TaskStatePath." }
if ($Mode -eq 'initialize') {
    foreach ($pair in @(@{name='TaskId';value=$TaskId},@{name='TaskClass';value=$TaskClass},@{name='ChangeScope';value=$ChangeScope},@{name='UiScope';value=$UiScope},@{name='ExternalEffect';value=$ExternalEffect})) { if ([string]::IsNullOrWhiteSpace([string]$pair.value)) { throw "initialize requires -$($pair.name)." } }
    $effectiveClaims = @($ClaimType | Where-Object { -not [string]::IsNullOrWhiteSpace([string]$_) })
    if ($NewSession) {
        $effectiveClaims = @($effectiveClaims | Where-Object { $_ -ne 'none' })
        if ($effectiveClaims -notcontains 'role_selection') { $effectiveClaims += 'role_selection' }
    } elseif ($effectiveClaims.Count -eq 0) {
        $effectiveClaims = @('none')
    }
    $classification = [ordered]@{ task_class=$TaskClass; change_scope=$ChangeScope; ui_scope=$UiScope; external_effect=$ExternalEffect; claim_types=@($effectiveClaims) }
    $classificationObject = [pscustomobject]$classification
    $matched = @(Get-MatchedRouteIds -Classification $classificationObject -Routing $script:routing -Contract $contract -Graph $graph)
    $routeRecords = foreach ($id in $matched) {
        $route = Get-Route -Routing $script:routing -Id $id
        $availablePrimary = @($route.primary_host_skill_aliases | Where-Object { @($AvailableSkill) -contains $_ })
        $selectedSkill = if ($availablePrimary.Count -gt 0) { $availablePrimary[0] } else { @($route.primary_host_skill_aliases)[0] }
        [ordered]@{ route_id=$id; state='pending'; selected_skill=$selectedSkill; workflow_requires=@(Get-WorkflowRequires -RouteId $id -Classification $classificationObject -Graph $graph -Contract $contract); available_skills=@(); invocation_evidence=@(); closure_evidence=@(); remote_target=$null; blocked_reason=$null }
    }
    $expStatusInit = if ($TaskClass -in @('read_only','trivial_fix','small_feature','small_refactor')) { 'exempt' } else { 'pending' }
    $expAssignment = [ordered]@{
        required = [bool]$RequireExpGate
        status = $expStatusInit
        lead_role = $(if ($LeadRole -gt 0) { $LeadRole } else { $null })
        assigned_packs = @($AssignedPack | Where-Object { -not [string]::IsNullOrWhiteSpace([string]$_) })
        subagent_packs = @($SubagentPack | Where-Object { -not [string]::IsNullOrWhiteSpace([string]$_) })
        reason = $null
    }
    $state = [ordered]@{ schema_version=1; task_id=$TaskId; classification=$classification; workflow_pipeline_ids=@(Get-WorkflowPipelineIds -Classification $classificationObject -Graph $graph -Contract $contract); matched_route_ids=$matched; routes=@($routeRecords); exp_assignment=$expAssignment }
    Write-Json -Path $TaskStatePath -Value $state
    Write-Host "Initialized skill enforcement task state with routes: $($matched -join ', ')"
    exit 0
}

$state = Read-Json -Path $TaskStatePath -Label 'skill execution state'
Assert-TaskState -State $state -Routing $script:routing -Contract $contract -Graph $graph
if ($Mode -eq 'record-exp-assignment') {
    if ([string]::IsNullOrWhiteSpace($ExpStatus)) { throw 'record-exp-assignment requires -ExpStatus.' }
    $prevRequired = ($null -ne $state.exp_assignment -and $state.exp_assignment.required -eq $true)
    $effectiveLead = if ($LeadRole -gt 0) { $LeadRole } elseif ($null -ne $state.exp_assignment) { $state.exp_assignment.lead_role } else { $null }
    $newExp = [ordered]@{
        required = $prevRequired
        status = $ExpStatus
        lead_role = $effectiveLead
        assigned_packs = @($AssignedPack | Where-Object { -not [string]::IsNullOrWhiteSpace([string]$_) })
        subagent_packs = @($SubagentPack | Where-Object { -not [string]::IsNullOrWhiteSpace([string]$_) })
        reason = $(if ([string]::IsNullOrWhiteSpace($Reason)) { $null } else { $Reason.Trim() })
    }
    $state | Add-Member -Force -NotePropertyName exp_assignment -NotePropertyValue ([pscustomobject]$newExp)
    Write-Json -Path $TaskStatePath -Value $state
    Write-Host "Recorded experience assignment status '$ExpStatus' for task '$($state.task_id)'."
    exit 0
}
if ($Mode -eq 'validate') {
    foreach ($record in @($state.routes | Where-Object state -eq 'closed')) {
        Assert-ClosedRouteComplete -State $state -Route (Get-Route -Routing $script:routing -Id $record.route_id) -RouteRecord $record
    }
    if (-not $AllowIncomplete) {
        Assert-ExpAssignmentReady -State $state -RouteId '' -ActionLabel 'final validation'
        $unclosed = @($state.routes | Where-Object { $_.state -ne 'closed' } | ForEach-Object { "$($_.route_id) ($($_.state))" })
        if ($unclosed.Count -gt 0 -or @($state.routes).Count -ne @($state.matched_route_ids).Count) {
            throw "Task state '$($state.task_id)' has unclosed routes: $($unclosed -join ', '). Pass -AllowIncomplete to validate only in-progress closed artifacts."
        }
    }
    Write-Host "Skill enforcement task state validation passed: $($state.task_id)"
    exit 0
}
if ($Mode -eq 'preflight') {
    foreach ($id in @($state.matched_route_ids)) {
        $route = Get-Route -Routing $script:routing -Id $id
        $record = Get-RouteRecord -State $state -Id $id
        if ($record.state -notin @('pending','preflight_passed','blocked')) { throw "Route '$id' cannot enter preflight from state '$($record.state)'." }
        if (@($AvailableSkill) -notcontains $record.selected_skill) {
            $approvedAliases = if ($id -eq 'ui-design') {
                @($route.primary_host_skill_aliases) + @($route.conditional_host_skill_aliases)
            } else {
                @($route.primary_host_skill_aliases)
            }
            $replacement = @($approvedAliases | Where-Object { @($AvailableSkill) -contains $_ })[0]
            if ($replacement) { $record.selected_skill = $replacement }
        }
        if (@($AvailableSkill) -notcontains $record.selected_skill) {
            $nativeFallbackAllowed = $route.fallback -match '^allow_native'
            if (-not $nativeFallbackAllowed) { $record.state = 'blocked'; $record.blocked_reason = "Required selected skill '$($record.selected_skill)' is unavailable."; Write-Json -Path $TaskStatePath -Value $state; throw "Route '$id' is blocked: selected skill '$($record.selected_skill)' is unavailable." }
            $record.selected_skill = "native-$($route.capability)"
        }
        $record.available_skills = @($AvailableSkill)
        Add-UniqueEvidence -RouteRecord $record -Property 'invocation_evidence' -Values @('selected_skill','availability_check')
        $record.blocked_reason = $null
        $record.state = 'preflight_passed'
    }
    Write-Json -Path $TaskStatePath -Value $state
    Write-Host "Skill enforcement preflight passed: $($state.task_id)"
    exit 0
}

if (-not $RouteId) { throw "$Mode requires -RouteId." }
$route = Get-Route -Routing $script:routing -Id $RouteId
$record = Get-RouteRecord -State $state -Id $RouteId
if ($Mode -eq 'reopen') {
    if ($record.state -notin @('preflight_passed','invoked','closed')) { throw "Route '$RouteId' cannot be reopened from state '$($record.state)'." }
    $effectiveReason = if ([string]::IsNullOrWhiteSpace($Reason)) { "Reopened route '$RouteId' after upstream or requirement revision." } else { $Reason.Trim() }
    Reset-RouteRecordForReopen -TargetRecord $record -RootRouteId $RouteId -ReasonText $effectiveReason
    $invalidated = @()
    foreach ($downId in @(Get-DownstreamRouteIds -State $state -RootRouteId $RouteId)) {
        $downRecord = Get-RouteRecord -State $state -Id $downId
        if ($downRecord.state -in @('invoked','closed')) {
            Reset-RouteRecordForReopen -TargetRecord $downRecord -RootRouteId $RouteId -ReasonText "Invalidated because upstream route '$RouteId' was reopened: $effectiveReason"
            $invalidated += $downId
        }
    }
    Write-Json -Path $TaskStatePath -Value $state
    Write-Host "Reopened route '$RouteId' (invalidated downstream: $($invalidated -join ', '))."
    exit 0
}
if ($Mode -eq 'record-invocation') {
    if ($record.state -notin @('preflight_passed','invoked')) { throw "Route '$RouteId' requires preflight before invocation." }
    Assert-ExpAssignmentReady -State $state -RouteId $RouteId -ActionLabel "invoking route '$RouteId'"
    Assert-ClosedDependencies -State $state -Route $route -RouteRecord $record -Transition 'record invocation'
    if (@($Evidence).Count -eq 0) { throw 'record-invocation requires at least one -Evidence value.' }
    Add-UniqueEvidence -RouteRecord $record -Property 'invocation_evidence' -Values @('invocation_record') + @($Evidence)
    $record.state = 'invoked'
    Write-Json -Path $TaskStatePath -Value $state
    Write-Host "Recorded skill invocation for route '$RouteId'."
    exit 0
}

if ($Mode -eq 'closure') {
    if ($record.state -ne 'invoked') { throw "Route '$RouteId' requires an invocation record before closure." }
    Assert-ClosedDependencies -State $state -Route $route -RouteRecord $record -Transition 'close'
    $requiresRemoteTarget = $false
    foreach ($conditional in @($route.conditional_closure_evidence)) {
        $actual = @($state.classification.($conditional.field))
        if ($conditional.requires_remote_target -and @($actual | Where-Object { @($conditional.values) -contains $_ }).Count -gt 0) {
            $requiresRemoteTarget = $true
            break
        }
    }
    if ($requiresRemoteTarget) {
        if ([string]::IsNullOrWhiteSpace($RemoteTarget)) { throw "Route '$RouteId' requires an exact -RemoteTarget before closure." }
        $record | Add-Member -Force -NotePropertyName remote_target -NotePropertyValue $RemoteTarget
    }
    Add-UniqueEvidence -RouteRecord $record -Property 'closure_evidence' -Values @($Evidence)
    Add-ArtifactEvidence -RouteRecord $record -Specs @($Artifact)
    $missingInvocation = @($route.invocation_evidence | Where-Object { @($record.invocation_evidence) -notcontains $_ })
    $missingClosure = @(Get-RequiredClosureEvidence -Route $route -Classification $state.classification | Where-Object { @($record.closure_evidence) -notcontains $_ })
    if ($missingInvocation.Count -gt 0 -or $missingClosure.Count -gt 0) { throw "Route '$RouteId' cannot close. Missing invocation evidence: $($missingInvocation -join ', '); missing closure evidence: $($missingClosure -join ', ')." }
    Assert-ArtifactIntegrity -RouteRecord $record -Route $route
    if ($RouteId -eq 'requirements-grilling') {
        $briefArt = @($record.artifacts | Where-Object kind -eq 'requirements_brief')[0]
        $validatorPath = [IO.Path]::Combine($PSScriptRoot, 'validate-requirements-brief.ps1')
        if (-not (Test-Path -LiteralPath $validatorPath)) {
            $validatorPath = [IO.Path]::Combine($RepoRoot, 'scripts', 'validate-requirements-brief.ps1')
        }
        if (Test-Path -LiteralPath $validatorPath) {
            $valArgs = @('-BriefPath', $briefArt.path)
            if ($state.classification.ui_scope -in @('net_new','substantial_refactor')) {
                $valArgs += '-RequireMockupDecision'
            }
            $psExeVal = if ($PSVersionTable.PSEdition -eq 'Core') { 'pwsh' } else { 'powershell' }
            & $psExeVal -NoProfile -ExecutionPolicy Bypass -File $validatorPath @valArgs
            if ($LASTEXITCODE -ne 0) { throw "Requirements brief failed validator during requirements-grilling closure." }
        }
    }
    if ($RouteId -eq 'ui-design') {
        $mockupArt = @($record.artifacts | Where-Object kind -eq 'mockup_or_opt_out_record')[0]
        $ext = [IO.Path]::GetExtension($mockupArt.path).ToLowerInvariant()
        if ($ext -notin @('.png','.jpg','.jpeg','.webp','.svg')) {
            $mockupText = Get-Content -Raw -Encoding UTF8 -LiteralPath $mockupArt.path
            $isOptOut = $mockupText -match '(?i)(explicitly opted out|opt[- ]out|skip mockup)'
            $isMockupOrDelta = $mockupText -match '(?i)(base_mockup|delta|mockup|\.png|\.jpg|\.webp|\.svg|approved)'
            if (-not $isOptOut -and -not $isMockupOrDelta) {
                throw "ui-design mockup_or_opt_out_record does not contain a valid image, mockup/delta confirmation, or explicit opt-out record: $($mockupArt.path)"
            }
            if ($isOptOut) {
                $reqRec = Get-RouteRecord -State $state -Id 'requirements-grilling'
                $reqArt = @($reqRec.artifacts | Where-Object kind -eq 'requirements_brief')[0]
                if ($reqArt -and (Test-Path -LiteralPath $reqArt.path -PathType Leaf)) {
                    $briefContent = Get-Content -Raw -Encoding UTF8 -LiteralPath $reqArt.path
                    if ($briefContent -notmatch '(?im)^- Mockup decision:\s*explicitly opted out\s*$') {
                        throw "ui-design opt-out record conflicts with bound requirements brief (missing '- Mockup decision: explicitly opted out')."
                    }
                }
            }
        }
    }
    $depRevs = @(Get-DependencyRevisions -State $state -Route $route -RouteRecord $record)
    $record | Add-Member -Force -NotePropertyName dependency_revisions -NotePropertyValue @($depRevs)
    $record | Add-Member -Force -NotePropertyName invalidated_by -NotePropertyValue $null
    $record.blocked_reason = $null
    $record.state = 'closed'
    Write-Json -Path $TaskStatePath -Value $state
    Write-Host "Closed skill enforcement route '$RouteId'."
    exit 0
}
