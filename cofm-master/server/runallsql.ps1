# .env 파일 경로 (스크립트 기준 상대경로)
$envPath = Join-Path $PSScriptRoot ".env"

# .env 파일을 읽어 환경변수로 설정 (주석/빈줄 무시)
Get-Content $envPath | ForEach-Object {
    if ($_ -match '^(.*?)=(.*)$' -and $matches[1] -notmatch '^#' -and $matches[1].Trim() -ne "") {
        $key = $matches[1].Trim()
        $value = $matches[2].Trim()
        [System.Environment]::SetEnvironmentVariable($key, $value, 'Process')
    }
}

# 환경변수 값을 변수에 할당
$user = [System.Environment]::GetEnvironmentVariable("DB_USER", "Process")
$password = [System.Environment]::GetEnvironmentVariable("DB_PASSWORD", "Process")
$database = [System.Environment]::GetEnvironmentVariable("DB_NAME", "Process")
#자신의 MySQL 설치 경로에 맞게 수정
$mysqlExe = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
#자신의 SQL 덤프 파일들이 있는 폴더 경로로 수정
#이름도
$sqlFolder = "C:\Users\netpwiz\다운로드\Dump20251118"

Write-Host "DB_USER: $user"
Write-Host "DB_PASSWORD: $password"
Write-Host "DB_NAME: $database"

Get-ChildItem -Path $sqlFolder -Filter *.sql | Sort-Object Name | ForEach-Object {
    Write-Host "실행 중: $($_.Name)"
    $sqlFile = $_.FullName
    $arguments = "-u $user -p$($password) $database"
    Start-Process -FilePath $mysqlExe -ArgumentList $arguments -RedirectStandardInput $sqlFile -NoNewWindow -Wait
}
