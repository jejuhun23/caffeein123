# MySQL 데이터베이스 임포트 스크립트
# .env 파일에서 설정 읽기

$envFile = Get-Content .env
$dbUser = ($envFile | Select-String "DB_USER=(.+)" | ForEach-Object { $_.Matches.Groups[1].Value })
$dbPassword = ($envFile | Select-String "DB_PASSWORD=(.+)" | ForEach-Object { $_.Matches.Groups[1].Value })
$dbName = ($envFile | Select-String "DB_NAME=(.+)" | ForEach-Object { $_.Matches.Groups[1].Value })
$dbHost = ($envFile | Select-String "DB_HOST=(.+)" | ForEach-Object { $_.Matches.Groups[1].Value })

# MySQL 경로
$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

# SQL 파일 경로
$sqlFolder = "C:\Users\netpwiz\다운로드\Dump20251118"

Write-Host "=== MySQL 데이터베이스 임포트 시작 ===" -ForegroundColor Green
Write-Host "데이터베이스: $dbName" -ForegroundColor Cyan
Write-Host "호스트: $dbHost" -ForegroundColor Cyan
Write-Host ""

# 데이터베이스 생성
Write-Host "1. 데이터베이스 생성 중..." -ForegroundColor Yellow
$createDbQuery = "CREATE DATABASE IF NOT EXISTS $dbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
& $mysqlPath -u $dbUser -p$dbPassword -h $dbHost -e $createDbQuery

if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ 데이터베이스 생성 완료" -ForegroundColor Green
} else {
    Write-Host "   ✗ 데이터베이스 생성 실패" -ForegroundColor Red
    exit 1
}

# SQL 파일 순서 정의 (의존성 순서대로)
$sqlFiles = @(
    "caffeine_app_members.sql",
    "caffeine_app_brand.sql",
    "caffeine_app_menu.sql",
    "caffeine_app_members_caffeine.sql",
    "caffeine_app_caffeine_history.sql",
    "caffeine_app_friends.sql",
    "caffeine_app_friend_requests.sql",
    "caffeine_app_chat_rooms.sql",
    "caffeine_app_messages.sql",
    "caffeine_app_challenge_definitions.sql"
)

# SQL 파일 임포트
Write-Host ""
Write-Host "2. SQL 파일 임포트 중..." -ForegroundColor Yellow

$successCount = 0
$failCount = 0

foreach ($file in $sqlFiles) {
    $filePath = Join-Path $sqlFolder $file
    
    if (Test-Path $filePath) {
        Write-Host "   처리 중: $file" -ForegroundColor Cyan
        & $mysqlPath -u $dbUser -p$dbPassword -h $dbHost $dbName -e "source $filePath"
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   ✓ $file 임포트 완료" -ForegroundColor Green
            $successCount++
        } else {
            Write-Host "   ✗ $file 임포트 실패" -ForegroundColor Red
            $failCount++
        }
    } else {
        Write-Host "   ⚠ $file 파일을 찾을 수 없습니다" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "=== 임포트 완료 ===" -ForegroundColor Green
Write-Host "성공: $successCount 개" -ForegroundColor Green
Write-Host "실패: $failCount 개" -ForegroundColor $(if ($failCount -gt 0) { "Red" } else { "Green" })
Write-Host ""
Write-Host "데이터베이스 설정이 완료되었습니다!" -ForegroundColor Green
Write-Host "이제 'npm run dev'로 서버를 시작할 수 있습니다." -ForegroundColor Cyan
