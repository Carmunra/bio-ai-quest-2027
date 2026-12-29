Add-Type -AssemblyName System.Drawing

$assetsDir = Join-Path (Split-Path $PSScriptRoot -Parent) "assets"
if (-not (Test-Path $assetsDir)) {
    New-Item -ItemType Directory -Path $assetsDir -Force | Out-Null
}

function New-RoadmapBitmap([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.Clear([System.Drawing.Color]::Transparent)

    $pad = [int]([Math]::Max(2, [Math]::Round($size * 0.04)))
    $w = [int]($size - ($pad * 2))
    $rect = New-Object System.Drawing.Rectangle($pad, $pad, $w, $w)
    $radius = [int]([Math]::Round($size * 0.22))

    # Rounded rectangle path
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $radius * 2
    $path.AddArc($rect.X, $rect.Y, $d, $d, 180, 90)
    $path.AddArc($rect.Right - $d, $rect.Y, $d, $d, 270, 90)
    $path.AddArc($rect.Right - $d, $rect.Bottom - $d, $d, $d, 0, 90)
    $path.AddArc($rect.X, $rect.Bottom - $d, $d, $d, 90, 90)
    $path.CloseFigure()

    # Navy-to-teal gradient background
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $rect,
        [System.Drawing.Color]::FromArgb(255, 11, 32, 54),
        [System.Drawing.Color]::FromArgb(255, 18, 66, 86),
        [float]45
    )
    $g.FillPath($bgBrush, $path)

    # Subtle teal border
    $borderWidth = [float]([Math]::Max(1.5, $size * 0.032))
    $borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(220, 69, 166, 173), $borderWidth)
    $g.DrawPath($borderPen, $path)

    # Subtle DNA accent dots in top-right corner
    $dot1 = [int]([Math]::Round($size * 0.065))
    $dot2 = [int]([Math]::Round($size * 0.045))
    $tealBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(215, 105, 236, 204))
    $blueBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(190, 156, 186, 250))
    $g.FillEllipse($tealBrush, [int]($size * 0.74), [int]($size * 0.16), $dot1, $dot1)
    $g.FillEllipse($blueBrush, [int]($size * 0.80), [int]($size * 0.26), $dot2, $dot2)

    # Bold "JD" monogram
    $fontSize = [float]($size * 0.40)
    $font = New-Object System.Drawing.Font("Segoe UI", $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
    $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 120, 224, 204))
    $textRect = New-Object System.Drawing.RectangleF(0, [float]($size * 0.02), [float]$size, [float]$size)
    $g.DrawString("JD", $font, $textBrush, $textRect, $sf)

    $font.Dispose()
    $sf.Dispose()
    $textBrush.Dispose()
    $tealBrush.Dispose()
    $blueBrush.Dispose()
    $borderPen.Dispose()
    $bgBrush.Dispose()
    $path.Dispose()
    $g.Dispose()
    return $bmp
}

# Save 256x256 PNG
$bmp256 = New-RoadmapBitmap 256
$pngPath = Join-Path $assetsDir "icon.png"
$bmp256.Save($pngPath, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp256.Dispose()

# Build multi-resolution ICO (256, 64, 48, 32, 16) using PNG-compressed frames
$sizes = @(256, 64, 48, 32, 16)
$pngBytesList = @()
foreach ($sz in $sizes) {
    $b = New-RoadmapBitmap $sz
    $ms = New-Object System.IO.MemoryStream
    $b.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $pngBytesList += ,($ms.ToArray())
    $ms.Dispose()
    $b.Dispose()
}

$icoPath = Join-Path $assetsDir "icon.ico"
$fs = [System.IO.File]::Open($icoPath, [System.IO.FileMode]::Create)
$bw = New-Object System.IO.BinaryWriter($fs)

# ICONDIR header
$bw.Write([UInt16]0)             # Reserved
$bw.Write([UInt16]1)             # Type = 1 (ICO)
$bw.Write([UInt16]$sizes.Count)  # Image count

$offset = 6 + (16 * $sizes.Count)
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $sz = $sizes[$i]
    $bytes = $pngBytesList[$i]
    $dim = if ($sz -ge 256) { [byte]0 } else { [byte]$sz }
    $bw.Write($dim)               # Width
    $bw.Write($dim)               # Height
    $bw.Write([byte]0)            # Color count
    $bw.Write([byte]0)            # Reserved
    $bw.Write([UInt16]1)          # Planes
    $bw.Write([UInt16]32)         # BitCount
    $bw.Write([UInt32]$bytes.Length)
    $bw.Write([UInt32]$offset)
    $offset += $bytes.Length
}

foreach ($bytes in $pngBytesList) {
    $bw.Write($bytes)
}

$bw.Flush()
$bw.Dispose()
$fs.Dispose()

Write-Output "Generated icon.png and icon.ico at $assetsDir"
