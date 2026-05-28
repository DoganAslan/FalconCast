Add-Type -AssemblyName System.Drawing
$pngPath = "C:\Users\dogan\.gemini\antigravity\brain\b7288959-8d93-43dc-b68c-a78aba083dec\falconcast_app_icon_1779732673973.png"
$icoPath = "C:\Users\dogan\.gemini\antigravity\scratch\cpp_weather_app\web_ui\falconcast.ico"

# Create ICO file
try {
    $image = [System.Drawing.Image]::FromFile($pngPath)
    $bitmap = New-Object System.Drawing.Bitmap($image, 256, 256)

    $stream = New-Object System.IO.FileStream($icoPath, [System.IO.FileMode]::Create)
    $writer = New-Object System.IO.BinaryWriter($stream)

    $writer.Write([int16]0)
    $writer.Write([int16]1)
    $writer.Write([int16]1)
    $writer.Write([byte]0)
    $writer.Write([byte]0)
    $writer.Write([byte]0)
    $writer.Write([byte]0)
    $writer.Write([int16]1)
    $writer.Write([int16]32)
    $writer.Write([int]0)
    $writer.Write([int]22)

    $memStream = New-Object System.IO.MemoryStream
    $bitmap.Save($memStream, [System.Drawing.Imaging.ImageFormat]::Png)
    $imgBytes = $memStream.ToArray()

    $stream.Position = 14
    $writer.Write([int]$imgBytes.Length)
    $stream.Position = 22
    $writer.Write($imgBytes)

    $writer.Close()
    $stream.Close()
    $memStream.Close()
    $image.Dispose()
    $bitmap.Dispose()
    
    Write-Host "ICO successfully created."
} catch {
    Write-Error "Failed to create ICO: $_"
}

# Create Desktop Shortcut
try {
    $WshShell = New-Object -comObject WScript.Shell
    $DesktopPath = [Environment]::GetFolderPath("Desktop")
    $Shortcut = $WshShell.CreateShortcut("$DesktopPath\FalconCast.lnk")
    $Shortcut.TargetPath = "msedge.exe"
    $Shortcut.Arguments = '--app="file:///C:/Users/dogan/.gemini/antigravity/scratch/cpp_weather_app/web_ui/index.html"'
    $Shortcut.IconLocation = $icoPath
    $Shortcut.WindowStyle = 1
    $Shortcut.Save()
    
    Write-Host "Desktop shortcut created at $DesktopPath\FalconCast.lnk"
} catch {
    Write-Error "Failed to create shortcut: $_"
}
