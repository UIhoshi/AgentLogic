# MANDATORY LOGIC GATE
#
# Read `AGENTS.md` and `README.md` before making changes here.
# Then follow the repository-declared logic entry chain.
# Before every new coding round, determine whether this task extends the previous round.
# If not, explicitly ask whether to forget/compress context first.
# This is a blocking gate; do not begin implementation before it is complete.

param([string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path)
$ErrorActionPreference = 'Stop'
$root = Join-Path ([IO.Path]::GetTempPath()) ("agentlogic-skill-enforcement-test-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $root | Out-Null
function Expect-Failure([scriptblock]$Action, [string]$Label) {
    $failed = $false
    try { & $Action } catch { $failed = $true }
    if (-not $failed) { throw "Expected failure did not occur: $Label" }
}
function New-Artifact([string]$Name) {
    $path = [IO.Path]::Combine($root, 'artifacts', "$Name.txt")
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $path) | Out-Null
    Set-Content -LiteralPath $path -Value "evidence:$Name" -Encoding utf8
    return $path
}
function New-BriefArtifact([string]$Name, [string]$MockupDecision = 'requested') {
    $path = [IO.Path]::Combine($root, 'artifacts', "$Name.md")
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $path) | Out-Null
    $lines = @(
        "# Requirements Brief ($Name)",
        "",
        "## Goal and users",
        "Build a reliable user workflow for $Name.",
        "",
        "## Core flow",
        "User opens screen, completes action, sees feedback.",
        "",
        "## Scope and non-goals",
        "In scope: core flow. Non-goal: billing rewrite.",
        "",
        "## Content, brand, and assets",
        "Clean editorial layout with neutral typography.",
        "",
        "## Integrations, data, and permissions",
        "Standard authenticated session API.",
        "",
        "## Responsive, accessibility, and performance constraints",
        "Desktop and 390px mobile responsive, keyboard accessible.",
        "",
        "## Acceptance criteria",
        "All checks pass and visual QA verifies layout bounds.",
        "",
        "## Decision log",
        "- User approval: approved",
        "- Mockup decision: $MockupDecision"
    )
    [IO.File]::WriteAllText($path, ($lines -join "`n"), [Text.UTF8Encoding]::new($false))
    return $path
}
try {
    & ([IO.Path]::Combine($RepoRoot, 'scripts', 'validate-skill-registry.ps1')) -RepoRoot $RepoRoot
    & ([IO.Path]::Combine($RepoRoot, 'scripts', 'validate-skill-routing.ps1')) -RepoRoot $RepoRoot

    $statePath = Join-Path $root 'feature.json'
    $gate = [IO.Path]::Combine($RepoRoot, 'scripts', 'skill-enforcement.ps1')
    $featureBrief = New-BriefArtifact 'feature-requirements-brief'
    $featureBehavior = New-Artifact 'feature-behavior-result'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $statePath -TaskId feature -TaskClass major_feature -ChangeScope multi_file -UiScope none -ExternalEffect none -ClaimType behavior_change
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $statePath -AvailableSkill product-requirements-grilling,tdd-guide,code-simplifier
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $statePath -RouteId requirements-grilling -Evidence skill_file_read
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $statePath -RouteId requirements-grilling -Evidence single_question_dialogue,approved_requirements_brief,brief_validator_result -Artifact "requirements_brief=$featureBrief"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $statePath -RouteId test-design -Evidence test_plan
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $statePath -RouteId test-design -Evidence relevant_test_or_explicit_gap,command_result -Artifact "behavior_result=$featureBehavior"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $statePath -RouteId code-refinement -Evidence code_simplifier_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $statePath -RouteId code-refinement -Evidence refinement_or_smell_check,behavior_preserved_verification
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $statePath

    $uiPath = Join-Path $root 'ui.json'
    $uiBrief = New-BriefArtifact 'ui-requirements-brief'
    $uiBriefOriginal = Get-Content -Raw -Encoding UTF8 -LiteralPath $uiBrief
    $designDirection = New-Artifact 'ui-design-direction'; $mockup = New-Artifact 'ui-mockup'; $implementation = New-Artifact 'ui-implementation-validation'; $behavior = New-Artifact 'ui-behavior-result'; $browser = New-Artifact 'ui-browser-observation'; $visual = New-Artifact 'ui-visual-capture'; $review = New-Artifact 'ui-review-report'; $handover = New-Artifact 'ui-handover'
    Set-Content -LiteralPath $mockup -Value 'approved mockup: .specify/mockups/ui.png' -Encoding utf8
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $uiPath -TaskId ui -TaskClass major_feature -ChangeScope multi_file -UiScope substantial_refactor -ExternalEffect none -ClaimType behavior_change
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $uiPath -AvailableSkill product-requirements-grilling,ui-ux-pro-max,imagegen,senior-frontend,tdd-guide,code-simplifier,playwright,screenshot,code-reviewer
    $uiState = Get-Content -Raw -Encoding UTF8 -LiteralPath $uiPath | ConvertFrom-Json
    if (@($uiState.routes | Where-Object route_id -eq 'design-direction')[0].selected_skill -ne 'ui-ux-pro-max') { throw 'Preflight did not select ui-ux-pro-max as the primary design-direction skill.' }
    if (@($uiState.routes | Where-Object route_id -eq 'code-review')[0].selected_skill -ne 'code-reviewer') { throw 'Preflight did not switch code review to an available approved alias.' }
    Expect-Failure { & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId ui-implementation -Evidence senior_frontend_run } 'UI implementation invocation before requirements and UI design close'
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId requirements-grilling -Evidence skill_file_read
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId requirements-grilling -Evidence single_question_dialogue,approved_requirements_brief,brief_validator_result -Artifact "requirements_brief=$uiBrief"
    Set-Content -LiteralPath $uiBrief -Value 'tampered' -Encoding utf8
    Expect-Failure { & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId design-direction -Evidence native_design_direction_run } 'Design direction after a tampered requirements artifact'
    [IO.File]::WriteAllText($uiBrief, $uiBriefOriginal, [Text.UTF8Encoding]::new($false))
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId design-direction -Evidence ui_ux_pro_max_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId design-direction -Evidence selected_or_user_confirmed_design_direction -Artifact "design_direction_record=$designDirection"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId ui-design -Evidence imagegen_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId ui-design -Evidence approved_requirements_brief,mockup_requested_or_explicit_opt_out,approved_mockup_or_explicit_opt_out,visual_verification_plan -Artifact "mockup_or_opt_out_record=$mockup"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId ui-implementation -Evidence senior_frontend_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId ui-implementation -Evidence approved_requirements_brief,approved_mockup_or_explicit_opt_out,implementation_validation,visual_verification_plan,real_world_reference_grounding_if_applicable -Artifact "implementation_validation_record=$implementation"
    Expect-Failure { & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId code-review -Evidence code_review_run } 'Website code review before behavior and browser/visual verification close'
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId test-design -Evidence test_plan
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId test-design -Evidence relevant_test_or_explicit_gap,command_result -Artifact "behavior_result=$behavior"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId code-refinement -Evidence code_simplifier_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId code-refinement -Evidence refinement_or_smell_check,behavior_preserved_verification
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId browser-verification -Evidence playwright_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId browser-verification -Evidence fresh_browser_observation,captured_artifact -Artifact "browser_observation=$browser"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId visual-verification -Evidence screenshot_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId visual-verification -Evidence screenshot_or_equivalent,boundary_check -Artifact "visual_capture=$visual"
    Expect-Failure { & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId handover -Evidence native_handover_run } 'Handover before code review closes'
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId code-review -Evidence code_review_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId code-review -Evidence review_report,severity_and_evidence -Artifact "review_report=$review"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId handover -Evidence native_handover_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $uiPath -RouteId handover -Evidence reviewable_handover -Artifact "handover_record=$handover"
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $uiPath

    $refactorPath = Join-Path $root 'refactor.json'
    $refactorBehavior = New-Artifact 'refactor-behavior-result'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $refactorPath -TaskId refactor -TaskClass refactor -ChangeScope multi_file -UiScope none -ExternalEffect none -ClaimType code_refinement
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $refactorPath -AvailableSkill code-simplifier,tdd-guide
    $refactorState = Get-Content -Raw -Encoding UTF8 -LiteralPath $refactorPath | ConvertFrom-Json
    if (@($refactorState.routes | Where-Object route_id -eq 'code-refinement')[0].selected_skill -ne 'code-simplifier') { throw 'Refactor did not automatically select code-simplifier on code-refinement route.' }
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $refactorPath -RouteId code-refinement -Evidence code_simplifier_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $refactorPath -RouteId code-refinement -Evidence refinement_or_smell_check,behavior_preserved_verification
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $refactorPath -RouteId test-design -Evidence test_plan
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $refactorPath -RouteId test-design -Evidence relevant_test_or_explicit_gap,command_result -Artifact "behavior_result=$refactorBehavior"
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $refactorPath

    $decompilePath = Join-Path $root 'decompile.json'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $decompilePath -TaskId decompile -TaskClass decompile_or_reconstruct -ChangeScope isolated -UiScope none -ExternalEffect none -ClaimType decompile_reconstruction
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $decompilePath -AvailableSkill decompile-reconstruction
    $decompileState = Get-Content -Raw -Encoding UTF8 -LiteralPath $decompilePath | ConvertFrom-Json
    if (@($decompileState.routes | Where-Object route_id -eq 'decompile-reconstruction')[0].selected_skill -ne 'decompile-reconstruction') { throw 'Decompile task did not automatically select decompile-reconstruction route.' }
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $decompilePath -RouteId decompile-reconstruction -Evidence decompile_reconstruction_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $decompilePath -RouteId decompile-reconstruction -Evidence target_format_and_toolchain_triage,decompiled_or_reconstructed_artifact
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $decompilePath

    $v69Path = Join-Path $root 'v69-domains.json'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $v69Path -TaskId v69 -TaskClass office_document -ChangeScope isolated -UiScope none -ExternalEffect none -ClaimType role_selection,office_document,multimodal_media,novel_writing,diagram_flowchart
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $v69Path -AvailableSkill role-persona-router,office-pro-suite,multimodal-media-director,novel-story-architect,diagram-flowchart-architect
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v69Path -RouteId role-selection -Evidence role_persona_router_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v69Path -RouteId role-selection -Evidence recommended_role_menu_presented,selected_or_confirmed_role_persona
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v69Path -RouteId multimodal-media -Evidence multimodal_media_director_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v69Path -RouteId multimodal-media -Evidence structured_media_prompt_or_storyboard,generated_media_or_production_sheet
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v69Path -RouteId office-document -Evidence office_pro_suite_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v69Path -RouteId office-document -Evidence office_design_and_formula_standard_check,generated_or_verified_office_artifact
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v69Path -RouteId novel-writing -Evidence novel_story_architect_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v69Path -RouteId novel-writing -Evidence story_bible_and_scene_beat_check,anti_ai_cliche_and_continuity_audit
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v69Path -RouteId diagram-flowchart -Evidence diagram_flowchart_architect_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v69Path -RouteId diagram-flowchart -Evidence spatial_zoning_and_zero_overlap_check,diagram_artifact_or_mermaid_preview
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $v69Path

    $v692Path = Join-Path $root 'v692-domains.json'
    $v692Review = New-Artifact 'v692-review-report'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $v692Path -TaskId v692 -TaskClass security_review -ChangeScope isolated -UiScope none -ExternalEffect none -ClaimType data_visualization,web_game,gh_ci_or_pr_triage,skill_evaluation,screenplay_manga_video,career_job_search
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $v692Path -AvailableSkill appsec-review,web-data-visualization,web-game-studio,gh-pr-ci-triage,skill-evaluator,screenplay-manga-director,career-job-search
    $v692State = Get-Content -Raw -Encoding UTF8 -LiteralPath $v692Path | ConvertFrom-Json
    if (@($v692State.routes | Where-Object route_id -eq 'security-review')[0].selected_skill -ne 'appsec-review') { throw 'Security review did not select appsec-review as primary skill.' }
    Expect-Failure { & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $v692Path } 'validate rejects pending/unclosed routes by default'
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $v692Path -AllowIncomplete
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId security-review -Evidence appsec_review_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId security-review -Evidence self_refuted_findings,trust_decision -Artifact "review_report=$v692Review"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId screenplay-manga-video -Evidence screenplay_manga_director_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId screenplay-manga-video -Evidence visual_script_format_and_hook_check,continuity_and_handoff_audit
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId career-job-search -Evidence career_job_search_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId career-job-search -Evidence fact_bank_truthfulness_verified,jd_fit_score_and_tailored_packet_verified
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId data-visualization -Evidence web_data_visualization_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId data-visualization -Evidence analytical_encoding_and_dual_viewport_check,verified_visualization_artifact
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId web-game-development -Evidence web_game_studio_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId web-game-development -Evidence core_loop_and_asset_architecture_check,browser_playtest_verification
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId gh-pr-ci-triage -Evidence gh_pr_ci_triage_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId gh-pr-ci-triage -Evidence gh_checks_or_comments_inspected,verified_ci_or_pr_fix_plan
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId skill-evaluation -Evidence skill_evaluator_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $v692Path -RouteId skill-evaluation -Evidence skill_structure_and_token_budget_audit,prioritized_fix_first_report
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $v692Path

    foreach ($tc in @('data_visualization','web_game','gh_ci_or_pr_triage','skill_evaluation','screenplay_manga_video','career_job_search')) {
        $tcPath = Join-Path $root ("tc-" + $tc + ".json")
        & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $tcPath -TaskId ("tc-" + $tc) -TaskClass $tc -ChangeScope isolated -UiScope none -ExternalEffect none
        & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $tcPath -AvailableSkill web-data-visualization,web-game-studio,gh-pr-ci-triage,skill-evaluator,screenplay-manga-director,career-job-search
    }

    $blockedUiPath = Join-Path $root 'ui-no-imagegen.json'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $blockedUiPath -TaskId ui-no-img -TaskClass feature -ChangeScope isolated -UiScope net_new -ExternalEffect none
    Expect-Failure { & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $blockedUiPath -AvailableSkill product-requirements-grilling,ui-ux-pro-max,taste-skill,multimodal-media-director,senior-frontend,tdd-guide,playwright,screenshot,code-reviewer } 'ui-design preflight must fail without image/mockup capability even when multimodal-media-director is present'
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $blockedUiPath -AvailableSkill product-requirements-grilling,ui-ux-pro-max,imagegen,senior-frontend,tdd-guide,playwright,screenshot,code-reviewer
    $recoveredUi = Get-Content -Raw -Encoding UTF8 -LiteralPath $blockedUiPath | ConvertFrom-Json
    $uiDesignRec = @($recoveredUi.routes | Where-Object route_id -eq 'ui-design')[0]
    if ($uiDesignRec.state -ne 'preflight_passed' -or $null -ne $uiDesignRec.blocked_reason) { throw 'Blocked route failed to recover cleanly on re-preflight.' }

    $trivialBehaviorPath = Join-Path $root 'trivial-behavior.json'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $trivialBehaviorPath -TaskId trivial-behavior -TaskClass trivial_fix -ChangeScope isolated -UiScope none -ExternalEffect none -ClaimType behavior_change
    $trivialBehaviorState = Get-Content -Raw -Encoding UTF8 -LiteralPath $trivialBehaviorPath | ConvertFrom-Json
    if (@($trivialBehaviorState.matched_route_ids) -notcontains 'test-design') { throw 'trivial_fix with ClaimType behavior_change must match test-design.' }

    $pkgReviewPath = Join-Path $root 'pkg-review.json'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $pkgReviewPath -TaskId pkg-review -TaskClass package -ChangeScope isolated -UiScope none -ExternalEffect local_package -ClaimType release_review
    $pkgReviewState = Get-Content -Raw -Encoding UTF8 -LiteralPath $pkgReviewPath | ConvertFrom-Json
    if (@($pkgReviewState.matched_route_ids) -notcontains 'code-review' -or @($pkgReviewState.matched_route_ids) -notcontains 'package-release') { throw 'package with ClaimType release_review must match code-review and package-release.' }

    $newSessionPath = Join-Path $root 'new-session.json'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $newSessionPath -TaskId new-session -TaskClass feature -ChangeScope isolated -UiScope none -ExternalEffect none -NewSession
    $newSessionState = Get-Content -Raw -Encoding UTF8 -LiteralPath $newSessionPath | ConvertFrom-Json
    if (@($newSessionState.matched_route_ids) -notcontains 'role-selection' -or @($newSessionState.matched_route_ids) -notcontains 'test-design') { throw '-NewSession must automatically include role-selection alongside task routes.' }

    $relArtifactDir = Join-Path $root 'rel-cwd'
    New-Item -ItemType Directory -Force -Path $relArtifactDir | Out-Null
    $relStatePath = Join-Path $relArtifactDir 'rel-state.json'
    $null = New-Artifact 'rel-behavior'
    Push-Location $root
    try {
        & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $relStatePath -TaskId rel-cwd -TaskClass feature -ChangeScope isolated -UiScope none -ExternalEffect none
        & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $relStatePath -AvailableSkill tdd-guide
        & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $relStatePath -RouteId test-design -Evidence test_plan
        & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $relStatePath -RouteId test-design -Evidence relevant_test_or_explicit_gap,command_result -Artifact 'behavior_result=artifacts/rel-behavior.txt'
    } finally {
        Pop-Location
    }
    Push-Location ([IO.Path]::GetTempPath())
    try {
        & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $relStatePath
    } finally {
        Pop-Location
    }

    $forgedPath = Join-Path $root 'forged-closed.json'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $forgedPath -TaskId forged -TaskClass data_visualization -ChangeScope isolated -UiScope none -ExternalEffect none
    $forgedObj = Get-Content -Raw -Encoding UTF8 -LiteralPath $forgedPath | ConvertFrom-Json
    $forgedObj.routes[0].state = 'closed'
    [IO.File]::WriteAllText($forgedPath, ($forgedObj | ConvertTo-Json -Depth 20), [Text.UTF8Encoding]::new($false))
    Expect-Failure { & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $forgedPath } 'validate must reject hand-edited state=closed without invocation/closure evidence'

    $webModPath = Join-Path $root 'web-mod.json'
    $webModImpl = New-Artifact 'web-mod-impl'
    $webModVisual = New-Artifact 'web-mod-visual'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $webModPath -TaskId web-mod -TaskClass trivial_fix -ChangeScope isolated -UiScope small_correction -ExternalEffect none
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $webModPath -AvailableSkill modern-web-guidance,screenshot
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $webModPath -RouteId web-platform-modernization -Evidence modern_web_guidance_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $webModPath -RouteId web-platform-modernization -Evidence modern_web_guidance_checked,real_world_reference_grounding_if_applicable,downloaded_media_visually_inspected_if_applicable,baseline_fallback_verified -Artifact "implementation_validation_record=$webModImpl"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $webModPath -RouteId visual-verification -Evidence screenshot_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $webModPath -RouteId visual-verification -Evidence screenshot_or_equivalent,boundary_check -Artifact "visual_capture=$webModVisual"
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $webModPath

    $releasePath = Join-Path $root 'release.json'
    $releaseReview = New-Artifact 'release-review-report'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $releasePath -TaskId release -TaskClass release -ChangeScope isolated -UiScope none -ExternalEffect remote_release -ClaimType release_review -AvailableSkill code-review,release-manager
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $releasePath -AvailableSkill release-manager,code-review
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $releasePath -RouteId code-review -Evidence code_review_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $releasePath -RouteId code-review -Evidence review_report,severity_and_evidence -Artifact "review_report=$releaseReview"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $releasePath -RouteId package-release -Evidence release_manager_run
    Expect-Failure { & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $releasePath -RouteId package-release -Evidence artifact_validation,post_result_inspection } 'remote release without exact target confirmation'
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $releasePath -RouteId package-release -Evidence artifact_validation,post_result_inspection,exact_remote_target_confirmation -RemoteTarget 'UIhoshi/AgentLogic@v6.9.0'
    $releaseState = Get-Content -Raw -Encoding UTF8 -LiteralPath $releasePath | ConvertFrom-Json
    $recordedRemoteTarget = @($releaseState.routes | Where-Object { $_.route_id -eq 'package-release' } | Select-Object -ExpandProperty remote_target)
    if ($recordedRemoteTarget.Count -ne 1 -or $recordedRemoteTarget[0] -ne 'UIhoshi/AgentLogic@v6.9.0') { throw 'Remote release target was not recorded.' }

    $packagePath = Join-Path $root 'package.json'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $packagePath -TaskId package -TaskClass package -ChangeScope isolated -UiScope none -ExternalEffect local_package -ClaimType none
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $packagePath
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $packagePath -RouteId package-release -Evidence native_package_validation_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $packagePath -RouteId package-release -Evidence artifact_validation,post_result_inspection

    $fixtureSkills = [IO.Path]::Combine($root, 'registry-fixture', 'skills', 'example')
    New-Item -ItemType Directory -Force -Path $fixtureSkills | Out-Null
    Set-Content -LiteralPath (Join-Path $fixtureSkills 'SKILL.md') -Value '# example' -Encoding utf8
    $emptyRegistry = [IO.Path]::Combine($root, 'registry-fixture', 'registry.json')
    '{"schema_version":1,"lifecycle_states":["mandatory","conditional","manual_only","archived","deprecated"],"records":[]}' | Set-Content -LiteralPath $emptyRegistry -Encoding utf8
    Expect-Failure { & ([IO.Path]::Combine($RepoRoot, 'scripts', 'validate-skill-registry.ps1')) -RepoRoot $RepoRoot -RegistryPath $emptyRegistry -SkillsRoot ([IO.Path]::Combine($root, 'registry-fixture', 'skills')) } 'unregistered portable skill'

    $projectRoot = Join-Path $root 'project'
    New-Item -ItemType Directory -Force -Path (Join-Path $projectRoot '.agentlogic') | Out-Null
    '{"schema_version":1,"reviewed_commit":"abc123","skills":[{"skill_id":"tdd-guide","capability":"test_engineering","flows":["validation"],"trigger":"behavior_change","source":"host","status":"active"}]}' | Set-Content -LiteralPath ([IO.Path]::Combine($projectRoot, '.agentlogic', 'skill-usage.json')) -Encoding utf8
    "# Code Map`n`n## Skill Usage`n| Durable flow | Capability / skill | Trigger | Source of truth | Reviewed commit |`n| --- | --- | --- | --- | --- |`n| validation | tdd-guide | behavior_change | .agentlogic/skill-usage.json | abc123 |" | Set-Content -LiteralPath (Join-Path $projectRoot 'CODE_MAP.md') -Encoding utf8
    & $gate -Mode validate-project-usage -RepoRoot $RepoRoot -ProjectRoot $projectRoot
    & $gate -Mode validate-project-usage -ProjectRoot $projectRoot
    (Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $projectRoot 'CODE_MAP.md')).Replace('behavior_change','incorrect_trigger') | Set-Content -LiteralPath (Join-Path $projectRoot 'CODE_MAP.md') -Encoding utf8
    Expect-Failure { & $gate -Mode validate-project-usage -RepoRoot $RepoRoot -ProjectRoot $projectRoot } 'inconsistent CODE_MAP Skill Usage row'

    $handoffPath = Join-Path $root 'mockup-handoff.json'
    $hBriefV1 = New-BriefArtifact 'handoff-brief-v1'
    $hDirV1 = New-Artifact 'handoff-dir-v1'
    $hMockupV1 = New-Artifact 'handoff-mockup-v1'
    Set-Content -LiteralPath $hMockupV1 -Value 'approved mockup: .specify/mockups/v1.png' -Encoding utf8
    $hBriefV2 = New-BriefArtifact 'handoff-brief-v2'
    $hDirV2 = New-Artifact 'handoff-dir-v2'
    $hMockupV2 = New-Artifact 'handoff-mockup-v2'
    Set-Content -LiteralPath $hMockupV2 -Value 'approved mockup: .specify/mockups/v2.png' -Encoding utf8
    $hImplV2 = New-Artifact 'handoff-impl-v2'
    $hBriefV3 = New-BriefArtifact 'handoff-brief-v3'
    $hDirV3 = New-Artifact 'handoff-dir-v3'
    $hDeltaV3 = New-Artifact 'handoff-delta-v3'
    $hImplV3 = New-Artifact 'handoff-impl-v3'

    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $handoffPath -TaskId mockup-handoff -TaskClass major_feature -ChangeScope multi_file -UiScope net_new -ExternalEffect none -ClaimType behavior_change
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $handoffPath -AvailableSkill product-requirements-grilling,ui-ux-pro-max,imagegen,senior-frontend,tdd-guide,code-simplifier,playwright,screenshot,code-reviewer
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId requirements-grilling -Evidence skill_file_read
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId requirements-grilling -Evidence single_question_dialogue,approved_requirements_brief,brief_validator_result -Artifact "requirements_brief=$hBriefV1"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId design-direction -Evidence ui_ux_pro_max_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId design-direction -Evidence selected_or_user_confirmed_design_direction -Artifact "design_direction_record=$hDirV1"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-design -Evidence imagegen_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-design -Evidence approved_requirements_brief,mockup_requested_or_explicit_opt_out,approved_mockup_or_explicit_opt_out,visual_verification_plan -Artifact "mockup_or_opt_out_record=$hMockupV1"

    $handoffState = Get-Content -Raw -Encoding UTF8 -LiteralPath $handoffPath | ConvertFrom-Json
    $uiDesignNode = @($handoffState.routes | Where-Object route_id -eq 'ui-design')[0]
    $briefRev = @($uiDesignNode.dependency_revisions | Where-Object { $_.route_id -eq 'requirements-grilling' -and $_.kind -eq 'requirements_brief' })
    $expectedBriefV1Hash = (Get-FileHash -LiteralPath $hBriefV1 -Algorithm SHA256).Hash
    if ($briefRev.Count -ne 1 -or $briefRev[0].sha256 -ne $expectedBriefV1Hash) { throw 'ui-design closure did not record requirements_brief SHA-256 revision.' }

    # Case 1: Editing requirements brief on disk after mockup approval must block ui-implementation.
    Set-Content -LiteralPath $hBriefV1 -Value 'v2: add OAuth and SSO login tabs' -Encoding utf8
    Expect-Failure { & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-implementation -Evidence senior_frontend_run } 'ui-implementation must fail when brief changed on disk after mockup approval'

    # Case 2: Updating upstream brief hash in state without re-approving stale ui-design must still block.
    $stalePath = Join-Path $root 'stale-handoff.json'
    Copy-Item -LiteralPath $handoffPath -Destination $stalePath -Force
    $staleObj = Get-Content -Raw -Encoding UTF8 -LiteralPath $stalePath | ConvertFrom-Json
    $staleReqRec = @($staleObj.routes | Where-Object route_id -eq 'requirements-grilling')[0]
    $staleReqArt = @($staleReqRec.artifacts | Where-Object kind -eq 'requirements_brief')[0]
    $staleReqArt.sha256 = (Get-FileHash -LiteralPath $hBriefV1 -Algorithm SHA256).Hash
    [IO.File]::WriteAllText($stalePath, ($staleObj | ConvertTo-Json -Depth 30), [Text.UTF8Encoding]::new($false))
    Expect-Failure { & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $stalePath -RouteId ui-implementation -Evidence senior_frontend_run } 'ui-implementation must reject stale ui-design approval bound to older brief revision'
    Expect-Failure { & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $stalePath -AllowIncomplete } 'validate must reject stale ui-design approval bound to older brief revision'

    # Case 3 (Path A): Reopen cascade invalidates downstream approvals and allows code after mockup v2 approval.
    & $gate -Mode reopen -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId requirements-grilling -Reason 'Requirement changed: add OAuth and SSO tabs'
    $reopenedObj = Get-Content -Raw -Encoding UTF8 -LiteralPath $handoffPath | ConvertFrom-Json
    foreach ($rid in @('requirements-grilling','design-direction','ui-design')) {
        $r = @($reopenedObj.routes | Where-Object route_id -eq $rid)[0]
        if ($r.state -ne 'preflight_passed' -or $r.invalidated_by -ne 'requirements-grilling') { throw "Route '$rid' was not cleanly reset by reopen cascade." }
    }
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId requirements-grilling -Evidence skill_file_read
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId requirements-grilling -Evidence single_question_dialogue,approved_requirements_brief,brief_validator_result -Artifact "requirements_brief=$hBriefV2"
    Expect-Failure { & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-implementation -Evidence senior_frontend_run } 'ui-implementation must remain blocked before design-direction and ui-design re-close for brief v2'
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId design-direction -Evidence ui_ux_pro_max_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId design-direction -Evidence selected_or_user_confirmed_design_direction -Artifact "design_direction_record=$hDirV2"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-design -Evidence imagegen_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-design -Evidence approved_requirements_brief,mockup_requested_or_explicit_opt_out,approved_mockup_or_explicit_opt_out,visual_verification_plan -Artifact "mockup_or_opt_out_record=$hMockupV2"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-implementation -Evidence senior_frontend_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-implementation -Evidence approved_requirements_brief,approved_mockup_or_explicit_opt_out,implementation_validation,visual_verification_plan,real_world_reference_grounding_if_applicable -Artifact "implementation_validation_record=$hImplV2"
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $handoffPath -AllowIncomplete

    # Case 4 (Path B): Small requirement addition after implementation -> reopen -> keep base mockup + explicit delta confirmation.
    Set-Content -LiteralPath $hDeltaV3 -Value 'base_mockup=handoff-mockup-v1; placement=below_email_input; priority=secondary; states=loading,error' -Encoding utf8
    & $gate -Mode reopen -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId requirements-grilling -Reason 'Small addition: magic-link button below email input'
    $reopenedB = Get-Content -Raw -Encoding UTF8 -LiteralPath $handoffPath | ConvertFrom-Json
    if (@($reopenedB.routes | Where-Object route_id -eq 'ui-implementation')[0].state -ne 'preflight_passed') { throw 'ui-implementation was not invalidated when requirements-grilling reopened.' }
    Expect-Failure { & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-implementation -Evidence senior_frontend_run } 'ui-implementation must fail after reopen before delta confirmation'
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId requirements-grilling -Evidence skill_file_read
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId requirements-grilling -Evidence single_question_dialogue,approved_requirements_brief,brief_validator_result -Artifact "requirements_brief=$hBriefV3"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId design-direction -Evidence ui_ux_pro_max_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId design-direction -Evidence selected_or_user_confirmed_design_direction -Artifact "design_direction_record=$hDirV3"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-design -Evidence delta_confirmation_without_regeneration
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-design -Evidence approved_requirements_brief,mockup_requested_or_explicit_opt_out,approved_mockup_or_explicit_opt_out,visual_verification_plan -Artifact "mockup_or_opt_out_record=$hDeltaV3"
    $stateAfterDelta = Get-Content -Raw -Encoding UTF8 -LiteralPath $handoffPath | ConvertFrom-Json
    $deltaNode = @($stateAfterDelta.routes | Where-Object route_id -eq 'ui-design')[0]
    $deltaRev = @($deltaNode.dependency_revisions | Where-Object { $_.route_id -eq 'requirements-grilling' -and $_.kind -eq 'requirements_brief' })
    if ($deltaRev.Count -ne 1 -or $deltaRev[0].sha256 -ne (Get-FileHash -LiteralPath $hBriefV3 -Algorithm SHA256).Hash) { throw 'Delta confirmation did not bind to brief v3 SHA-256.' }
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-implementation -Evidence senior_frontend_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $handoffPath -RouteId ui-implementation -Evidence approved_requirements_brief,approved_mockup_or_explicit_opt_out,implementation_validation,visual_verification_plan,real_world_reference_grounding_if_applicable -Artifact "implementation_validation_record=$hImplV3"
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $handoffPath -AllowIncomplete

    # Hardening negative checks: empty dependency_revisions, tampered workflow_requires, invalid brief, 0-byte artifact
    $emptyDepPath = Join-Path $root 'empty-dep.json'
    Copy-Item -LiteralPath $handoffPath -Destination $emptyDepPath -Force
    $emptyDepObj = Get-Content -Raw -Encoding UTF8 -LiteralPath $emptyDepPath | ConvertFrom-Json
    @($emptyDepObj.routes | Where-Object route_id -eq 'ui-design')[0].dependency_revisions = @()
    [IO.File]::WriteAllText($emptyDepPath, ($emptyDepObj | ConvertTo-Json -Depth 30), [Text.UTF8Encoding]::new($false))
    Expect-Failure { & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $emptyDepPath -AllowIncomplete } 'validate must reject cleared dependency_revisions'

    $tamperReqPath = Join-Path $root 'tamper-wreq.json'
    Copy-Item -LiteralPath $handoffPath -Destination $tamperReqPath -Force
    $tamperReqObj = Get-Content -Raw -Encoding UTF8 -LiteralPath $tamperReqPath | ConvertFrom-Json
    @($tamperReqObj.routes | Where-Object route_id -eq 'ui-implementation')[0].workflow_requires = @()
    [IO.File]::WriteAllText($tamperReqPath, ($tamperReqObj | ConvertTo-Json -Depth 30), [Text.UTF8Encoding]::new($false))
    Expect-Failure { & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $tamperReqPath -AllowIncomplete } 'validate must reject tampered workflow_requires'

    $badBriefPath = Join-Path $root 'bad-brief-task.json'
    $badBriefFile = New-Artifact 'unapproved-brief'
    $zeroByteFile = Join-Path $root 'artifacts\zero.txt'
    [IO.File]::WriteAllText($zeroByteFile, '', [Text.UTF8Encoding]::new($false))
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $badBriefPath -TaskId bad-brief -TaskClass feature -ChangeScope isolated -UiScope net_new -ExternalEffect none
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $badBriefPath -AvailableSkill product-requirements-grilling,ui-ux-pro-max,imagegen,senior-frontend,tdd-guide,playwright,screenshot,code-reviewer
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $badBriefPath -RouteId requirements-grilling -Evidence skill_file_read
    Expect-Failure { & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $badBriefPath -RouteId requirements-grilling -Evidence single_question_dialogue,approved_requirements_brief,brief_validator_result -Artifact "requirements_brief=$zeroByteFile" } 'closure must reject 0-byte artifact'
    Expect-Failure { & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $badBriefPath -RouteId requirements-grilling -Evidence single_question_dialogue,approved_requirements_brief,brief_validator_result -Artifact "requirements_brief=$badBriefFile" } 'closure must reject unapproved/invalid requirements brief'

    # Hardening negative check: reject mockup_or_opt_out_record stored inside host conversation/brain history
    $badLocPath = Join-Path $root 'bad-mockup-loc.json'
    $badLocBrief = New-BriefArtifact 'bad-loc-brief'
    $badLocDir = New-Artifact 'bad-loc-dir'
    $brainMockup = [IO.Path]::Combine($root, '.gemini', 'antigravity-cli', 'brain', '11111111-2222-3333-4444-555555555555', 'bad-mockup.png')
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $brainMockup) | Out-Null
    Set-Content -LiteralPath $brainMockup -Value 'fake-png-in-brain-history' -Encoding utf8
    $localMockup = [IO.Path]::Combine($root, '.specify', 'mockups', 'good-mockup.png')
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $localMockup) | Out-Null
    Set-Content -LiteralPath $localMockup -Value 'fake-png-in-project-mockups' -Encoding utf8
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $badLocPath -TaskId bad-mockup-loc -TaskClass feature -ChangeScope isolated -UiScope net_new -ExternalEffect none
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $badLocPath -AvailableSkill product-requirements-grilling,ui-ux-pro-max,imagegen,senior-frontend,tdd-guide,playwright,screenshot,code-reviewer
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $badLocPath -RouteId requirements-grilling -Evidence skill_file_read
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $badLocPath -RouteId requirements-grilling -Evidence single_question_dialogue,approved_requirements_brief,brief_validator_result -Artifact "requirements_brief=$badLocBrief"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $badLocPath -RouteId design-direction -Evidence ui_ux_pro_max_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $badLocPath -RouteId design-direction -Evidence selected_or_user_confirmed_design_direction -Artifact "design_direction_record=$badLocDir"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $badLocPath -RouteId ui-design -Evidence imagegen_run
    Expect-Failure { & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $badLocPath -RouteId ui-design -Evidence approved_requirements_brief,mockup_requested_or_explicit_opt_out,approved_mockup_or_explicit_opt_out,visual_verification_plan -Artifact "mockup_or_opt_out_record=$brainMockup" } 'ui-design closure must reject mockup stored in host conversation/brain history'
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $badLocPath -RouteId ui-design -Evidence approved_requirements_brief,mockup_requested_or_explicit_opt_out,approved_mockup_or_explicit_opt_out,visual_verification_plan -Artifact "mockup_or_opt_out_record=$localMockup"
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $badLocPath -AllowIncomplete

    # Experience assignment gate checks (-RequireExpGate)
    $expGatePath = Join-Path $root 'exp-gate-feature.json'
    $expBrief = New-BriefArtifact 'exp-gate-brief'
    $expBehavior = New-Artifact 'exp-gate-behavior'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $expGatePath -TaskId exp-gate-feature -TaskClass major_feature -ChangeScope multi_file -UiScope none -ExternalEffect none -ClaimType behavior_change -RequireExpGate -LeadRole 1
    & $gate -Mode preflight -RepoRoot $RepoRoot -TaskStatePath $expGatePath -AvailableSkill product-requirements-grilling,tdd-guide,code-simplifier
    # Pre-dev route requirements-grilling is allowed while exp_assignment is pending
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $expGatePath -RouteId requirements-grilling -Evidence skill_file_read
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $expGatePath -RouteId requirements-grilling -Evidence single_question_dialogue,approved_requirements_brief,brief_validator_result -Artifact "requirements_brief=$expBrief"
    # Implementation/test route MUST fail while exp_assignment is still pending
    Expect-Failure { & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $expGatePath -RouteId test-design -Evidence test_plan } 'test-design must block while exp_assignment gate is pending'
    & $gate -Mode record-exp-assignment -RepoRoot $RepoRoot -TaskStatePath $expGatePath -ExpStatus searched_approved -LeadRole 1 -AssignedPack backend-db-migrations -SubagentPack backend-reliability-testing -Reason 'User approved searched pack'
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $expGatePath -RouteId test-design -Evidence test_plan
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $expGatePath -RouteId test-design -Evidence relevant_test_or_explicit_gap,command_result -Artifact "behavior_result=$expBehavior"
    & $gate -Mode record-invocation -RepoRoot $RepoRoot -TaskStatePath $expGatePath -RouteId code-refinement -Evidence code_simplifier_run
    & $gate -Mode closure -RepoRoot $RepoRoot -TaskStatePath $expGatePath -RouteId code-refinement -Evidence refinement_or_smell_check,behavior_preserved_verification
    & $gate -Mode validate -RepoRoot $RepoRoot -TaskStatePath $expGatePath

    # trivial_fix auto-exempts exp_assignment even when -RequireExpGate is set
    $expExemptPath = Join-Path $root 'exp-gate-exempt.json'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $expExemptPath -TaskId exp-gate-exempt -TaskClass trivial_fix -ChangeScope isolated -UiScope none -ExternalEffect none -ClaimType none -RequireExpGate
    $expExemptState = Get-Content -Raw -Encoding UTF8 -LiteralPath $expExemptPath | ConvertFrom-Json
    if ($expExemptState.exp_assignment.status -ne 'exempt') { throw "trivial_fix with -RequireExpGate must initialize exp_assignment.status to 'exempt', got '$($expExemptState.exp_assignment.status)'." }

    # small_refactor also auto-exempts exp_assignment and skips requirements-grilling SDD
    $smallRefPath = Join-Path $root 'small-refactor-exempt.json'
    & $gate -Mode initialize -RepoRoot $RepoRoot -TaskStatePath $smallRefPath -TaskId small-refactor-exempt -TaskClass small_refactor -ChangeScope isolated -UiScope none -ExternalEffect none -ClaimType none -RequireExpGate
    $smallRefState = Get-Content -Raw -Encoding UTF8 -LiteralPath $smallRefPath | ConvertFrom-Json
    if ($smallRefState.exp_assignment.status -ne 'exempt') { throw "small_refactor with -RequireExpGate must initialize exp_assignment.status to 'exempt', got '$($smallRefState.exp_assignment.status)'." }
    if (@($smallRefState.matched_route_ids) -contains 'requirements-grilling') { throw "small_refactor must not pull in requirements-grilling SDD." }

    Write-Host 'Skill enforcement tests passed.'
}
finally {
    if (Test-Path -LiteralPath $root) { Remove-Item -LiteralPath $root -Recurse -Force }
}
