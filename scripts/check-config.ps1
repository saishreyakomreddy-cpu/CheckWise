# Validate local configuration without displaying credentials.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $root 'backend'
$frontend = Join-Path $root 'frontend'

function Read-DotEnv([string]$path) {
    $values = @{}
    foreach ($line in Get-Content -LiteralPath $path) {
        if ($line -match '^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$') {
            $name = $Matches[1]
            $value = $Matches[2].Trim()
            if (($value.StartsWith('"') -and $value.EndsWith('"')) -or
                ($value.StartsWith("'") -and $value.EndsWith("'"))) {
                if ($value.Length -ge 2) { $value = $value.Substring(1, $value.Length - 2) }
            } else {
                $value = ($value -replace '\s+#.*$', '').Trim()
            }
            $values[$name] = $value
        }
    }
    return $values
}

function Get-Setting($values, [string]$name) {
    $override = [Environment]::GetEnvironmentVariable($name)
    if (-not [string]::IsNullOrWhiteSpace($override)) { return $override }
    return [string]$values[$name]
}

function Test-BackendFile([string]$path) {
    if ([string]::IsNullOrWhiteSpace($path)) { return $false }
    if (-not [IO.Path]::IsPathRooted($path)) { $path = Join-Path $backend $path }
    return Test-Path -LiteralPath $path -PathType Leaf
}

try {
    $b = Read-DotEnv (Join-Path $backend '.env')
    $f = Read-DotEnv (Join-Path $frontend '.env')
    $problems = @()
    $firebasePath = Get-Setting $b 'FIREBASE_PRIVATE_KEY_PATH'
    if (-not (Test-BackendFile $firebasePath)) {
        $problems += 'Firebase Admin JSON is missing: set FIREBASE_PRIVATE_KEY_PATH in backend/.env.'
    }
    foreach ($key in @('REACT_APP_FIREBASE_API_KEY', 'REACT_APP_FIREBASE_PROJECT_ID', 'REACT_APP_FIREBASE_AUTH_DOMAIN', 'REACT_APP_FIREBASE_APP_ID')) {
        if ([string]::IsNullOrWhiteSpace((Get-Setting $f $key))) {
            $problems += "Set $key in frontend/.env."
        }
    }
    if ([string]::IsNullOrWhiteSpace((Get-Setting $b 'GEMINI_API_KEY'))) {
        Write-Host '[WARNING] GEMINI_API_KEY is empty; AI descriptions will not work.' -ForegroundColor Yellow
    }
    if (-not (Test-BackendFile (Get-Setting $b 'STOCKFISH_PATH'))) {
        Write-Host '[WARNING] STOCKFISH_PATH is missing or invalid; engine analysis will not work.' -ForegroundColor Yellow
    }
    if ($problems.Count -gt 0) {
        foreach ($problem in $problems) { Write-Host "[ERROR] $problem" -ForegroundColor Red }
        Write-Host 'See README.md for setup instructions.'
        exit 1
    }
    Write-Host '[OK] Required configuration is present. Credentials have not been verified.'
    exit 0
} catch {
    Write-Host '[ERROR] Could not read local .env files. Check that both files exist and are readable.' -ForegroundColor Red
    exit 1
}
