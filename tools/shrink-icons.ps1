# Shrink icon images: convert to real JPEG, width <= 420px, quality 78.
# Run: powershell -NoProfile -File E:\AI\projects\orthodox-prayers\tools\shrink-icons.ps1
param(
  [string]$Dir = 'E:\AI\projects\orthodox-prayers\assets\icons',
  [int]$MaxWidth = 320,
  [int]$Quality = 74
)

Add-Type -AssemblyName System.Drawing

$S = $MaxWidth
$Q = $Quality
$before = 0; $after = 0; $count = 0; $failed = 0

foreach ($f in Get-ChildItem $Dir -File) {
  $before += $f.Length
  $tmp = Join-Path $Dir ('__tmp_' + $f.Name)
  try {
    $bmp = [System.Drawing.Image]::FromFile($f.FullName)

    $w = $bmp.Width; $h = $bmp.Height
    if ($w -gt $S) { $h = [int][math]::Round($h * ($S / $w)); $w = $S }

    $canvas = New-Object System.Drawing.Bitmap($w, $h)
    $g = [System.Drawing.Graphics]::FromImage($canvas)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($bmp, 0, 0, $w, $h)
    $g.Dispose()

    $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
    $enc = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $enc.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$Q)

    $canvas.Save($tmp, $codec, $enc)
    $canvas.Dispose(); $bmp.Dispose()

    Move-Item -LiteralPath $tmp -Destination $f.FullName -Force
    $after += (Get-Item $f.FullName).Length
    $count++
  } catch {
    $failed++
    if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
  }
}

'shrunk: {0} | failed: {1}' -f $count, $failed
'before MB: {0:N2} | after MB: {1:N2} | saved: {2:N0}%' -f ($before/1MB), ($after/1MB), (100 * (1 - $after / [math]::Max(1,$before)))
