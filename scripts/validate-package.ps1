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

function Fail {
    param([string]$Message)
    throw $Message
}

function Assert-Exists {
    param(
        [string]$Root,
        [string]$RelativePath,
        [string]$Label
    )

    $fullPath = Join-Path $Root $RelativePath
    if (-not (Test-Path $fullPath)) {
        Fail "$Label missing: $RelativePath"
    }
}

$manifestPath = Join-Path $RepoRoot "manifest.json"
$schemaPath = Join-Path $RepoRoot "manifest.schema.json"

Assert-Exists -Root $RepoRoot -RelativePath "manifest.json" -Label "Manifest"
Assert-Exists -Root $RepoRoot -RelativePath "manifest.schema.json" -Label "Manifest schema"
Assert-Exists -Root $RepoRoot -RelativePath "AGENTS.md" -Label "Agent discovery shell"
Assert-Exists -Root $RepoRoot -RelativePath "README.md" -Label "Repository human guide"
$manifestEarly = Get-Content -Raw -Encoding UTF8 -Path $manifestPath | ConvertFrom-Json
Assert-Exists -Root $RepoRoot -RelativePath $manifestEarly.main_logic_file -Label "Version kernel"
Assert-Exists -Root $RepoRoot -RelativePath "kernel/01_entry_and_gates.cmap" -Label "Entry gates kernel"
Assert-Exists -Root $RepoRoot -RelativePath "kernel/02_loop_sdd_sra.cmap" -Label "Loop SDD/SRA kernel"
Assert-Exists -Root $RepoRoot -RelativePath "kernel/03_tools_safety_verify.cmap" -Label "Tools/safety/verify kernel"
Assert-Exists -Root $RepoRoot -RelativePath "kernel/04_skills_and_roles.cmap" -Label "Skills/roles kernel"
Assert-Exists -Root $RepoRoot -RelativePath "kernel/05_frontend_visual_3d.cmap" -Label "Frontend/visual/3D kernel"
Assert-Exists -Root $RepoRoot -RelativePath "kernel/06_memory_and_maps.cmap" -Label "Memory/maps kernel"
Assert-Exists -Root $RepoRoot -RelativePath "kernel/07_publishing_and_release.cmap" -Label "Publishing/release kernel"
Assert-Exists -Root $RepoRoot -RelativePath "install.ps1" -Label "PowerShell installer"
Assert-Exists -Root $RepoRoot -RelativePath "install.sh" -Label "Shell installer"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/doctor.ps1" -Label "Install doctor"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/release-version.ps1" -Label "Release version script"
Assert-Exists -Root $RepoRoot -RelativePath "adapters/antigravity/session-start-hook.js" -Label "Antigravity SessionStart hook"
Assert-Exists -Root $RepoRoot -RelativePath "adapters/antigravity/status-line.js" -Label "Antigravity statusLine script"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/deploy-first-party-skill.ps1" -Label "First-party skill deployer"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/deploy-skill-enforcement.ps1" -Label "Skill enforcement deployer"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/skill-enforcement.ps1" -Label "Skill enforcement workflow gate"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/skill-radar.js" -Label "Skill readiness radar"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/test-skill-radar.js" -Label "Skill readiness radar test suite"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/history-hygiene.js" -Label "History and artifact hygiene manager"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/test-history-hygiene.js" -Label "History hygiene test suite"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/validate-skill-registry.ps1" -Label "Skill registry validator"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/audit-skill-duplicates.ps1" -Label "Skill duplicate auditor"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/test-skill-registry.ps1" -Label "Skill registry activation test"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/test-skill-enforcement.ps1" -Label "Skill enforcement test"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/validate-skill-workflow-graph.ps1" -Label "Skill workflow graph validator"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/validate-role-personas.ps1" -Label "Role personas validator"
Assert-Exists -Root $RepoRoot -RelativePath "scripts/test-skill-workflow-graph.ps1" -Label "Skill workflow graph test"
Assert-Exists -Root $RepoRoot -RelativePath "contracts/host-skill-capabilities.json" -Label "Host skill deployment contract"
Assert-Exists -Root $RepoRoot -RelativePath "contracts/role-personas.json" -Label "Role personas contract"
Assert-Exists -Root $RepoRoot -RelativePath "contracts/skill-registry.json" -Label "Portable skill registry"
Assert-Exists -Root $RepoRoot -RelativePath "contracts/skill-provenance.json" -Label "Skill provenance and readiness contract"
Assert-Exists -Root $RepoRoot -RelativePath "contracts/skill-enforcement.json" -Label "Skill enforcement contract"
Assert-Exists -Root $RepoRoot -RelativePath "contracts/skill-workflow-graph.json" -Label "Skill workflow graph contract"

$manifest = Get-Content -Raw -Encoding UTF8 -Path $manifestPath | ConvertFrom-Json
$schema = Get-Content -Raw -Encoding UTF8 -Path $schemaPath | ConvertFrom-Json

$schemaHostNames = @($schema.properties.host_outputs.required)
foreach ($hostName in $manifest.host_outputs.PSObject.Properties.Name) {
    if ($schemaHostNames -notcontains $hostName) {
        Fail "Manifest host output '$hostName' is not declared by manifest.schema.json."
    }
}
$schemaAdapterHostNames = @($schema.properties.adapters.required)
foreach ($hostName in $manifest.adapters.PSObject.Properties.Name) {
    if ($schemaAdapterHostNames -notcontains $hostName) {
        Fail "Manifest adapter '$hostName' is not declared by manifest.schema.json."
    }
}

$requiredTopLevelKeys = @(
    "name",
    "role",
    "description",
    "entry",
    "current_version",
    "main_logic_file",
    "default_profile",
    "profiles",
    "optional_modules",
    "host_outputs",
    "adapters",
    "install",
    "notes"
)

foreach ($key in $requiredTopLevelKeys) {
    if (-not ($manifest.PSObject.Properties.Name -contains $key)) {
        Fail "manifest.json missing required key: $key"
    }
}

Assert-Exists -Root $RepoRoot -RelativePath $manifest.entry -Label "Manifest entry"
Assert-Exists -Root $RepoRoot -RelativePath $manifest.main_logic_file -Label "Main logic file"

if (-not ($manifest.profiles.PSObject.Properties.Name -contains $manifest.default_profile)) {
    Fail "Default profile '$($manifest.default_profile)' is not defined in manifest.profiles."
}

if ($manifest.current_version -match '^(V6\.(8|9)\.|V7\.)') {
    $operationalModule = "kernel/03_tools_safety_verify.cmap"
    Assert-Exists -Root $RepoRoot -RelativePath $operationalModule -Label "Operational safety/verify kernel"

    $defaultFiles = @($manifest.profiles.$($manifest.default_profile).files)
    if ($defaultFiles -notcontains $operationalModule) {
        Fail "Default profile '$($manifest.default_profile)' does not include '$operationalModule'."
    }

    $operationalContent = Get-Content -Raw -Encoding UTF8 -Path (Join-Path $RepoRoot $operationalModule)
    foreach ($requiredContract in @(
        "Instruction and project-rule discovery contract",
        "Active-state-preserving compaction",
        "Policy compilation and command safety",
        "Extensions, skills, plugins, hooks, and MCP trust",
        "Subagent contract",
        "Headless and automation result contract",
        "Memory and revalidation"
    )) {
        if ($operationalContent -notmatch [regex]::Escape($requiredContract)) {
            Fail "V6.8 operational module is missing required contract: $requiredContract"
        }
    }

    if ($operationalContent -notmatch "https://github.com/xai-org/grok-build") {
        Fail "V6.8 operational module is missing its comparative Grok Build source URL."
    }
}

foreach ($profileProperty in $manifest.profiles.PSObject.Properties) {
    $profileName = $profileProperty.Name
    $profile = $profileProperty.Value

    if (-not $profile.description) {
        Fail "Profile '$profileName' is missing description."
    }

    $files = @($profile.files)
    if ($files.Count -eq 0) {
        Fail "Profile '$profileName' has no files."
    }

    foreach ($file in $files) {
        Assert-Exists -Root $RepoRoot -RelativePath $file -Label "Profile '$profileName' file"
    }
}

foreach ($groupProperty in $manifest.optional_modules.PSObject.Properties) {
    foreach ($item in @($groupProperty.Value)) {
        Assert-Exists -Root $RepoRoot -RelativePath $item -Label "Optional module '$($groupProperty.Name)' item"
    }
}

foreach ($adapterProperty in $manifest.adapters.PSObject.Properties) {
    Assert-Exists -Root $RepoRoot -RelativePath $adapterProperty.Value -Label "Adapter '$($adapterProperty.Name)'"
}

if (-not $manifest.install) {
    Fail "manifest.json missing install section."
}

Assert-Exists -Root $RepoRoot -RelativePath $manifest.install.stable_entry -Label "Install stable entry"
Assert-Exists -Root $RepoRoot -RelativePath $manifest.install.agent_guide -Label "Install agent guide"
Assert-Exists -Root $RepoRoot -RelativePath $manifest.install.human_guide -Label "Install human guide"
Assert-Exists -Root $RepoRoot -RelativePath $manifest.install.doctor.script -Label "Install doctor script"
Assert-Exists -Root $RepoRoot -RelativePath $manifest.install.validation.script -Label "Install validation script"

foreach ($hostProperty in $manifest.install.hosts.PSObject.Properties) {
    $hostName = $hostProperty.Name
    $installHost = $hostProperty.Value
    Assert-Exists -Root $RepoRoot -RelativePath $installHost.adapter -Label "Install host '$hostName' adapter"
    if (-not $installHost.command) {
        Fail "Install host '$hostName' is missing command."
    }
    if (-not $installHost.output) {
        Fail "Install host '$hostName' is missing output."
    }
}

foreach ($outputProperty in $manifest.host_outputs.PSObject.Properties) {
    $parent = Split-Path -Parent (Join-Path $RepoRoot $outputProperty.Value)
    if (-not $parent) {
        Fail "Host output '$($outputProperty.Name)' has no parent directory."
    }

    $outputPath = Join-Path $RepoRoot $outputProperty.Value
    Assert-Exists -Root $RepoRoot -RelativePath $outputProperty.Value -Label "Host output '$($outputProperty.Name)'"
    $bundleBytes = (Get-Item -LiteralPath $outputPath).Length
    if ($bundleBytes -ge 153600) {
        Fail "Host output '$($outputProperty.Name)' exceeds 150 KB bundle cap ($bundleBytes bytes): $($outputProperty.Value)"
    }
    $outputContent = Get-Content -Raw -Encoding UTF8 -Path $outputPath
    if ($outputContent -notmatch [regex]::Escape("- Version: $($manifest.current_version)")) {
        Fail "Host output '$($outputProperty.Name)' does not declare current version '$($manifest.current_version)'."
    }
    if ($outputContent -match 'file:///([A-Za-z]:|Users/|home/)') {
        Fail "Host output '$($outputProperty.Name)' contains a machine-specific absolute file URI."
    }
    if ($outputContent -match 'AgentLogic_V6_7_0|V6\.7\.0|AgentLogic_V6_7_1|AgentLogic_V6_8_[0-9]|[\uFFFD\u9225]') {
        Fail "Host output '$($outputProperty.Name)' contains stale stable-version references."
    }
}

if ($manifest.current_version -match '^(V6\.(8\.[2-9]|9\.)|V7\.)') {
    $knowledgeModule = "kernel/06_memory_and_maps.cmap"
    Assert-Exists -Root $RepoRoot -RelativePath $knowledgeModule -Label "Project-native knowledge-sync kernel"

    $defaultFiles = @($manifest.profiles.$($manifest.default_profile).files)
    if ($defaultFiles -notcontains $knowledgeModule) {
        Fail "Default profile '$($manifest.default_profile)' does not include '$knowledgeModule'."
    }

    $knowledgeContent = Get-Content -Raw -Encoding UTF8 -Path (Join-Path $RepoRoot $knowledgeModule)
    Assert-Exists -Root $RepoRoot -RelativePath ".cmap/root.cmap" -Label "Repository @cmap/1 root map"
    foreach ($requiredAnchor in @("AGENTS.md", "PROJECT_MAP.md", "CODE_MAP.md", ".learnings/ERRORS.md", "git fetch --prune")) {
        if ($knowledgeContent -notmatch [regex]::Escape($requiredAnchor)) {
            Fail "Project-knowledge kernel is missing required contract: $requiredAnchor"
        }
    }
}

$psExe = if ($PSVersionTable.PSEdition -eq 'Core') { 'pwsh' } else { 'powershell' }
& $psExe -NoProfile -ExecutionPolicy Bypass -File ([IO.Path]::Combine($RepoRoot, 'scripts', 'validate-skill-routing.ps1')) -RepoRoot $RepoRoot
if ($LASTEXITCODE -ne 0) { Fail 'Autonomous skill routing validation failed.' }
& $psExe -NoProfile -ExecutionPolicy Bypass -File ([IO.Path]::Combine($RepoRoot, 'scripts', 'validate-role-personas.ps1')) -RepoRoot $RepoRoot
if ($LASTEXITCODE -ne 0) { Fail 'Role personas contract validation failed.' }

if ($manifest.current_version -match '^(V6\.(8\.[3-9]|9\.)|V7\.)') {
    $referenceWorkflowModule = "kernel/05_frontend_visual_3d.cmap"
    $routingModule = "kernel/04_skills_and_roles.cmap"
    Assert-Exists -Root $RepoRoot -RelativePath $referenceWorkflowModule -Label "Frontend/visual/3D kernel"
    Assert-Exists -Root $RepoRoot -RelativePath $routingModule -Label "Skills/roles kernel"

    $defaultFiles = @($manifest.profiles.$($manifest.default_profile).files)
    foreach ($module in @($referenceWorkflowModule, $routingModule, "contracts/skill-routing.json", "contracts/host-skill-capabilities.json")) {
        if ($defaultFiles -notcontains $module) {
            Fail "Default profile '$($manifest.default_profile)' does not include '$module'."
        }
    }

    foreach ($enforcementAsset in @("contracts/skill-enforcement.json")) {
        if ($defaultFiles -notcontains $enforcementAsset) {
            Fail "Default profile '$($manifest.default_profile)' does not include '$enforcementAsset'."
        }
    }
    if ($defaultFiles -notcontains "contracts/skill-workflow-graph.json") {
        Fail "Default profile '$($manifest.default_profile)' does not include the skill workflow graph contract."
    }

    foreach ($adapter in @($manifest.adapters.PSObject.Properties.Value)) {
        $adapterContent = Get-Content -Raw -Encoding UTF8 -Path (Join-Path $RepoRoot $adapter)
        if ($adapterContent -notmatch [regex]::Escape("deploy-first-party-skill.ps1")) {
            Fail "Adapter '$adapter' does not deploy the required first-party skill."
        }
        if ($adapterContent -notmatch [regex]::Escape("deploy-skill-enforcement.ps1") -or $adapterContent -notmatch [regex]::Escape("-Verify")) {
            Fail "Adapter '$adapter' does not deploy and post-verify the skill enforcement payload."
        }
    }

    $referenceContent = Get-Content -Raw -Encoding UTF8 -Path (Join-Path $RepoRoot $referenceWorkflowModule)
    foreach ($requiredAnchor in @("MengTo/Skills", "UI Preview Gate", "does not import")) {
        if ($referenceContent -notmatch [regex]::Escape($requiredAnchor)) {
            Fail "Reference-to-interface workflow is missing required contract: $requiredAnchor"
        }
    }

    $routingContent = Get-Content -Raw -Encoding UTF8 -Path (Join-Path $RepoRoot $routingModule)
    foreach ($requiredAnchor in @("Mandatory routing procedure", "Problem-to-path matrix", "Skill available")) {
        if ($routingContent -notmatch [regex]::Escape($requiredAnchor)) {
            Fail "Skill-and-tool routing module is missing required contract: $requiredAnchor"
        }
    }
}

if ($PSVersionTable.PSEdition -eq 'Core') {
    [System.Text.Encoding]::RegisterProvider([System.Text.CodePagesEncodingProvider]::Instance)
}
$cp1252 = [System.Text.Encoding]::GetEncoding(1252)
$operationalPs1Files = @(Get-ChildItem -Path (Join-Path $RepoRoot "scripts") -Filter *.ps1) + @(Get-ChildItem -Path (Join-Path $RepoRoot "adapters") -Recurse -Filter *.ps1) + @(Get-Item -Path (Join-Path $RepoRoot "install.ps1"))
foreach ($ps1File in $operationalPs1Files) {
    $bytes = [System.IO.File]::ReadAllBytes($ps1File.FullName)
    $hasBom = ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF)
    $textForParser = if ($hasBom) { [System.Text.Encoding]::UTF8.GetString($bytes, 3, $bytes.Length - 3) } else { $cp1252.GetString($bytes) }
    $tokens = $null
    $parseErrors = $null
    [void][System.Management.Automation.Language.Parser]::ParseInput($textForParser, [ref]$tokens, [ref]$parseErrors)
    if ($parseErrors -and $parseErrors.Count -gt 0) {
        Fail "PowerShell script '$($ps1File.FullName)' failed CP1252 (Windows PowerShell 5.1 default) syntax parse: $($parseErrors[0].Message)"
    }
}

$buildScript = [IO.Path]::Combine($RepoRoot, 'scripts', 'build-profile.ps1')
foreach ($hostName in $manifest.host_outputs.PSObject.Properties.Name) {
    & $psExe -NoProfile -ExecutionPolicy Bypass -File $buildScript -ProfileName $manifest.default_profile -TargetHost $hostName -Verify
    if ($LASTEXITCODE -ne 0) {
        Fail "Host output '$hostName' does not match a generated '$($manifest.default_profile)' profile bundle."
    }
}

$hostCap = Get-Content -Raw -Encoding UTF8 -Path ([IO.Path]::Combine($RepoRoot, 'contracts', 'host-skill-capabilities.json')) | ConvertFrom-Json
$genericSkillsRoot = [IO.Path]::Combine($RepoRoot, 'dist', 'generic', 'skills')
$requiredFirstParty = @($hostCap.first_party_skill) + @($hostCap.additional_first_party_skills | ForEach-Object { $_.id })
foreach ($skillId in $requiredFirstParty) {
    $skillFile = [IO.Path]::Combine($genericSkillsRoot, $skillId, 'SKILL.md')
    if (-not (Test-Path -LiteralPath $skillFile)) {
        Fail "Generic bundle is missing deployed first-party skill: dist/generic/skills/$skillId/SKILL.md"
    }
}
$genericEnfTarget = [IO.Path]::Combine($RepoRoot, 'dist', 'generic', 'skill-enforcement')
& $psExe -NoProfile -ExecutionPolicy Bypass -File ([IO.Path]::Combine($RepoRoot, 'scripts', 'deploy-skill-enforcement.ps1')) -RepoRoot $RepoRoot -TargetPath $genericEnfTarget -Verify
if ($LASTEXITCODE -ne 0) { Fail "Generic skill-enforcement payload verification failed." }

& $psExe -NoProfile -ExecutionPolicy Bypass -File ([IO.Path]::Combine($RepoRoot, 'scripts', 'skill-enforcement.ps1')) -Mode validate-project-usage -RepoRoot $RepoRoot -ProjectRoot $RepoRoot
if ($LASTEXITCODE -ne 0) { Fail "Repository .agentlogic/skill-usage.json and .cmap/root.cmap (or CODE_MAP.md) validation failed." }

if ($manifest.current_version -match '^V(7\.[1-9]|[8-9]\.|\d{2,}\.)') {
    $versionFileTokenLower = ($manifest.current_version.ToLowerInvariant() -replace '\.', '_')
    $expectedMainLogic = "kernel/00_version_{0}.cmap" -f $versionFileTokenLower
} else {
    $versionFileToken = ($manifest.current_version -replace '\.', '_')
    $expectedMainLogic = "versions/AgentLogic_{0}.md" -f $versionFileToken
}
if ($manifest.main_logic_file -ne $expectedMainLogic) {
    Fail "main_logic_file '$($manifest.main_logic_file)' does not match current_version '$($manifest.current_version)'. Expected '$expectedMainLogic'."
}

$agentsMd = Get-Content -Raw -Encoding UTF8 -Path (Join-Path $RepoRoot "AGENTS.md")
if ($agentsMd -notmatch [regex]::Escape($manifest.main_logic_file) -or $agentsMd -notmatch [regex]::Escape($manifest.entry)) {
    Fail "AGENTS.md does not reference the current main_logic_file and entry."
}

$readme = Get-Content -Raw -Encoding UTF8 -Path (Join-Path $RepoRoot "README.md")
if ($readme -notmatch [regex]::Escape($manifest.entry)) {
    Fail "README.md does not reference the stable entry defined by manifest.entry."
}

$provPath = [IO.Path]::Combine($RepoRoot, 'contracts', 'skill-provenance.json')
try {
    $provJson = Get-Content -Raw -Encoding UTF8 -LiteralPath $provPath | ConvertFrom-Json
} catch {
    Fail "Invalid contracts/skill-provenance.json: $($_.Exception.Message)"
}
if ($provJson.schema_version -ne 1 -or @($provJson.skills).Count -eq 0) {
    Fail "contracts/skill-provenance.json must declare schema_version=1 and non-empty skills."
}
foreach ($psk in @($provJson.skills)) {
    if (-not $psk.entrypoint -or -not (Test-Path -LiteralPath (Join-Path $RepoRoot ($psk.entrypoint -replace '/', [IO.Path]::DirectorySeparatorChar)))) {
        Fail "contracts/skill-provenance.json skill '$($psk.id)' has missing entrypoint: $($psk.entrypoint)"
    }
}

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
    Fail "node is required to validate Antigravity SessionStart hook and PS/Node hook parity."
}
if ($manifest.current_version -match '^V7\.') {
    $kernelModule = "kernel/06_memory_and_maps.cmap"
    Assert-Exists -Root $RepoRoot -RelativePath $kernelModule -Label "V7.1 machine-native kernel module"
    Assert-Exists -Root $RepoRoot -RelativePath "scripts/cmap.js" -Label "V7.1 cmap engine"
    Assert-Exists -Root $RepoRoot -RelativePath "scripts/test-cmap.js" -Label "V7.1 cmap test suite"
    Assert-Exists -Root $RepoRoot -RelativePath "scripts/causal-ledger.js" -Label "Project causal ledger engine"
    Assert-Exists -Root $RepoRoot -RelativePath "scripts/test-causal-ledger.js" -Label "Project causal ledger test suite"
    Assert-Exists -Root $RepoRoot -RelativePath ".cmap/root.cmap" -Label "Repository .cmap root map"
    foreach ($kernelFile in @("dist/kernel/agentlogic.cmap", "dist/kernel/skills.cmap", "dist/kernel/rules.cmap")) {
        Assert-Exists -Root $RepoRoot -RelativePath $kernelFile -Label "Compiled V7.1 kernel artifact"
    }
    $kernelVerifyTemp = Join-Path ([IO.Path]::GetTempPath()) ("agentlogic-kernel-verify-" + [guid]::NewGuid().ToString('N'))
    try {
        & node ([IO.Path]::Combine($RepoRoot, 'scripts', 'cmap.js')) compile-agentlogic --repo $RepoRoot --out $kernelVerifyTemp | Out-Null
        if ($LASTEXITCODE -ne 0) { Fail "cmap.js compile-agentlogic verification run failed." }
        foreach ($kf in @('agentlogic.cmap', 'skills.cmap', 'rules.cmap')) {
            $committedKf = [IO.Path]::Combine($RepoRoot, 'dist', 'kernel', $kf)
            $freshKf = Join-Path $kernelVerifyTemp $kf
            if ((Get-FileHash -Algorithm SHA256 -LiteralPath $committedKf).Hash -ne (Get-FileHash -Algorithm SHA256 -LiteralPath $freshKf).Hash) {
                Fail "Committed dist/kernel/$kf is stale. Re-run 'node scripts/cmap.js compile-agentlogic'."
            }
        }
    } finally {
        if (Test-Path -LiteralPath $kernelVerifyTemp) {
            Remove-Item -LiteralPath $kernelVerifyTemp -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
    $modulesDir = Join-Path $RepoRoot "modules"
    if (Test-Path -LiteralPath $modulesDir) {
        $leftoverMd = @(Get-ChildItem -LiteralPath $modulesDir -Filter *.md -File -ErrorAction SilentlyContinue)
        if ($leftoverMd.Count -gt 0) {
            Fail "Legacy modules/*.md files still exist ($($leftoverMd.Count)). V7.1 requires de-Markdownized kernel/*.cmap only."
        }
    }
    $kernelCorpus = (@(Get-ChildItem -Path (Join-Path $RepoRoot "kernel") -Filter *.cmap -File | ForEach-Object { Get-Content -Raw -Encoding UTF8 -Path $_.FullName })) -join "`n"
    for ($m = 1; $m -le 55; $m++) {
        $tag = 'M{0:D2}' -f $m
        if ($kernelCorpus -notmatch ("\b" + $tag + "\b")) {
            Fail "Kernel corpus kernel/*.cmap is missing module coverage tag: $tag"
        }
    }
    $defaultFiles = @($manifest.profiles.$($manifest.default_profile).files)
    if ($defaultFiles -notcontains $kernelModule) {
        Fail "Default profile '$($manifest.default_profile)' does not include '$kernelModule'."
    }
    foreach ($jsRel in @("scripts/cmap.js", "scripts/test-cmap.js", "scripts/causal-ledger.js", "scripts/test-causal-ledger.js", "scripts/skill-radar.js", "scripts/test-skill-radar.js", "scripts/error-ledger.js", "scripts/test-error-ledger.js", "scripts/exp-manager.js", "scripts/test-exp-manager.js", "scripts/tool-runtime.js", "scripts/test-tool-runtime.js")) {
        Assert-Exists -Root $RepoRoot -RelativePath $jsRel -Label "V7/V8 JS module"
        & node --check ([IO.Path]::Combine($RepoRoot, ($jsRel -replace '/', [IO.Path]::DirectorySeparatorChar)))
        if ($LASTEXITCODE -ne 0) {
            Fail "V7.1 JS script failed 'node --check': $jsRel"
        }
    }
    Assert-Exists -Root $RepoRoot -RelativePath "contracts/tool-registry.json" -Label "CLI tool registry contract"
    Assert-Exists -Root $RepoRoot -RelativePath ".gitattributes" -Label "Git LF line-ending contract"
    Assert-Exists -Root $RepoRoot -RelativePath "docs/adr/0001-de-skillification-kernel-exp-tools.md" -Label "V8 de-skillification ADR"
    foreach ($expFile in @("exp/builtin/backend-db-migrations.cmap", "exp/builtin/backend-concurrency-idempotency.cmap", "exp/builtin/backend-auth-boundaries.cmap", "exp/builtin/backend-reliability-testing.cmap", "exp/builtin/backend-devops-deploy.cmap", "exp/builtin/appsec-review-core.cmap", "exp/builtin/gh-pr-ci-sop.cmap", "exp/builtin/code-refinement-core.cmap", "exp/builtin/ui-visual-concept.cmap", "exp/builtin/ui-motion-interaction.cmap", "exp/builtin/ui-stack-components.cmap", "exp/builtin/ui-craft-hardening.cmap", "exp/builtin/game-gameplay-feel.cmap", "exp/builtin/novel-story-craft.cmap", "exp/builtin/career-resume-craft.cmap", "exp/builtin/office-doc-qa.cmap", "exp/builtin/chrome-mv3-pitfalls.cmap", "exp/builtin/diagram-clarity-core.cmap", "exp/builtin/media-storyboard-core.cmap", "exp/builtin/anime-drama-pipeline.cmap", "exp/builtin/motion-3d-studio-routing.cmap", "exp/builtin/avatar-3d-vrm-charakuru.cmap", "exp/builtin/illustration-color-design.cmap", "exp/builtin/character-ref-workbench-mcp.cmap", "exp/builtin/illustration-expression-prompts.cmap", "exp/builtin/illustration-environment-effects.cmap")) {
        Assert-Exists -Root $RepoRoot -RelativePath $expFile -Label "Built-in experience pack"
    }
    & node ([IO.Path]::Combine($RepoRoot, 'scripts', 'exp-manager.js')) check --repo $RepoRoot | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Fail "exp-manager.js check failed for repository experience packs."
    }
    & node ([IO.Path]::Combine($RepoRoot, 'scripts', 'tool-runtime.js')) check --repo $RepoRoot | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Fail "tool-runtime.js check failed for contracts/tool-registry.json."
    }
}
$hookJsPath = [IO.Path]::Combine($RepoRoot, 'adapters', 'antigravity', 'session-start-hook.js')
& node --check $hookJsPath
if ($LASTEXITCODE -ne 0) {
    Fail "Antigravity SessionStart hook failed 'node --check': $hookJsPath"
}
$hookOutput = '{}' | & node $hookJsPath
if ($LASTEXITCODE -ne 0) {
    Fail "Antigravity SessionStart hook exited with code $LASTEXITCODE."
}
try {
    $hookJson = ($hookOutput -join "`n") | ConvertFrom-Json
} catch {
    Fail "Antigravity SessionStart hook did not emit valid JSON: $($_.Exception.Message)"
}
$sysMsg = [string]$hookJson.injectSteps[0].systemMessage.systemMessage
if ($sysMsg -notmatch 'AgentLogic Startup Gate Active' -or $sysMsg -notmatch 'Gate 1') {
    Fail "Antigravity SessionStart hook JSON payload is missing Gate 1 startup prompt."
}
$userMd = [string]$hookJson.injectSteps[0].systemMessage.metadata.user_markdown
if ($userMd -notmatch 'AgentLogic') {
    Fail "Antigravity SessionStart hook JSON payload is missing metadata.user_markdown startup banner."
}

$statusLineJsPath = [IO.Path]::Combine($RepoRoot, 'adapters', 'antigravity', 'status-line.js')
& node --check $statusLineJsPath
if ($LASTEXITCODE -ne 0) {
    Fail "Antigravity statusLine script failed 'node --check': $statusLineJsPath"
}
$hygieneJsPath = [IO.Path]::Combine($RepoRoot, 'scripts', 'history-hygiene.js')
& node --check $hygieneJsPath
if ($LASTEXITCODE -ne 0) {
    Fail "History hygiene script failed 'node --check': $hygieneJsPath"
}
$statusLineOut = '{"cwd":"."}' | & node $statusLineJsPath
if ($LASTEXITCODE -ne 0) {
    Fail "Antigravity statusLine script exited with code $LASTEXITCODE."
}
$statusLineText = ($statusLineOut -join "`n")
if ($statusLineText -notmatch 'AgentLogic' -or $statusLineText -notmatch 'Gates 1-4') {
    Fail "Antigravity statusLine output did not contain expected AgentLogic status segments. Got: [$statusLineText]"
}

$parityTemp = Join-Path ([IO.Path]::GetTempPath()) ("agentlogic-hook-parity-" + [guid]::NewGuid().ToString('N'))
try {
    $psTarget = Join-Path $parityTemp 'ps-GEMINI.md'
    $nodeHome = Join-Path $parityTemp 'node home'
    $psHomeDir = Join-Path $parityTemp 'ps home'
    $nodeTarget = [IO.Path]::Combine($nodeHome, '.gemini', 'GEMINI.md')
    $bundleDummy = [IO.Path]::Combine($nodeHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'AGENTS_BUNDLE.md')
    $skillsDummy = [IO.Path]::Combine($nodeHome, '.gemini', 'skills')
    $enfDummy = [IO.Path]::Combine($nodeHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'skill-enforcement')

    & $psExe -NoProfile -ExecutionPolicy Bypass -File ([IO.Path]::Combine($RepoRoot, 'scripts', 'install-hook.ps1')) -TargetHost antigravity -TargetPath $psTarget -RepoRoot $RepoRoot -BundlePath $bundleDummy -SkillsRoot $skillsDummy -EnforcementRoot $enfDummy -UserHome $parityTemp | Out-Null
    if ($LASTEXITCODE -ne 0) { Fail "install-hook.ps1 parity check invocation failed." }

    & node ([IO.Path]::Combine($RepoRoot, 'scripts', 'install.js')) --host antigravity --user-home $nodeHome --non-interactive | Out-Null
    if ($LASTEXITCODE -ne 0) { Fail "install.js parity check invocation failed." }

    $utf8NoBom = [System.Text.UTF8Encoding]::new($false)
    $psHookText = ([System.IO.File]::ReadAllText($psTarget, $utf8NoBom)).Replace("`r`n", "`n")
    $nodeHookText = ([System.IO.File]::ReadAllText($nodeTarget, $utf8NoBom)).Replace("`r`n", "`n")
    if (-not [string]::Equals($psHookText, $nodeHookText, [System.StringComparison]::Ordinal)) {
        Fail "PowerShell install-hook.ps1 and Node.js install.js produced divergent hook content."
    }
    $nodeHookBytes = $utf8NoBom.GetByteCount($nodeHookText)
    if ($nodeHookBytes -gt 24576) {
        Fail "Antigravity GEMINI.md hook exceeds 24 KB limit ($nodeHookBytes bytes)."
    }

    # Verify PS build-profile.ps1 and Node install.js executive header parity
    $genericOutPath = Join-Path $parityTemp 'node-generic-AGENTLOGIC.md'
    & node ([IO.Path]::Combine($RepoRoot, 'scripts', 'install.js')) --host generic --target-path $genericOutPath --non-interactive | Out-Null
    if ($LASTEXITCODE -ne 0) { Fail "install.js --host generic parity check failed." }
    $psGenericHeader = (([System.IO.File]::ReadAllText((Join-Path $RepoRoot 'dist\generic\AGENTLOGIC.md'), $utf8NoBom)).Replace("`r`n", "`n") -split "`n---`n")[0].Trim()
    $nodeGenericHeader = (([System.IO.File]::ReadAllText($genericOutPath, $utf8NoBom)).Replace("`r`n", "`n") -split "`n---`n")[0].Trim()
    if (-not [string]::Equals($psGenericHeader, $nodeGenericHeader, [System.StringComparison]::Ordinal)) {
        Fail "PowerShell build-profile.ps1 and Node.js install.js produced divergent executive bundle headers."
    }

    # Verify deployed enforcement scripts work from an external working directory
    Push-Location $parityTemp
    try {
        $deployedHealthRaw = & node ([IO.Path]::Combine($enfDummy, 'scripts', 'skill-radar.js')) health
        if ($LASTEXITCODE -ne 0) { Fail "Deployed skill-radar.js health failed from external directory." }
        $deployedHealth = ($deployedHealthRaw -join "`n") | ConvertFrom-Json
        $expectedFirstPartyCount = 1 + @($hostCap.additional_first_party_skills).Count
        if ([int]$deployedHealth.first_party_count -lt $expectedFirstPartyCount -or [int]$deployedHealth.broken.Count -ne 0) {
            Fail "Deployed skill-radar.js health failed: first_party_count=$($deployedHealth.first_party_count), expected>=$expectedFirstPartyCount, broken=$($deployedHealth.broken.Count)"
        }
        $deployedRulePage = & node ([IO.Path]::Combine($enfDummy, 'scripts', 'cmap.js')) page rk:002
        if ($LASTEXITCODE -ne 0) { Fail "Deployed cmap.js page rk:002 failed from external directory." }
        $deployedRulePageText = ($deployedRulePage -join "`n")
        if ($deployedRulePageText -notmatch '@PAGE rk:002') {
            Fail "Deployed cmap.js page rk:002 returned empty or missing @PAGE rk:002 from external directory."
        }
        & node ([IO.Path]::Combine($enfDummy, 'scripts', 'exp-manager.js')) check --repo $enfDummy | Out-Null
        if ($LASTEXITCODE -ne 0) { Fail "Deployed exp-manager.js check failed from external directory." }
        & node ([IO.Path]::Combine($enfDummy, 'scripts', 'tool-runtime.js')) check --repo $enfDummy | Out-Null
        if ($LASTEXITCODE -ne 0) { Fail "Deployed tool-runtime.js check failed from external directory." }
        & node ([IO.Path]::Combine($enfDummy, 'scripts', 'error-ledger.js')) check --project $parityTemp | Out-Null
        if ($LASTEXITCODE -ne 0) { Fail "Deployed error-ledger.js check failed from external directory." }
    } finally {
        Pop-Location
    }

    $nodeStatusLinePath = [IO.Path]::Combine($nodeHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'hooks', 'status-line.js')
    if (-not (Test-Path -LiteralPath $nodeStatusLinePath)) {
        Fail "Antigravity Node installer did not deploy status-line.js: $nodeStatusLinePath"
    }
    $nodeSettingsPath = [IO.Path]::Combine($nodeHome, '.gemini', 'antigravity-cli', 'settings.json')
    if (-not (Test-Path -LiteralPath $nodeSettingsPath)) {
        Fail "Antigravity Node installer did not write settings.json: $nodeSettingsPath"
    }
    $nodeSettingsJson = Get-Content -Raw -Encoding UTF8 -LiteralPath $nodeSettingsPath | ConvertFrom-Json
    if (-not ($nodeSettingsJson.statusLine -and $nodeSettingsJson.statusLine.enabled -eq $true -and $nodeSettingsJson.statusLine.stack_with_default -eq $true -and $nodeSettingsJson.statusLine.type -eq 'command')) {
        Fail "Antigravity Node installer settings.json statusLine block did not match expected configuration."
    }

    & $psExe -NoProfile -ExecutionPolicy Bypass -File ([IO.Path]::Combine($RepoRoot, 'adapters', 'antigravity', 'install.ps1')) -UserHome $psHomeDir -NonInteractive | Out-Null
    if ($LASTEXITCODE -ne 0) { Fail "Antigravity PS installer parity check invocation failed." }
    $psSettingsPath = [IO.Path]::Combine($psHomeDir, '.gemini', 'antigravity-cli', 'settings.json')
    if (-not (Test-Path -LiteralPath $psSettingsPath)) {
        Fail "Antigravity PS installer did not write settings.json: $psSettingsPath"
    }
    $psSettingsJson = Get-Content -Raw -Encoding UTF8 -LiteralPath $psSettingsPath | ConvertFrom-Json
    if (-not ($psSettingsJson.statusLine -and $psSettingsJson.statusLine.enabled -eq $true -and $psSettingsJson.statusLine.stack_with_default -eq $true -and $psSettingsJson.statusLine.type -eq 'command')) {
        Fail "Antigravity PS installer settings.json statusLine block did not match expected configuration."
    }

    if ($env:OS -eq 'Windows_NT') {
        foreach ($pair in @(
            @{ Label = 'Node'; Cmd = [string]$nodeSettingsJson.statusLine.command },
            @{ Label = 'PS'; Cmd = [string]$psSettingsJson.statusLine.command }
        )) {
            $cmdStr = $pair.Cmd
            if ($cmdStr.Contains('"')) {
                Fail "Antigravity $($pair.Label) statusLine.command must not contain double quotes on Windows: $cmdStr"
            }
            if ($cmdStr -notmatch 'AgentLogic/hooks/status-line\.js') {
                Fail "Antigravity $($pair.Label) statusLine.command missing AgentLogic/hooks/status-line.js marker: $cmdStr"
            }
            $cmdParts = $cmdStr -split '\s+'
            if ($cmdParts.Count -ne 3 -or $cmdParts[0] -ne 'node' -or $cmdParts[1] -ne '-e') {
                Fail "Antigravity $($pair.Label) statusLine.command must split into 3 tokens (node -e <expr>): $cmdStr"
            }
            $cmdOut1 = '{"cwd":"."}' | cmd /c $cmdStr
            if ($LASTEXITCODE -ne 0) {
                Fail "Antigravity $($pair.Label) statusLine.command failed under cmd /c with exit code ${LASTEXITCODE}: $cmdStr"
            }
            $cmdText1 = ($cmdOut1 -join "`n")
            if ($cmdText1 -notmatch 'AgentLogic' -or $cmdText1 -notmatch 'Gates 1-4') {
                Fail "Antigravity $($pair.Label) statusLine.command cmd /c output missing expected segments. Got: [$cmdText1]"
            }
            $cmdOut2 = '{"cwd":"."}' | & $cmdParts[0] $cmdParts[1] $cmdParts[2]
            if ($LASTEXITCODE -ne 0) {
                Fail "Antigravity $($pair.Label) statusLine.command failed under split execution with exit code ${LASTEXITCODE}: $cmdStr"
            }
            $cmdText2 = ($cmdOut2 -join "`n")
            if ($cmdText2 -notmatch 'AgentLogic' -or $cmdText2 -notmatch 'Gates 1-4') {
                Fail "Antigravity $($pair.Label) statusLine.command split execution output missing expected segments. Got: [$cmdText2]"
            }
        }
    }
} finally {
    if (Test-Path -LiteralPath $parityTemp) {
        Remove-Item -LiteralPath $parityTemp -Recurse -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "AgentLogic package validation passed."
Write-Host "Repo root: $RepoRoot"
Write-Host "Default profile: $($manifest.default_profile)"
Write-Host "Current version: $($manifest.current_version)"
