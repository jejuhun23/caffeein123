# PowerShell script to run the profile photo migration
# Make sure to update these variables with your MySQL credentials

$env:MYSQL_PWD = "root"  # Set your MySQL password here
$mysqlPath = "mysql"  # or full path like "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
$host = "localhost"
$user = "root"
$database = "caffeine_app"

Write-Host "Running profile photo migration..." -ForegroundColor Green

# Run the migration
& $mysqlPath -h $host -u $user $database -e "source add_profile_photo.sql"

if ($LASTEXITCODE -eq 0) {
    Write-Host "Migration completed successfully!" -ForegroundColor Green
} else {
    Write-Host "Migration failed!" -ForegroundColor Red
    exit 1
}
