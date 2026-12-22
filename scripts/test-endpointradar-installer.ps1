# Runs the Windows installer with Task Scheduler and the network replaced by
# stand-ins. The installer refuses elevated windows, so run this unelevated:
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-endpointradar-installer.ps1
$ErrorActionPreference = 'Stop'
# Load the real modules first and stop automatic loading. Otherwise Windows can
# load ScheduledTasks later, replace the stand-ins and register a real task.
Import-Module ScheduledTasks, Microsoft.PowerShell.Management, Microsoft.PowerShell.Utility, Microsoft.PowerShell.Security
$PSModuleAutoLoadingPreference = 'None'
$originalLocalAppData = $env:LOCALAPPDATA
$testRoot = Join-Path ([IO.Path]::GetTempPath()) ('edr-installer-test-' + [guid]::NewGuid().ToString('N'))
$env:LOCALAPPDATA = $testRoot
$base = Join-Path $testRoot 'EndpointRadarAgent'
$private = Join-Path $testRoot 'Packages\Some.App_test\LocalCache\Local'
$null = New-Item -ItemType Directory -Path $private -Force
$scanner = Join-Path $testRoot 'endpointradar.exe'
[IO.File]::WriteAllText($scanner, '')
$installer = Join-Path $PSScriptRoot '../public/downloads/endpointradar/install-agent.ps1'
$global:results = @()
$global:tasks = 0
$global:messages = @()
function Read-Host { param($Prompt,[switch]$AsSecureString) $s = New-Object Security.SecureString; foreach ($c in ('a' * 43).ToCharArray()) { $s.AppendChar($c) }; return $s }
function Invoke-WebRequest { param($Uri,$Headers,$Method,[switch]$UseBasicParsing,$MaximumRedirection,$TimeoutSec) return @{ StatusCode=200 } }
function Get-ScheduledTask { param($TaskName,$ErrorAction) }
function Register-ScheduledTask { param($TaskName,$Action,$Trigger,$Settings,$Principal) $global:tasks++; $global:action = $Action; $global:principal = $Principal }
function Unregister-ScheduledTask { param($TaskName,[switch]$Confirm,$ErrorAction) $global:tasks-- }
function Get-ScheduledTaskInfo {
    param($TaskName,$ErrorAction)
    $next = $global:results[0]
    if ($global:results.Count -gt 1) { $global:results = @($global:results[1..($global:results.Count - 1)]) }
    if ($next -eq 267009 -and $global:helperStarts) { [IO.File]::WriteAllText((Join-Path $base 'agent.lock'), '') }
    return @{ LastTaskResult=[uint32]$next; LastRunTime=$(if ($next -eq 267011) { [datetime]'1999-11-30' } else { Get-Date }) }
}
function Start-Sleep { param($Seconds) }
function Write-Host { param($Object) $global:messages += [string]$Object }
function Write-Warning { param($Message) $global:messages += "WARNING: $Message" }
function Assert-StandIns {
    foreach ($name in 'Get-ScheduledTask','Register-ScheduledTask','Unregister-ScheduledTask','Get-ScheduledTaskInfo','Invoke-WebRequest','Read-Host') {
        if ((Get-Command $name).ScriptBlock.File -ne $PSCommandPath) { throw "$name is not a stand-in; refusing to touch this PC" }
    }
}
function Install([long[]]$Results, [switch]$HelperStarts) {
    $global:results = $Results; $global:helperStarts = [bool]$HelperStarts; $global:messages = @(); $global:tasks = 0
    Assert-StandIns
    & $installer -WorkspaceId 'workspace' -DeviceId 'device' -ScannerPath $scanner
}
function Reset-Agent { if (Test-Path -LiteralPath $base) { Remove-Item -LiteralPath $base -Recurse -Force } }
function Assert($Condition, $Message) { if (-not $Condition) { throw $Message } }
try {
    # Files that land in an app's private AppData copy: refuse, leave nothing.
    $link = Join-Path $private 'EndpointRadarAgent'
    $null = cmd /c mklink /J "$link" "$base"
    try { Install 0; throw 'Expected a refusal' } catch { if ($_.Exception.Message -notlike '*private copy*Start menu*') { throw } }
    Assert (-not (Test-Path -LiteralPath $base)) 'A refused install left its directory behind'
    Assert ($global:tasks -eq 0) 'A refused install created a task'
    $null = cmd /c rmdir "$link"
    # An old private copy from another attempt must not block a normal install.
    $null = New-Item -ItemType Directory -Path $link
    [IO.File]::WriteAllText((Join-Path $link 'install-old.tmp'), '')
    Install 267011,267011,0
    Assert ($global:tasks -eq 1) 'A normal install has no task'
    Assert ($global:messages -match 'started the helper by itself, and it finished') 'A finished first launch was not reported'
    Assert (-not (Get-ChildItem -LiteralPath $base -Filter 'install-*.tmp')) 'The marker was left behind'
    foreach ($name in 'secret.bin','config.json','run-agent.ps1') { Assert (Test-Path -LiteralPath (Join-Path $base $name)) "$name is missing" }
    Assert ($global:principal.RunLevel -eq 'Limited' -and $global:principal.LogonType -eq 'Interactive') 'The task is not limited to the signed-in user'
    Assert ((Get-Acl -LiteralPath $base).AreAccessRulesProtected) 'The agent directory inherits access'
    Reset-Agent
    Install 267011,267009 -HelperStarts
    Assert ($global:messages -match 'it is working now') 'A running first launch was not reported'
    Reset-Agent
    # Task Scheduler cannot open the helper: undo everything.
    foreach ($code in 4294770688, 2147942667, 2147942402, 2147942403) {
        $text = '0x{0:X8}' -f $code
        # Shown as running at first, without the helper ever starting.
        try { Install 267011,267009,267009,$code; throw 'Expected a rollback' } catch { if ($_.Exception.Message -notlike "*$text*install was undone*Start menu*") { throw } }
        Assert ($global:tasks -eq 0 -and -not (Test-Path -LiteralPath $base)) "A helper Windows cannot open ($text) stayed installed"
    }
    # Any other failure keeps the install and says what happened.
    Install 267011,1
    Assert ($global:tasks -eq 1 -and ($global:messages -match 'WARNING: .*0x00000001')) 'A failing helper was not reported'
    Write-Output 'PASS: private AppData copy refused, stale copy ignored, first launch confirmed, unopenable helper rolled back, other failures reported.'
} finally {
    $env:LOCALAPPDATA = $originalLocalAppData
    $null = cmd /c "if exist `"$private\EndpointRadarAgent`" rmdir /s /q `"$private\EndpointRadarAgent`""
    if (([IO.Path]::GetFullPath($testRoot)).StartsWith([IO.Path]::GetTempPath(), [StringComparison]::OrdinalIgnoreCase)) { Remove-Item -LiteralPath $testRoot -Recurse -Force -ErrorAction SilentlyContinue }
}
