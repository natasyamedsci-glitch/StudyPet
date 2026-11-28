Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = 'C:\Users\manur\.gemini\antigravity\brain\794faf9b-c213-4d13-a048-67870aff7267\.user_uploaded\media_1795406672689_2d0daf38.zip'
$dest = 'C:\Users\manur\.gemini\antigravity\scratch\studypet\extracted_bundle'
if (-not (Test-Path $dest)) {
    New-Item -ItemType Directory -Path $dest -Force | Out-Null
}
[System.IO.Compression.ZipFile]::ExtractToDirectory($zip, $dest)
Write-Output "Extracted successfully"
Get-ChildItem -Path $dest -Recurse | Select-Object FullName
