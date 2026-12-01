param([string]$OutputRoot = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
function Brush([string]$color) { [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($color)) }
function Text($g, [string]$value, [float]$size, [float]$x, [float]$y, [string]$color, [bool]$bold = $false) {
  $style = if ($bold) { [System.Drawing.FontStyle]::Bold } else { [System.Drawing.FontStyle]::Regular }
  $font = [System.Drawing.Font]::new('Segoe UI', $size, $style, [System.Drawing.GraphicsUnit]::Pixel)
  $brush = Brush $color
  $g.DrawString($value, $font, $brush, $x, $y)
  $font.Dispose(); $brush.Dispose()
}
$icon = [System.Drawing.Image]::FromFile((Join-Path $PSScriptRoot 'icon-master.png'))
foreach ($locale in @('uk-UA', 'en-US')) {
  $folder = Join-Path $OutputRoot "$locale/images"
  New-Item -ItemType Directory -Force $folder | Out-Null
  $small = [System.Drawing.Bitmap]::new(512,512,[System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($small)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($icon,0,0,512,512); $g.Dispose()
  $small.Save((Join-Path $folder 'icon.png'),[System.Drawing.Imaging.ImageFormat]::Png); $small.Dispose()
  $banner = [System.Drawing.Bitmap]::new(1024,500,[System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($banner)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#13378F'))
  Text $g 'Sudoku' 76 64 82 '#FFFFFF' $true
  if ($locale -eq 'uk-UA') {
    Text $g 'Твій щоденний' 33 68 190 '#D5E1FF'
    Text $g 'простір для логіки.' 33 68 234 '#D5E1FF'
    Text $g '4 рівні  ·  Щоденні завдання  ·  Офлайн' 21 68 354 '#FFFFFF'
  } else {
    Text $g 'A little logic.' 33 68 190 '#D5E1FF'
    Text $g 'A daily moment for you.' 33 68 234 '#D5E1FF'
    Text $g '4 levels  ·  Daily puzzles  ·  Offline' 21 68 354 '#FFFFFF'
  }
  $x = 628; $y = 88; $cell = 36; $side = $cell * 9
  $white = Brush '#F4F6FB'; $g.FillRectangle($white,$x,$y,$side,$side); $white.Dispose()
  $puzzle = '530070000600195000098000060800060003400803001700020006060000280000419005000080079'
  for ($r = 0; $r -lt 9; $r++) {
    for ($c = 0; $c -lt 9; $c++) {
      if ($r -eq 4 -or $c -eq 4) { $b = Brush '#E3EBFF'; $g.FillRectangle($b,($x+$c*$cell),($y+$r*$cell),$cell,$cell); $b.Dispose() }
      if ($r -eq 4 -and $c -eq 4) { $b = Brush '#B2C8FF'; $g.FillRectangle($b,($x+$c*$cell),($y+$r*$cell),$cell,$cell); $b.Dispose() }
      $digit = $puzzle[$r*9+$c]
      if ($digit -ne '0') { Text $g ([string]$digit) 23 ($x+$c*$cell+10) ($y+$r*$cell+3) '#14213D' $true }
    }
  }
  for ($i = 0; $i -le 9; $i++) {
    $major = $i % 3 -eq 0
    $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($(if ($major) {'#405676'} else {'#A5B4CC'})), $(if ($major) {2} else {0.7}))
    $g.DrawLine($pen,($x+$i*$cell),$y,($x+$i*$cell),($y+$side))
    $g.DrawLine($pen,$x,($y+$i*$cell),($x+$side),($y+$i*$cell)); $pen.Dispose()
  }
  $g.Dispose(); $banner.Save((Join-Path $folder 'featureGraphic.png'),[System.Drawing.Imaging.ImageFormat]::Png); $banner.Dispose()
}
$icon.Dispose()
Write-Output 'Created opaque 512x512 icons and 1024x500 feature graphics for both locales.'
