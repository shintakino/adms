$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false

# Read AIRLINE DATA
$wb = $excel.Workbooks.Open("D:\dev\personal\ADMS\AIRLINE DATA.xlsx")
foreach ($ws in $wb.Worksheets) {
    Write-Host "=== Sheet: $($ws.Name) ==="
    $usedRange = $ws.UsedRange
    $rows = $usedRange.Rows.Count
    $cols = $usedRange.Columns.Count
    Write-Host "Rows: $rows Cols: $cols"
    $maxRows = [Math]::Min($rows, 25)
    for ($r = 1; $r -le $maxRows; $r++) {
        $line = ""
        for ($c = 1; $c -le $cols; $c++) {
            $val = $usedRange.Cells.Item($r, $c).Text
            $line += "$val`t"
        }
        Write-Host $line
    }
}
$wb.Close($false)

Write-Host "`n`n========================================="
Write-Host "READING SECOND FILE"
Write-Host "========================================="

# Read Aircraft Movement
$wb2 = $excel.Workbooks.Open("D:\dev\personal\ADMS\Aircraft Movement Daily Monitoring Sytem.xlsx")
foreach ($ws in $wb2.Worksheets) {
    Write-Host "=== Sheet: $($ws.Name) ==="
    $usedRange = $ws.UsedRange
    $rows = $usedRange.Rows.Count
    $cols = $usedRange.Columns.Count
    Write-Host "Rows: $rows Cols: $cols"
    $maxRows = [Math]::Min($rows, 30)
    for ($r = 1; $r -le $maxRows; $r++) {
        $line = ""
        for ($c = 1; $c -le $cols; $c++) {
            $val = $usedRange.Cells.Item($r, $c).Text
            $line += "$val`t"
        }
        Write-Host $line
    }
}
$wb2.Close($false)

$excel.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
