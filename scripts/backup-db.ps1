# Automated PostgreSQL Backup Script for Synapse OS
param(
    [string]$OutputDir = ".\backups"
)

if (-not $env:POSTGRES_URL) {
    Write-Error "POSTGRES_URL is not set. Load .env.local or set POSTGRES_URL before running."
    exit 1
}

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupFile = Join-Path $OutputDir "synapse-backup-$timestamp.sql"

pg_dump "$env:POSTGRES_URL" --no-owner --no-acl -f "$backupFile"
if ($LASTEXITCODE -eq 0) {
    Write-Output "Backup created: $backupFile"
} else {
    Write-Error "pg_dump failed with exit code $LASTEXITCODE"
    exit $LASTEXITCODE
}
