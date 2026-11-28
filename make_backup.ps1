$src = "C:\Users\manur\.gemini\antigravity\scratch\studypet"
$backupDir = "C:\Users\manur\.gemini\antigravity\scratch\studypet_backup_" + (Get-Date -Format "yyyyMMdd_HHmmss")
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
Copy-Item -Path "$src\*" -Destination $backupDir -Recurse -Force -Exclude "extracted_bundle"
Write-Output "Backup created at: $backupDir"
