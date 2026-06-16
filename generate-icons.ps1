# Generate PNG icons for Chibi Buddy extension
# Uses .NET System.Drawing to create simple chibi face icons

Add-Type -AssemblyName System.Drawing

$sizes = @(16, 48, 128)
$outputDir = Join-Path $PSScriptRoot "icons"

function New-ChibiIcon($size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'HighQuality'
    
    $half = $size / 2
    $faceR = $size * 0.3
    $eyeR = [Math]::Max(2, $size * 0.08)
    
    # Background circle
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF(0, 0)),
        (New-Object System.Drawing.PointF($size, $size)),
        [System.Drawing.Color]::FromArgb(255, 255, 182, 193),
        [System.Drawing.Color]::FromArgb(255, 255, 105, 180)
    )
    $g.FillEllipse($bgBrush, 1, 1, $size-2, $size-2)
    
    # Face circle
    $faceBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 228, 225))
    $g.FillEllipse($faceBrush, $half - $faceR, $half + 2 - $faceR * 0.7, $faceR * 2, $faceR * 2)
    
    # Eyes
    $eyeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 44, 44, 44))
    $g.FillEllipse($eyeBrush, $half - $faceR * 0.45 - $eyeR, $half - $eyeR * 1.3, $eyeR * 2, $eyeR * 2.6)
    $g.FillEllipse($eyeBrush, $half + $faceR * 0.45 - $eyeR, $half - $eyeR * 1.3, $eyeR * 2, $eyeR * 2.6)
    
    # Eye shine
    $shineBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $shineR = $eyeR * 0.3
    $g.FillEllipse($shineBrush, $half - $faceR * 0.45 - $shineR * 0.5, $half - $eyeR * 2 - $shineR, $shineR * 2, $shineR * 2)
    $g.FillEllipse($shineBrush, $half + $faceR * 0.45 - $shineR * 0.5, $half - $eyeR * 2 - $shineR, $shineR * 2, $shineR * 2)
    
    # Blush
    $blushBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(153, 255, 182, 193))
    $blushR = $eyeR * 0.6
    $g.FillEllipse($blushBrush, $half - $faceR * 0.8 - $blushR, $half + $faceR * 0.1 - $blushR * 0.5, $blushR * 2, $blushR)
    $g.FillEllipse($blushBrush, $half + $faceR * 0.8 - $blushR, $half + $faceR * 0.1 - $blushR * 0.5, $blushR * 2, $blushR)
    
    # Mouth (smile)
    $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 255, 123, 156), [Math]::Max(1, $size * 0.02))
    $pen.StartCap = 'Round'
    $pen.EndCap = 'Round'
    $g.DrawArc($pen, $half - $eyeR * 1.2, $half + $faceR * 0.35, $eyeR * 2.4, $eyeR * 0.8, 0, 180)
    
    $pen.Dispose()
    $blushBrush.Dispose()
    $shineBrush.Dispose()
    $eyeBrush.Dispose()
    $faceBrush.Dispose()
    $bgBrush.Dispose()
    $g.Dispose()
    
    return $bmp
}

if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
}

foreach ($size in $sizes) {
    $icon = New-ChibiIcon $size
    $path = Join-Path $outputDir "icon${size}.png"
    $icon.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    $icon.Dispose()
    Write-Output "Created $path"
}

Write-Output "Done! All icons generated."
