# Wraps src/GuidebookStudio.jsx into a standalone index.html (React + Babel from CDN).
# Usage: powershell -ExecutionPolicy Bypass -File scripts\build-preview.ps1
# (ASCII only on purpose: Windows PowerShell 5.1 reads BOM-less scripts as ANSI.)
$root = Split-Path -Parent $PSScriptRoot
$src = [IO.File]::ReadAllText((Join-Path $root "src\GuidebookStudio.jsx"), [Text.Encoding]::UTF8)

$src = $src -replace '(?m)^import React.*?from "react";\s*$', 'const { useState, useEffect, useLayoutEffect, useRef } = React;'
$src = $src -replace 'export default function GuidebookStudio', 'function GuidebookStudio'

$html = @"
<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Boutique Stay OS - Guidebook Studio</title>
<style>html,body{margin:0}</style>
<script src="https://unpkg.com/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script src="https://unpkg.com/@babel/standalone@7.26.4/babel.min.js"></script>
</head>
<body>
<div id="root"></div>
<script type="text/babel" data-presets="react">
$src
ReactDOM.createRoot(document.getElementById("root")).render(<GuidebookStudio />);
</script>
</body>
</html>
"@

[IO.File]::WriteAllText((Join-Path $root "index.html"), $html, (New-Object Text.UTF8Encoding $false))
Write-Output "index.html built"
