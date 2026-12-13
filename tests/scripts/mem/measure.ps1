# Runs a command and reports how much commit (virtual memory) it took at its peak.
# Usage, from the repository root: powershell -NoProfile -File tests/scripts/mem/measure.ps1 "<command>"
param([string]$Command)

function Get-FreeVirtualMB { [int]((Get-CimInstance Win32_OperatingSystem).FreeVirtualMemory / 1KB) }

$before = Get-FreeVirtualMB
$flag = Join-Path $PSScriptRoot "running.flag"
New-Item -ItemType File -Force $flag | Out-Null
$job = Start-Job -ArgumentList $flag -ScriptBlock {
  param($flag)
  $min = [int]::MaxValue
  while (Test-Path $flag) {
    $free = [int]((Get-CimInstance Win32_OperatingSystem).FreeVirtualMemory / 1KB)
    if ($free -lt $min) { $min = $free }
    Start-Sleep -Milliseconds 300
  }
  $min
}
Start-Sleep -Seconds 2
$baseline = Get-FreeVirtualMB
$started = Get-Date
cmd /c "$Command > tests\scripts\mem\last-run.txt 2>&1"
$exit = $LASTEXITCODE
$seconds = [int]((Get-Date) - $started).TotalSeconds
Remove-Item $flag
$min = Receive-Job $job -Wait -AutoRemoveJob
"command: $Command"
"exit: $exit   duration: ${seconds}s"
"free virtual before: $baseline MB   minimum during run: $min MB   peak used by the run: $($baseline - $min) MB"
