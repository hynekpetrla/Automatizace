# Setup MCP server for Claude Desktop

$configPath = "$env:APPDATA\Claude\claude_desktop_config.json"
$configDir = "$env:APPDATA\Claude"

# Create directory if it doesn't exist
if (-not (Test-Path $configDir)) {
    New-Item -ItemType Directory -Path $configDir -Force | Out-Null
    Write-Host "Created directory: $configDir"
}

# Create config with MCP server
$config = @{
    mcpServers = @{
        "chrome-devtools" = @{
            command = "npx"
            args = @("chrome-devtools-mcp@latest")
        }
    }
} | ConvertTo-Json -Depth 10

$config | Out-File -FilePath $configPath -Encoding UTF8

Write-Host "MCP server config created at: $configPath"
Write-Host ""
Write-Host "Config content:"
Get-Content $configPath
Write-Host ""
Write-Host "Please restart Claude Desktop to apply changes"
