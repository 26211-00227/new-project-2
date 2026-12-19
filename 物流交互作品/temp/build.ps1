# build.ps1 - concat head + three.js + app modules into one index.html
# Uses $PSScriptRoot so the script stays path-agnostic (works with any folder name).
$t    = $PSScriptRoot
$root = Split-Path -Parent $t

function ReadTxt([string]$p) {
    return [System.Text.Encoding]::UTF8.GetString([System.IO.File]::ReadAllBytes($p))
}

$head  = ReadTxt (Join-Path $t '1_head.html')
$three = ReadTxt (Join-Path $t 'three.min.js')
$js = (ReadTxt (Join-Path $t '2a_scene.js'))     + "`n" +
      (ReadTxt (Join-Path $t '2b_scene.js'))     + "`n" +
      (ReadTxt (Join-Path $t '2c_facilities.js'))+ "`n" +
      (ReadTxt (Join-Path $t '2d_agv.js'))       + "`n" +
      (ReadTxt (Join-Path $t '2e_port.js'))      + "`n" +
      (ReadTxt (Join-Path $t '2f0_city.js'))     + "`n" +
      (ReadTxt (Join-Path $t '2f_cold_lastmile.js')) + "`n" +
      (ReadTxt (Join-Path $t '2g_dispatch.js'))  + "`n" +
      (ReadTxt (Join-Path $t '2h_shipments.js')) + "`n" +
      (ReadTxt (Join-Path $t '2i_facilities2.js')) + "`n" +
      (ReadTxt (Join-Path $t '2j_sim.js'))       + "`n" +
      (ReadTxt (Join-Path $t '3a_controls.js'))  + "`n" +
      (ReadTxt (Join-Path $t '3b_ui.js'))     + "`n" +
      (ReadTxt (Join-Path $t '3c_tools.js'))

$html = $head + "`n<script>`n" + $three + "`n</script>`n<script>`n" + $js + "`n</script>`n</body>`n</html>`n"

$out = Join-Path $root 'index.html'
$enc = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($out, $html, $enc)

$len = (Get-Item $out).Length
Write-Output ("BUILD OK -> " + $out + "  " + $len + " bytes")
