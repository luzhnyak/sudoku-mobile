param([string]$Root = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$texts = @(); $images = @()
foreach ($locale in @('uk-UA','en-US')) {
  foreach ($entry in @(@('title.txt',30),@('short_description.txt',80),@('full_description.txt',4000),@('release_notes.txt',500))) {
    $path = Join-Path $Root "$locale/$($entry[0])"
    $value = [System.IO.File]::ReadAllText($path).Trim()
    if (!$value.Length -or $value.Length -gt $entry[1]) { throw "Text length invalid: $path" }
    $texts += [pscustomobject]@{file="$locale/$($entry[0])";characters=$value.Length;limit=$entry[1]}
  }
  $screens = @(Get-ChildItem (Join-Path $Root "$locale/images/phoneScreenshots") -Filter '*.png')
  if ($screens.Count -ne 6) { throw "Expected six screenshots for $locale" }
  foreach ($file in Get-ChildItem (Join-Path $Root "$locale/images") -Recurse -Filter '*.png') {
    $img = [System.Drawing.Image]::FromFile($file.FullName)
    $expected = if ($file.Name -eq 'icon.png') { @(512,512) } elseif ($file.Name -eq 'featureGraphic.png') { @(1024,500) } else { @(1080,1920) }
    if ($img.Width -ne $expected[0] -or $img.Height -ne $expected[1]) { throw "Invalid dimensions: $($file.FullName)" }
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    if ($bytes[25] -ne 2) { throw "Asset must be opaque RGB PNG: $($file.FullName)" }
    if ($file.Name -eq 'icon.png' -and $file.Length -gt 1048576) { throw 'Icon exceeds 1 MB' }
    $images += [pscustomobject]@{file=$file.FullName.Substring($Root.Length+1).Replace('\','/');width=$img.Width;height=$img.Height;bytes=$file.Length;pngColorType=$bytes[25];sha256=(Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()}
    $img.Dispose()
  }
}
$report = [ordered]@{generatedAt=[DateTime]::UtcNow.ToString('o');package='com.luzhnyak.sudoku';texts=$texts;images=$images}
[System.IO.File]::WriteAllText((Join-Path $Root 'verification.json'),($report | ConvertTo-Json -Depth 6),[System.Text.UTF8Encoding]::new($false))
Write-Output "Verified $($texts.Count) texts and $($images.Count) images."
