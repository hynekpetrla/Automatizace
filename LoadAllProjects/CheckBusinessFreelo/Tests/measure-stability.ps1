# Stability measurement for AI prompt
Write-Host "Measuring stability for case-001 (10 runs)" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

$PASSED = 0
$FAILED = 0
$RUNS = 10

for ($i = 1; $i -le $RUNS; $i++) {
    Write-Host -NoNewline "[$i/$RUNS] Running... "

    $result = npm test case-001 2>&1 | Out-Null

    if ($LASTEXITCODE -eq 0) {
        Write-Host "PASSED" -ForegroundColor Green
        $PASSED++
    } else {
        Write-Host "FAILED" -ForegroundColor Red
        $FAILED++
    }
}

Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "Results:" -ForegroundColor Cyan
$passRate = [math]::Round(($PASSED / $RUNS) * 100)
Write-Host "   Passed: $PASSED/$RUNS ($passRate%)" -ForegroundColor Green
Write-Host "   Failed: $FAILED/$RUNS ($([math]::Round(($FAILED / $RUNS) * 100))%)" -ForegroundColor Red
Write-Host ""

if ($PASSED -ge 8) {
    Write-Host "Stability is GOOD (>=80%)" -ForegroundColor Green
} elseif ($PASSED -ge 6) {
    Write-Host "Stability is MEDIUM (60-79%)" -ForegroundColor Yellow
} else {
    Write-Host "Stability is BAD (<60%)" -ForegroundColor Red
}
