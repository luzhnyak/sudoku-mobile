param(
  [Parameter(Mandatory=$true)][ValidateSet('uk-UA','en-US')][string]$Locale,
  [Parameter(Mandatory=$true)][ValidateSet('01-game','02-home','03-difficulty','04-hint','05-daily','06-dark')][string]$Screen,
  [string]$Adb = "$env:ANDROID_HOME/platform-tools/adb.exe"
)
# Navigate the real app to the desired screen before calling this helper.
# Capture is lossless; this script does not redraw, translate or retouch the UI.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$target = Join-Path $root "$Locale/images/phoneScreenshots/$Screen.png"
& $Adb shell screencap -p /sdcard/sudoku-play-capture.png
if ($LASTEXITCODE -ne 0) { throw 'Android screencap failed' }
& $Adb pull /sdcard/sudoku-play-capture.png $target
if ($LASTEXITCODE -ne 0) { throw 'Android pull failed' }
& $Adb shell rm /sdcard/sudoku-play-capture.png
# Export an opaque 24-bit PNG at its original resolution for Play Console.
Add-Type -AssemblyName System.Drawing
$image = [System.Drawing.Image]::FromFile($target)
$rgb = [System.Drawing.Bitmap]::new($image.Width,$image.Height,[System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$graphics = [System.Drawing.Graphics]::FromImage($rgb)
$graphics.DrawImageUnscaled($image,0,0)
$graphics.Dispose(); $image.Dispose()
$rgb.Save($target,[System.Drawing.Imaging.ImageFormat]::Png); $rgb.Dispose()
