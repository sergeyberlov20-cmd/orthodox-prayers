# Detects photos that are not icons (outdoor shots with a lot of sky) and lists them.
# Run: powershell -NoProfile -File E:\AI\projects\orthodox-prayers\tools\sky-check.ps1
param([string]$Dir = 'E:\AI\projects\orthodox-prayers\assets\icons')

Add-Type -AssemblyName System.Drawing

$rows = @()
foreach ($f in Get-ChildItem $Dir -File) {
  try {
    $bmp = [System.Drawing.Bitmap]::FromFile($f.FullName)
    $step = [math]::Max(1, [int]($bmp.Width / 40))
    $total = 0; $sky = 0; $gold = 0
    for ($y = 0; $y -lt $bmp.Height; $y += $step) {
      for ($x = 0; $x -lt $bmp.Width; $x += $step) {
        $p = $bmp.GetPixel($x, $y)
        $total++
        if ($p.B -gt ($p.R + 25) -and $p.B -gt 110 -and $p.G -gt ($p.R + 10)) { $sky++ }
        if ($p.R -gt 110 -and $p.R -gt ($p.B + 45) -and $p.G -gt 60) { $gold++ }
      }
    }
    $bmp.Dispose()
    if ($total -eq 0) { continue }
    $skyPct = 100 * $sky / $total
    $goldPct = 100 * $gold / $total
    if ($skyPct -ge 18) {
      $rows += [pscustomobject]@{ File = $f.Name; SkyPct = [math]::Round($skyPct, 1); GoldPct = [math]::Round($goldPct, 1) }
    }
  } catch { }
}

$rows | Sort-Object -Property SkyPct -Descending | ForEach-Object { '{0}  sky={1}%  gold={2}%' -f $_.File, $_.SkyPct, $_.GoldPct }
'possibly not icons: ' + $rows.Count
