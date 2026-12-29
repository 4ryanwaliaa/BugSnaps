$ErrorActionPreference = 'Stop'
$originalLocalAppData = $env:LOCALAPPDATA
$testRoot = Join-Path ([IO.Path]::GetTempPath()) ('edr-agent-test-' + [guid]::NewGuid().ToString('N'))
$env:LOCALAPPDATA = $testRoot
$base = Join-Path $testRoot 'EndpointRadarAgent'
$null = New-Item -ItemType Directory -Path $base -Force
$runner = Join-Path $PSScriptRoot '../public/downloads/endpointradar/run-agent.ps1'
Add-Type -AssemblyName System.Security
$rawSecret = [Text.Encoding]::UTF8.GetBytes(('a' * 43))
[IO.File]::WriteAllBytes((Join-Path $base 'secret.bin'), [Security.Cryptography.ProtectedData]::Protect($rawSecret, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser))
@{ workspaceId='workspace'; deviceId='device'; scannerPath='scanner.exe' } | ConvertTo-Json | Set-Content (Join-Path $base 'config.json')
$global:fakeSchedule = @{ enabled=$true; intervalMinutes=60; scanRequestedAt=$null }
$global:postIds = @()
$global:scanCalls = 0
$global:failPost = $true
$global:obsoletePost = $false
$global:obsoleteStatus = 409
$global:failureEvents = 0
$global:servicingSource = @{ state='in_progress'; error_code=2147483648; private_extra='never-upload' }
$global:lastPayload = $null
function Invoke-WebRequest {
    param($Uri,$Headers,$Method,[switch]$UseBasicParsing,$MaximumRedirection,$TimeoutSec,$ContentType,$Body)
    if ($Uri -ne 'https://bugsnaps.in/endpointradar/api/device/workspace/device') { throw 'Incorrect host or endpoint' }
    if ($Method -eq 'Get') { return @{ StatusCode=200; Content=($global:fakeSchedule | ConvertTo-Json) } }
    $payload = [Text.Encoding]::UTF8.GetString($Body) | ConvertFrom-Json
    if ($payload.event -eq 'scan_error') { $global:failureEvents++; return @{ StatusCode=200 } }
    $global:lastPayload = $payload
    $global:postIds += $payload.scanId
    if ($global:obsoletePost) {
        $obsoleteError = New-Object System.Exception('obsolete capture')
        $obsoleteError | Add-Member -NotePropertyName Response -NotePropertyValue @{ StatusCode=$global:obsoleteStatus }
        throw $obsoleteError
    }
    if ($global:failPost) { throw 'simulated lost response' }
    return @{ StatusCode=200 }
}
function Start-Process {
    param($FilePath,$ArgumentList,[switch]$PassThru,$WindowStyle)
    if ($WindowStyle -ne 'Hidden') { throw 'Background scanner must not open a visible window' }
    $global:scanCalls++
    $output = $ArgumentList[-1].Trim('"')
    @{ hostname='test-machine'; vulnerabilities=@(); last_scan_at='2026-10-28T00:00:00Z'; secure_boot_servicing=$global:servicingSource } | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $output
    $process = New-Object PSObject -Property @{ ExitCode=0 }
    $process | Add-Member ScriptMethod WaitForExit { param($timeout) return $true }
    return $process
}
try {
    try { & $runner; throw 'Expected a simulated failure' } catch { if ($_.Exception.Message -ne 'simulated lost response') { throw } }
    if (-not (Test-Path (Join-Path $base 'pending.json'))) { throw 'Failed upload did not preserve pending scan' }
    if ($global:lastPayload.scan.secure_boot_servicing.state -ne 'in_progress' -or $global:lastPayload.scan.secure_boot_servicing.error_code -ne 2147483648 -or $null -ne $global:lastPayload.scan.secure_boot_servicing.private_extra) { throw 'Servicing evidence was not safely filtered' }
    $queuedStart = (Get-Content (Join-Path $base 'pending.json') -Raw | ConvertFrom-Json).scanStartedAt
    if (-not $queuedStart) { throw 'Pending scan has no start anchor' }
    $global:failPost = $false
    & $runner
    if ($global:postIds.Count -ne 2 -or $global:postIds[0] -ne $global:postIds[1]) { throw 'Retry did not reuse the same scan ID' }
    $savedState = Get-Content (Join-Path $base 'state.json') -Raw | ConvertFrom-Json
    if ([DateTimeOffset]::Parse($savedState.lastScanStartedAt) -ne [DateTimeOffset]::Parse($queuedStart)) { throw 'Retry changed the original scan start anchor' }
    if ($global:scanCalls -ne 1 -or (Test-Path (Join-Path $base 'pending.json'))) { throw 'Retry state was not cleared' }
    & $runner
    if ($global:scanCalls -ne 1) { throw 'Interval was not respected' }
    $global:fakeSchedule.scanRequestedAt = [DateTimeOffset]::UtcNow.ToString('o')
    $global:servicingSource = @{ state='updated<script>'; error_code='0'; private_extra='never-upload' }
    & $runner
    if ($global:scanCalls -ne 2) { throw 'Retest request was not honored' }
    if ($global:lastPayload.scan.secure_boot_servicing.state -ne 'unknown' -or $null -ne $global:lastPayload.scan.secure_boot_servicing.error_code) { throw 'Malformed servicing evidence was not treated as unknown' }
    & $runner
    if ($global:scanCalls -ne 2) { throw 'Retest request was repeated' }
    # The task and a scan started by hand must not run at the same time.
    $global:fakeSchedule.scanRequestedAt = [DateTimeOffset]::UtcNow.AddSeconds(30).ToString('o')
    $failuresBefore = $global:failureEvents
    $held = [IO.File]::Open((Join-Path $base 'agent.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
    try { & $runner } finally { $held.Dispose() }
    if ($global:scanCalls -ne 2 -or $global:failureEvents -ne $failuresBefore) { throw 'A second run overlapped the first' }
    $global:fakeSchedule.enabled = $false
    $global:fakeSchedule.scanRequestedAt = [DateTimeOffset]::UtcNow.AddMinutes(1).ToString('o')
    & $runner
    if ($global:scanCalls -ne 2) { throw 'Disabled device started a scan' }
    $global:fakeSchedule.enabled = $true
    $global:fakeSchedule.scanRequestedAt = [DateTimeOffset]::UtcNow.AddMinutes(2).ToString('o')
    $global:obsoletePost = $true
    try { & $runner; throw 'Expected obsolete capture rejection' } catch { if ($_.Exception.Message -notlike '*HTTP 409*') { throw } }
    if (Test-Path (Join-Path $base 'pending.json')) { throw 'Obsolete capture blocks future scans' }
    if (-not (Test-Path (Join-Path $base 'rejected-latest.json'))) { throw 'Rejected evidence was not preserved' }
    $global:obsoletePost = $false
    & $runner
    if ($global:scanCalls -ne 4) { throw 'A fresh scan did not run after obsolete rejection' }
    $global:fakeSchedule.scanRequestedAt = [DateTimeOffset]::UtcNow.AddMinutes(3).ToString('o')
    $global:obsoleteStatus = 422
    $global:obsoletePost = $true
    try { & $runner; throw 'Expected invalid timestamp rejection' } catch { if ($_.Exception.Message -notlike '*HTTP 422*') { throw } }
    if (Test-Path (Join-Path $base 'pending.json')) { throw 'Invalid timestamp blocks recovery after correcting the clock' }
    $global:obsoletePost = $false
    & $runner
    if ($global:scanCalls -ne 6 -or $global:failureEvents -ne 3) { throw 'Clock recovery or generic failure reporting did not work' }
    foreach ($status in @(400, 413)) {
        $global:fakeSchedule.scanRequestedAt = [DateTimeOffset]::UtcNow.AddMinutes(4 + $status).ToString('o')
        $global:obsoleteStatus = $status
        $global:obsoletePost = $true
        try { & $runner; throw 'Expected permanent validation rejection' } catch { if ($_.Exception.Message -notlike "*HTTP $status*") { throw } }
        if (Test-Path (Join-Path $base 'pending.json')) { throw "HTTP $status blocks a fresh scan" }
        if (-not (Test-Path (Join-Path $base 'rejected-latest.json'))) { throw "HTTP $status did not preserve the rejected report" }
        $previousCount = $global:scanCalls
        $global:obsoletePost = $false
        & $runner
        if ($global:scanCalls -ne $previousCount + 1) { throw "HTTP $status did not recover with a fresh scan" }
    }
    $global:fakeSchedule.scanRequestedAt = [DateTimeOffset]::UtcNow.AddDays(1).ToString('o')
    $global:obsoleteStatus = 429
    $global:obsoletePost = $true
    try { & $runner; throw 'Expected rate-limit rejection' } catch { if ($_.Exception.Message -ne 'obsolete capture') { throw } }
    if (-not (Test-Path (Join-Path $base 'pending.json'))) { throw 'A temporary rate limit discarded the queued scan' }
    $global:obsoletePost = $false
    $savedId = (Get-Content (Join-Path $base 'pending.json') -Raw | ConvertFrom-Json).scanId
    & $runner
    if ($global:postIds[-1] -ne $savedId) { throw 'A temporary rate limit did not retry the same scan' }
    # A previous scan starts about 15 minutes ago and takes a minute; the
    # next tick is four seconds early. It is due despite recent upload time.
    $global:fakeSchedule.intervalMinutes = 15
    $global:fakeSchedule.scanRequestedAt = $null
    $clock = [DateTimeOffset]::UtcNow
    @{ lastScanStartedAt=$clock.AddMinutes(-15).AddSeconds(4).ToString('o'); lastSuccess=$clock.AddMinutes(-14).AddSeconds(4).ToString('o'); lastRequest='' } | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $base 'state.json') -Encoding UTF8
    $previousCount = $global:scanCalls
    & $runner
    if ($global:scanCalls -ne $previousCount + 1) { throw '15-minute tick skipped a scan due to completion time or small jitter' }
    # A substantially early tick is not due.
    $clock = [DateTimeOffset]::UtcNow
    @{ lastScanStartedAt=$clock.AddMinutes(-14).AddSeconds(-40).ToString('o'); lastSuccess=$clock.AddMinutes(-13).ToString('o'); lastRequest='' } | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $base 'state.json') -Encoding UTF8
    $previousCount = $global:scanCalls
    & $runner
    if ($global:scanCalls -ne $previousCount) { throw 'Scan ran before the jitter tolerance' }
    # An invalid or future start falls back to a valid legacy completion time.
    $clock = [DateTimeOffset]::UtcNow
    foreach ($badStart in @('invalid', $clock.AddDays(1).ToString('o'))) {
        @{ lastScanStartedAt=$badStart; lastSuccess=$clock.ToString('o'); lastRequest='' } | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $base 'state.json') -Encoding UTF8
        & $runner
        if ($global:scanCalls -ne $previousCount) { throw 'Bad start bypassed a valid legacy schedule anchor' }
    }
    @{ lastScanStartedAt=$clock.ToString('o'); lastSuccess=$clock.AddMinutes(-20).ToString('o'); lastRequest='' } | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $base 'state.json') -Encoding UTF8
    & $runner
    if ($global:scanCalls -ne $previousCount + 1) { throw 'A start after upload incorrectly made an old scan fresh' }
    $previousCount = $global:scanCalls
    # A future completion is not a valid anchor that can suppress scans forever.
    @{ lastScanStartedAt='invalid'; lastSuccess=$clock.AddDays(1).ToString('o'); lastRequest='' } | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $base 'state.json') -Encoding UTF8
    & $runner
    if ($global:scanCalls -ne $previousCount + 1) { throw 'Invalid and future anchors suppressed a scan' }
    Write-Output 'PASS: retry, schedule, retest, single run at a time, disabled state, permanent validation recovery, temporary rate limits, and failure reporting.'
} finally {
    $env:LOCALAPPDATA = $originalLocalAppData
    if (([IO.Path]::GetFullPath($testRoot)).StartsWith([IO.Path]::GetTempPath(), [StringComparison]::OrdinalIgnoreCase)) { Remove-Item -LiteralPath $testRoot -Recurse -Force -ErrorAction SilentlyContinue }
}
