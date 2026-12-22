[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][ValidatePattern('^[A-Za-z0-9_-]{1,128}$')][string]$WorkspaceId,
    [Parameter(Mandatory=$true)][ValidatePattern('^[A-Za-z0-9_-]{1,128}$')][string]$DeviceId,
    [Parameter(Mandatory=$true)][string]$ScannerPath
)
$ErrorActionPreference = 'Stop'
if ($PSVersionTable.PSEdition -ne 'Desktop' -or $PSVersionTable.PSVersion -lt [version]'5.1') { throw 'Open Windows PowerShell 5.1 to install the reporting helper.' }
if (([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw 'Run this installer in a normal, non-elevated PowerShell window.' }
if (-not (Test-Path -LiteralPath $ScannerPath -PathType Leaf) -or [IO.Path]::GetExtension($ScannerPath) -ne '.exe') { throw 'ScannerPath must identify the installed endpointradar.exe.' }
$scanner = (Resolve-Path -LiteralPath $ScannerPath).Path
$base = Join-Path $env:LOCALAPPDATA 'EndpointRadarAgent'
if (Test-Path -LiteralPath $base) { throw 'An agent directory already exists. Uninstall it before enrolling again.' }
if (Get-ScheduledTask -TaskName 'EndpointRadar Agent' -ErrorAction SilentlyContinue) { throw 'An EndpointRadar Agent task already exists.' }
$runner = Join-Path $PSScriptRoot 'run-agent.ps1'
if (-not (Test-Path -LiteralPath $runner -PathType Leaf)) { throw 'Keep run-agent.ps1 beside this installer.' }
$secret = Read-Host 'Paste the device enrollment secret (it will not be displayed)' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
$bytes = $null
$created = $false
$registered = $false
try {
    $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    if ($plain.Length -lt 32 -or $plain.Length -gt 512 -or $plain -notmatch '^[A-Za-z0-9_-]+$') { throw 'Invalid device secret.' }
    # The job runs only as this user, at limited privilege. Never elevate a
    # user-writable scanner or its Python dependencies to SYSTEM.
    $acl = New-Object Security.AccessControl.DirectorySecurity
    $acl.SetAccessRuleProtection($true, $false)
    foreach ($sid in @([Security.Principal.WindowsIdentity]::GetCurrent().User.Value, 'S-1-5-18', 'S-1-5-32-544')) {
        $rule = New-Object Security.AccessControl.FileSystemAccessRule((New-Object Security.Principal.SecurityIdentifier($sid)), 'FullControl', 'ContainerInherit,ObjectInherit', 'None', 'Allow')
        $acl.AddAccessRule($rule)
    }
    (New-Object IO.DirectoryInfo($base)).Create($acl)
    $created = $true
    # Some packaged (MSIX) apps give the programs they start a private copy of
    # AppData. Files saved there look normal in this window, but Task Scheduler
    # cannot find them and every launch fails. Look for this run's own marker
    # in those private copies before storing anything.
    $marker = 'install-' + [guid]::NewGuid().ToString('N') + '.tmp'
    [IO.File]::WriteAllText((Join-Path $base $marker), '')
    if (Get-ChildItem -Path (Join-Path $env:LOCALAPPDATA "Packages\*\LocalCache\Local\EndpointRadarAgent\$marker") -Force -ErrorAction SilentlyContinue) {
        throw 'This window was opened by an app that keeps its own private copy of your files, so Windows could not start the helper on a schedule. Open Windows PowerShell from the Start menu and run the installer there.'
    }
    Remove-Item -LiteralPath (Join-Path $base $marker) -Force
    Add-Type -AssemblyName System.Security
    $bytes = [Text.Encoding]::UTF8.GetBytes($plain)
    $encrypted = [Security.Cryptography.ProtectedData]::Protect($bytes, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)
    [IO.File]::WriteAllBytes((Join-Path $base 'secret.bin'), $encrypted)
    $headers = @{ Authorization = "Bearer $plain" }
    $url = "https://bugsnaps.in/endpointradar/api/device/$WorkspaceId/$DeviceId"
    try {
        $response = Invoke-WebRequest -Uri $url -Headers $headers -Method Get -UseBasicParsing -MaximumRedirection 0 -TimeoutSec 30
        if ($response.StatusCode -ne 200) { throw 'Device enrollment could not be verified.' }
    } catch {
        throw 'Device enrollment could not be verified. Check the device ID, secret and service availability.'
    } finally { $headers = $null }
    @{ workspaceId=$WorkspaceId; deviceId=$DeviceId; scannerPath=$scanner } | ConvertTo-Json -Compress | Set-Content -LiteralPath (Join-Path $base 'config.json') -Encoding UTF8
    Copy-Item -LiteralPath $runner -Destination (Join-Path $base 'run-agent.ps1')
    $script = Join-Path $base 'run-agent.ps1'
    $action = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -Argument "-NoLogo -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`"" -WorkingDirectory $base
    $trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 15) -RepetitionDuration (New-TimeSpan -Days 3650)
    $settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 14) -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
    $principal = New-ScheduledTaskPrincipal -UserId ([Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
    $installedAt = (Get-Date).AddSeconds(-1)
    Register-ScheduledTask -TaskName 'EndpointRadar Agent' -Action $action -Trigger $trigger -Settings $settings -Principal $principal | Out-Null
    $registered = $true
    Write-Host 'Agent installed for this user. It checks its schedule while this user is signed in.'
    Write-Host 'Waiting up to three minutes for Windows to start it by itself. Keep this window open.'
    # Task Scheduler reports 267009 while the helper runs and 267011 before the
    # first launch. When it cannot find the installed files the launch fails at
    # once: 0x8007010B, 0x80070002 or 0x80070003 for the folder or program, and
    # 0xFFFD0000 when PowerShell starts but cannot open the helper. On a busy PC
    # that failure can show as running for a while, so running only counts once
    # the helper has created its own lock file.
    $launch = $null
    $deadline = (Get-Date).AddMinutes(3)
    while ($null -eq $launch -and (Get-Date) -lt $deadline) {
        Start-Sleep -Seconds 2
        $info = Get-ScheduledTaskInfo -TaskName 'EndpointRadar Agent' -ErrorAction SilentlyContinue
        if (-not $info -or -not $info.LastRunTime -or $info.LastRunTime -lt $installedAt -or $info.LastTaskResult -eq 267011) { continue }
        if ($info.LastTaskResult -eq 267009 -and -not (Test-Path -LiteralPath (Join-Path $base 'agent.lock'))) { continue }
        $launch = [long]$info.LastTaskResult
    }
    if ($launch -in @(2147942667, 2147942402, 2147942403, 4294770688)) { throw ('Windows could not open the installed helper (0x{0:X8}), so the install was undone. ' -f $launch) + 'Open Windows PowerShell from the Start menu and run the installer there.' }
    if ($null -eq $launch) { Write-Warning 'Windows has not started the helper yet. Scheduled scans are not working until the workspace receives a report from this PC.' }
    elseif ($launch -eq 267009) { Write-Host 'Windows started the helper by itself, and it is working now. Refresh the workspace in a few minutes to see the first scan.' }
    elseif ($launch -eq 0) { Write-Host 'Windows started the helper by itself, and it finished. Refresh the workspace to see the first scan.' }
    else { Write-Warning ('Windows started the helper by itself, but it stopped with code 0x{0:X8}. Run the helper directly to see the error.' -f $launch) }
} catch {
    if ($registered) { Unregister-ScheduledTask -TaskName 'EndpointRadar Agent' -Confirm:$false -ErrorAction SilentlyContinue }
    # The protected directory is newly created by this run only.
    if ($created -and (Test-Path -LiteralPath $base)) { Remove-Item -LiteralPath $base -Recurse -Force -ErrorAction SilentlyContinue }
    throw
} finally {
    if ($bytes) { [Array]::Clear($bytes, 0, $bytes.Length) }
    if ($ptr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
    $plain = $null
}
