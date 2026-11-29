# Script de test PowerShell pour l'API Web Sardi Farm Manager

$API_BASE = "http://localhost:3000/api"

Write-Host "=== Test de l'API Web Sardi Farm Manager ===" -ForegroundColor Cyan
Write-Host ""

# 1. Tester le dashboard
Write-Host "1. Test Dashboard Stats..." -ForegroundColor Yellow
try {
    $dashboardRes = Invoke-RestMethod -Uri "$API_BASE/dashboard/stats" -Method Get
    Write-Host "   Dashboard:" -ForegroundColor Green
    $dashboardRes | ConvertTo-Json -Depth 10 | Write-Host
    Write-Host "   ✓ Dashboard OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
}
Write-Host ""

# 2. Créer un animal de test
Write-Host "2. Créer un animal de test..." -ForegroundColor Yellow
$animalBody = @{
    tagNumber = "TEST-001"
    visualId = "TEST-01"
    name = "Bélier Test"
    breed = "Sardi"
    sex = "M"
    birthDate = "2024-01-01"
    acquisitionType = "born_on_farm"
    status = "active"
    currentWeight = 85.5
    notes = "Animal de test pour l'API"
} | ConvertTo-Json

try {
    $animalRes = Invoke-RestMethod -Uri "$API_BASE/animals" -Method Post -Body $animalBody -ContentType "application/json"
    Write-Host "   Animal créé:" -ForegroundColor Green
    $animalRes | ConvertTo-Json -Depth 10 | Write-Host
    Write-Host "   ✓ Création animal OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
}
Write-Host ""

# 3. Lister les animaux
Write-Host "3. Lister les animaux..." -ForegroundColor Yellow
try {
    $animalsRes = Invoke-RestMethod -Uri "$API_BASE/animals" -Method Get
    Write-Host "   Nombre d'animaux: $($animalsRes.data.length)" -ForegroundColor Green
    Write-Host "   ✓ Liste animaux OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
}
Write-Host ""

# 4. Créer une transaction de test
Write-Host "4. Créer une transaction de test..." -ForegroundColor Yellow
$txBody = @{
    type = "income"
    category = "animal_sale"
    amount = 15000
    date = "2024-11-15"
    counterpartyName = "Client Test"
    notes = "Vente de test"
} | ConvertTo-Json

try {
    $txRes = Invoke-RestMethod -Uri "$API_BASE/transactions" -Method Post -Body $txBody -ContentType "application/json"
    Write-Host "   Transaction créée:" -ForegroundColor Green
    $txRes | ConvertTo-Json -Depth 10 | Write-Host
    Write-Host "   ✓ Création transaction OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
}
Write-Host ""

# 5. Lister les transactions
Write-Host "5. Lister les transactions..." -ForegroundColor Yellow
try {
    $transactionsRes = Invoke-RestMethod -Uri "$API_BASE/transactions" -Method Get
    Write-Host "   Nombre de transactions: $($transactionsRes.data.length)" -ForegroundColor Green
    Write-Host "   ✓ Liste transactions OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
}
Write-Host ""

# 6. Vérifier le dashboard après ajout
Write-Host "6. Vérifier Dashboard après ajout..." -ForegroundColor Yellow
try {
    $dashboardRes2 = Invoke-RestMethod -Uri "$API_BASE/dashboard/stats" -Method Get
    Write-Host "   Dashboard mis à jour:" -ForegroundColor Green
    $dashboardRes2 | ConvertTo-Json -Depth 10 | Write-Host
    Write-Host "   ✓ Dashboard mis à jour OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
}
Write-Host ""

Write-Host "=== Test terminé ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Ouvrez http://localhost:3000 dans votre navigateur pour voir l'interface." -ForegroundColor Cyan
