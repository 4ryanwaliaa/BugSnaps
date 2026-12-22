<#
  EndpointRadar - Check my PC            https://bugsnaps.in/endpointradar

  What this does
    Reads a few Windows security settings on this PC and saves the answers to
    one file on your Desktop: endpointradar-pc-check.json

  What it does not do
    It changes nothing, installs nothing and sends nothing over the network.
    It does not need administrator rights.

  What goes in the file
    This PC's name, its Windows version, and the settings listed in the checks
    below. No user name, IP address, serial number, files or passwords.

  How to run it
    Open PowerShell from the Start menu, paste this line and press Enter:
      powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\check-my-pc.ps1"
    Windows blocks downloaded scripts by default. The line lets this one file
    run once and leaves your Windows setting as it is.
#>
[CmdletBinding()]
param(
    # Where to save the result. Defaults to your Desktop.
    [string]$OutFile,
    # Skip the final pause and do not open the folder.
    [switch]$Quiet
)
$ErrorActionPreference = 'Stop'

if ($env:OS -ne 'Windows_NT') { Write-Host 'This check only works on Windows.'; exit 1 }

$checks = New-Object System.Collections.ArrayList
$findings = New-Object System.Collections.ArrayList
$warnings = New-Object System.Collections.ArrayList

# One line in the results: pass, fail or unknown. "unknown" is never a pass.
function Add-Check([string]$Id, [string]$Status, [string]$Evidence) {
    [void]$checks.Add([ordered]@{ id = $Id; status = $Status; evidence = $Evidence })
    if ($Status -eq 'unknown') { [void]$warnings.Add("${Id}: $Evidence") }
    if (-not $Quiet) {
        $mark = @{ pass = '[ OK ]'; fail = '[ FIX ]'; unknown = '[  ?  ]' }[$Status]
        $colour = @{ pass = 'Green'; fail = 'Yellow'; unknown = 'Gray' }[$Status]
        Write-Host ("  {0,-8} {1}" -f $mark, $Id) -ForegroundColor $colour
    }
}
function Add-Finding([string]$Severity, [string]$Title, [string]$Description, [string]$Fix) {
    [void]$findings.Add([ordered]@{ title = $Title; severity = $Severity; description = $Description; fix = $Fix })
}
# Reads one registry value, or $null when it is not there.
function Read-RegistryValue([string]$Path, [string]$Name) {
    try { return (Get-ItemProperty -LiteralPath $Path -Name $Name -ErrorAction Stop).$Name } catch { return $null }
}

if (-not $Quiet) {
    Write-Host ''
    Write-Host '  EndpointRadar - checking this PC. Nothing is changed or sent.' -ForegroundColor Cyan
    Write-Host ''
}

# --- Antivirus -------------------------------------------------------------
$avStatus = 'Unknown'; $avName = ''; $tamper = $null; $defender = $null
try { $defender = Get-MpComputerStatus -ErrorAction Stop } catch { }
$products = @()
try { $products = @(Get-CimInstance -Namespace 'root/SecurityCenter2' -ClassName AntivirusProduct -ErrorAction Stop) } catch { }
# Windows Security marks a running product with 1 in this position.
$running = @($products | Where-Object { (([int64]$_.productState -shr 12) -band 0xF) -eq 1 })
if ($defender -and $defender.AntivirusEnabled -and $defender.RealTimeProtectionEnabled) {
    $avStatus = 'Enabled'; $avName = 'Microsoft Defender'
} elseif ($running.Count) {
    $avStatus = 'Enabled'; $avName = [string]$running[0].displayName
} elseif ($defender -or $products.Count) {
    $avStatus = 'Disabled'
}
if ($avStatus -eq 'Enabled') {
    Add-Check 'Antivirus' 'pass' "$avName is on."
} elseif ($avStatus -eq 'Disabled') {
    Add-Check 'Antivirus' 'fail' 'No antivirus reported that it is running.'
    Add-Finding 'CRITICAL' 'Antivirus protection is off' 'Windows did not report any antivirus with real-time protection running, so harmful files may not be stopped.' 'Open Windows Security, choose Virus & threat protection, then Manage settings, and turn on Real-time protection. If you use another antivirus, open it and check that it is on and up to date.'
} else {
    Add-Check 'Antivirus' 'unknown' 'Windows did not share the antivirus status.'
}
if ($avName -eq 'Microsoft Defender') {
    $tamper = [bool]$defender.IsTamperProtected
    if ($tamper) {
        Add-Check 'Defender tamper protection' 'pass' 'Other programs cannot switch Defender off.'
    } else {
        Add-Check 'Defender tamper protection' 'fail' 'Tamper protection is off.'
        Add-Finding 'MEDIUM' 'Defender tamper protection is off' 'Without it, a harmful program can switch your antivirus off.' 'Open Windows Security, choose Virus & threat protection, then Manage settings, and turn on Tamper Protection.'
    }
    $age = [int64]$defender.AntivirusSignatureAge
    if ($age -gt 3650) {
        Add-Check 'Virus definitions' 'unknown' 'Windows did not report when they were last updated.'
    } elseif ($age -gt 7) {
        Add-Check 'Virus definitions' 'fail' "Last updated $age days ago."
        Add-Finding 'MEDIUM' "Virus definitions are $age days old" 'Defender uses these to recognise new threats. They normally update every day.' 'Open Windows Security, choose Virus & threat protection, then Protection updates, and press Check for updates.'
    } else {
        Add-Check 'Virus definitions' 'pass' "Updated $age day(s) ago."
    }
}

# --- Firewall --------------------------------------------------------------
$profiles = [ordered]@{ Domain = 'Unknown'; Private = 'Unknown'; Public = 'Unknown' }
try {
    foreach ($item in Get-NetFirewallProfile -PolicyStore ActiveStore -ErrorAction Stop) {
        if ($profiles.Contains([string]$item.Name)) { $profiles[[string]$item.Name] = $(if ([string]$item.Enabled -eq 'True') { 'ON' } else { 'OFF' }) }
    }
} catch { }
$off = @($profiles.Keys | Where-Object { $profiles[$_] -eq 'OFF' })
if ($off.Count) {
    Add-Check 'Windows Firewall' 'fail' ("Off for: " + ($off -join ', '))
    Add-Finding 'HIGH' ("Windows Firewall is off for " + ($off -join ', ') + ' networks') 'The firewall stops other devices on the network from reaching programs on this PC. Another security product may be doing this job instead.' 'Open Windows Security, choose Firewall & network protection, and turn it on for each network type. If another security product manages your firewall, check that it is on there.'
} elseif (@($profiles.Values | Where-Object { $_ -eq 'ON' }).Count -eq 3) {
    Add-Check 'Windows Firewall' 'pass' 'On for all network types.'
} else {
    Add-Check 'Windows Firewall' 'unknown' 'Windows did not share the firewall status.'
}

# --- Updates ---------------------------------------------------------------
$patchDays = $null
try {
    $latest = Get-HotFix -ErrorAction Stop | Where-Object { $_.InstalledOn } | Sort-Object InstalledOn -Descending | Select-Object -First 1
    if ($latest) { $patchDays = [Math]::Max(0, [int][Math]::Floor(((Get-Date) - $latest.InstalledOn).TotalDays)) }
} catch { }
if ($null -eq $patchDays) {
    Add-Check 'Windows updates' 'unknown' 'Windows did not report when the last update was installed.'
} elseif ($patchDays -gt 45) {
    Add-Check 'Windows updates' 'fail' "The last recorded update was $patchDays days ago."
    Add-Finding 'HIGH' "No Windows update recorded for $patchDays days" 'Microsoft normally releases security updates every month. Some updates are not recorded here, so check to be sure.' 'Open Settings, choose Windows Update, press Check for updates, and restart if it asks.'
} else {
    Add-Check 'Windows updates' 'pass' "The last recorded update was $patchDays day(s) ago."
}

# --- Windows version -------------------------------------------------------
$osName = 'Windows'; $build = 0
try {
    $os = Get-CimInstance Win32_OperatingSystem -ErrorAction Stop
    $osName = ([string]$os.Caption).Trim(); $build = [int]$os.BuildNumber
    if ($os.ProductType -ne 1) {
        Add-Check 'Windows version' 'unknown' "$osName is a server edition. Check its support date with Microsoft."
    } elseif ($build -ge 22000) {
        Add-Check 'Windows version' 'pass' "$osName (build $build)."
    } else {
        Add-Check 'Windows version' 'fail' "$osName (build $build)."
        Add-Finding 'HIGH' 'This version of Windows is past its normal support date' 'Microsoft ended normal support for Windows 10 on 14 October 2025. Some business editions and paid plans still get security updates.' 'Open Settings, choose Windows Update, and see if Windows 11 is offered. If this PC cannot run it, ask whoever manages it about extended updates.'
    }
} catch { Add-Check 'Windows version' 'unknown' 'Windows did not share its version.' }

# --- Drive encryption (readable without administrator rights) --------------
$encryption = 'unknown'
try {
    $value = (New-Object -ComObject Shell.Application).NameSpace($env:SystemDrive + '\').Self.ExtendedProperty('System.Volume.BitLockerProtection')
    if ($value -in 1, 3) { $encryption = 'enabled' } elseif ($value -in 2, 4, 5) { $encryption = 'disabled' }
} catch { }
if ($encryption -eq 'enabled') {
    Add-Check 'Drive encryption' 'pass' "Protection is on for $env:SystemDrive"
} elseif ($encryption -eq 'disabled') {
    Add-Check 'Drive encryption' 'fail' "Protection is off or paused for $env:SystemDrive"
    Add-Finding 'MEDIUM' 'Your drive is not protected by encryption' 'If this PC is lost or stolen, someone could read the files on its drive without your password.' 'Open Settings, choose Privacy & security, then Device encryption, and turn it on. On Windows Pro, search for Manage BitLocker. Save the recovery key somewhere safe first.'
} else {
    Add-Check 'Drive encryption' 'unknown' 'Windows did not report BitLocker status for this drive.'
}

# --- Secure Boot -----------------------------------------------------------
$secureBoot = 'unknown'
$value = Read-RegistryValue 'HKLM:\SYSTEM\CurrentControlSet\Control\SecureBoot\State' 'UEFISecureBootEnabled'
if ($value -eq 1) {
    $secureBoot = 'enabled'; Add-Check 'Secure Boot' 'pass' 'On.'
} elseif ($null -ne $value) {
    $secureBoot = 'disabled'; Add-Check 'Secure Boot' 'fail' 'Off.'
    Add-Finding 'LOW' 'Secure Boot is off' 'Secure Boot helps stop harmful software from loading before Windows starts.' 'This is changed in the PC''s startup (UEFI) settings. Look up the steps for your PC model, save your drive recovery key first, or ask someone who manages PCs.'
} else {
    Add-Check 'Secure Boot' 'unknown' 'Windows did not report it. Older PCs may not support it.'
}

# --- User Account Control --------------------------------------------------
$value = Read-RegistryValue 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System' 'EnableLUA'
if ($value -eq 0) {
    Add-Check 'Permission prompts (UAC)' 'fail' 'User Account Control is off.'
    Add-Finding 'HIGH' 'Permission prompts are off' 'Windows normally asks before a program makes big changes. With this off, a harmful program can make them silently.' 'Search for Change User Account Control settings, move the slider to the second level from the top, press OK and restart.'
} elseif ($null -ne $value) {
    Add-Check 'Permission prompts (UAC)' 'pass' 'On.'
} else {
    Add-Check 'Permission prompts (UAC)' 'unknown' 'Windows did not report the setting.'
}

# --- Remote Desktop --------------------------------------------------------
$value = Read-RegistryValue 'HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server' 'fDenyTSConnections'
if ($value -eq 0) {
    Add-Check 'Remote Desktop' 'fail' 'This PC accepts Remote Desktop connections.'
    Add-Finding 'MEDIUM' 'Remote Desktop is on' 'It lets people sign in to this PC from another device. That is fine if you use it, and a risk if you do not.' 'If you do not use it, open Settings, choose System, then Remote Desktop, and turn it off. If you do, never open it to the internet and use a strong password.'
} elseif ($null -ne $value) {
    Add-Check 'Remote Desktop' 'pass' 'Off.'
} else {
    Add-Check 'Remote Desktop' 'unknown' 'Windows did not report the setting.'
}

# --- Save the result -------------------------------------------------------
$level = 'LOW'
foreach ($name in 'CRITICAL', 'HIGH', 'MEDIUM') { if (@($findings | Where-Object { $_.severity -eq $name }).Count) { $level = $name; break } }
$antivirus = [ordered]@{ status = $avStatus; product = $avName }
if ($null -ne $tamper) { $antivirus.defender_tamper_protection = $tamper }
$result = [ordered]@{
    source             = 'check-my-pc'
    source_version     = 1
    hostname           = [string]$env:COMPUTERNAME
    device_id          = 'This PC'
    os                 = "$osName (build $build)"
    last_scan_at       = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ', [Globalization.CultureInfo]::InvariantCulture)
    connection_status  = 'Checked on this PC'
    risk_level         = $level
    antivirus          = $antivirus
    firewall           = [ordered]@{ profiles = [ordered]@{ Domain = @{ state = $profiles.Domain }; Private = @{ state = $profiles.Private }; Public = @{ state = $profiles.Public } } }
    patches            = [ordered]@{ days_since_last_patch = $patchDays }
    device_protection  = [ordered]@{ secure_boot = @{ state = $secureBoot }; system_drive_encryption = @{ state = $encryption } }
    posture_checks     = @($checks)
    vulnerabilities    = @($findings)
    warnings           = @($warnings)
}
if (-not $OutFile) { $OutFile = Join-Path ([Environment]::GetFolderPath('Desktop')) 'endpointradar-pc-check.json' }
# UTF-8 without a byte-order mark, so every browser reads it the same way.
[IO.File]::WriteAllText($OutFile, ($result | ConvertTo-Json -Depth 6), (New-Object Text.UTF8Encoding($false)))

if (-not $Quiet) {
    Write-Host ''
    Write-Host ("  Done. {0} thing(s) to look at." -f $findings.Count) -ForegroundColor Cyan
    Write-Host "  Saved to: $OutFile"
    Write-Host ''
    Write-Host '  Next: go back to bugsnaps.in/endpointradar/app and drop that file on the page.'
    Write-Host '  It is read in your browser. It is not uploaded.'
    Write-Host ''
    Start-Process explorer.exe -ArgumentList "/select,`"$OutFile`""
    [void](Read-Host '  Press Enter to close this window')
}
