param([string]$Root = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$sheet = [System.Drawing.Bitmap]::new(1320,1140,[System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$g = [System.Drawing.Graphics]::FromImage($sheet)
$g.Clear([System.Drawing.ColorTranslator]::FromHtml('#F4F6FB'))
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$font = [System.Drawing.Font]::new('Segoe UI',23,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
$brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#14213D'))
$g.DrawString('SUDOKU / GOOGLE PLAY ASSETS', $font, $brush, 30, 20)
for ($i=0;$i -lt 2;$i++) {
  $locale = @('uk-UA','en-US')[$i]
  $image = [System.Drawing.Image]::FromFile((Join-Path $Root "$locale/images/featureGraphic.png"))
  $g.DrawImage($image,(30+$i*650),65,610,298); $image.Dispose()
  $top = 390+$i*360
  $g.DrawString($locale, $font, $brush, 30, $top)
  $j=0
  foreach($file in Get-ChildItem (Join-Path $Root "$locale/images/phoneScreenshots") -Filter '*.png' | Sort-Object Name) {
    $image = [System.Drawing.Image]::FromFile($file.FullName)
    $g.DrawImage($image,(30+$j*215),($top+42),170,302); $image.Dispose(); $j++
  }
}
$font.Dispose(); $brush.Dispose(); $g.Dispose()
$sheet.Save((Join-Path $Root 'preview.jpg'),[System.Drawing.Imaging.ImageFormat]::Jpeg); $sheet.Dispose()
