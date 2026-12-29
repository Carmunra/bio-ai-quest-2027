$appDir = Split-Path $PSScriptRoot -Parent
$electronExe = Join-Path $appDir "node_modules\electron\dist\electron.exe"
$iconPath = Join-Path $appDir "assets\icon.ico"

$wsh = New-Object -ComObject WScript.Shell

$desktop = [Environment]::GetFolderPath("Desktop")
if ([string]::IsNullOrWhiteSpace($desktop)) { $desktop = Join-Path $env:USERPROFILE "Desktop" }
$programs = [Environment]::GetFolderPath("Programs")
if ([string]::IsNullOrWhiteSpace($programs)) { $programs = Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs" }

$targets = @()
if (Test-Path $desktop) { $targets += (Join-Path $desktop "Roadmap 2027.lnk") }
if (Test-Path $programs) { $targets += (Join-Path $programs "Roadmap 2027.lnk") }

foreach ($lnkPath in $targets) {
    $sc = $wsh.CreateShortcut($lnkPath)
    $sc.TargetPath = $electronExe
    $sc.Arguments = "`"$appDir`""
    $sc.WorkingDirectory = $appDir
    $sc.IconLocation = "$iconPath,0"
    $sc.Description = "Jonathan Dantas | Roadmap IA & Biotecnologia 2027"
    $sc.Save()
    Write-Output "Created shortcut: $lnkPath"
}
