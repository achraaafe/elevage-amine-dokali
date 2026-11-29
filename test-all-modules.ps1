# Script de test complet pour tous les modules
$API_BASE = "http://localhost:3000/api"

Write-Host "=== Test Complet de Tous les Modules ===" -ForegroundColor Cyan
Write-Host ""

$errors = @()

# Test 1: Dashboard
Write-Host "1. Dashboard Stats..." -ForegroundColor Yellow
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/dashboard/stats" -Method Get
    Write-Host "   ✓ OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Dashboard"
}

# Test 2: Animals - GET
Write-Host "2. Animals (Liste)..." -ForegroundColor Yellow
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/animals" -Method Get
    Write-Host "   ✓ OK - $($res.data.length) animaux" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Animals GET"
}

# Test 3: Animals - POST
Write-Host "3. Animals (Création)..." -ForegroundColor Yellow
$animalBody = @{
    tagNumber = "TEST-$(Get-Random)"
    visualId = "TEST-$(Get-Random)"
    name = "Test Animal"
    breed = "Sardi"
    sex = "M"
    birthDate = "2024-01-01"
    acquisitionType = "born_on_farm"
    status = "active"
} | ConvertTo-Json
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/animals" -Method Post -Body $animalBody -ContentType "application/json"
    Write-Host "   ✓ OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Animals POST"
}

# Test 4: Weights
Write-Host "4. Weights (Enregistrement)..." -ForegroundColor Yellow
$weightBody = @{
    animalId = 1
    weight = 85.5
    date = "2024-11-15"
    notes = "Test"
} | ConvertTo-Json
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/weights" -Method Post -Body $weightBody -ContentType "application/json"
    Write-Host "   ✓ OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Weights"
}

# Test 5: Breeding
Write-Host "5. Breeding (Création)..." -ForegroundColor Yellow
$breedingBody = @{
    ramId = 1
    eweId = 1
    breedingDate = "2024-11-15"
    notes = "Test"
} | ConvertTo-Json
$breedingId = $null
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/breedings" -Method Post -Body $breedingBody -ContentType "application/json"
    $breedingId = $res.data.id
    Write-Host "   ✓ OK (ID: $breedingId)" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Breeding"
}

# Test 6: Gestations
Write-Host "6. Gestations (Création)..." -ForegroundColor Yellow
if ($breedingId) {
    $gestationBody = @{
        eweId = 1
        breedingId = $breedingId
        confirmationDate = "2024-11-15"
        expectedDueDate = "2025-04-15"
        notes = "Test"
    } | ConvertTo-Json
    try {
        $res = Invoke-RestMethod -Uri "$API_BASE/gestations" -Method Post -Body $gestationBody -ContentType "application/json"
        Write-Host "   ✓ OK" -ForegroundColor Green
    } catch {
        Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
        $errors += "Gestations"
    }
} else {
    Write-Host "   ⊘ Skipped (no breeding created)" -ForegroundColor Yellow
}

# Test 7: Births
Write-Host "7. Births (Création)..." -ForegroundColor Yellow
$birthBody = @{
    eweId = 1
    ramId = 1
    birthDate = "2024-11-15"
    totalLambs = 2
    notes = "Test"
} | ConvertTo-Json
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/births" -Method Post -Body $birthBody -ContentType "application/json"
    Write-Host "   ✓ OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Births"
}

# Test 8: Health Treatments
Write-Host "8. Health Treatments (Création)..." -ForegroundColor Yellow
$treatmentBody = @{
    animalId = 1
    treatmentType = "vaccination"
    medicationName = "Test Vaccine"
    dosage = "5ml"
    administeredDate = "2024-11-15"
    notes = "Test"
} | ConvertTo-Json
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/health/treatments" -Method Post -Body $treatmentBody -ContentType "application/json"
    Write-Host "   ✓ OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Health Treatments"
}

# Test 9: Health Campaigns
Write-Host "9. Health Campaigns (Création)..." -ForegroundColor Yellow
$campaignBody = @{
    name = "Test Campaign"
    dosage = "5ml"
    dateAdministered = "2024-11-15"
    notes = "Test"
} | ConvertTo-Json
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/health/campaigns" -Method Post -Body $campaignBody -ContentType "application/json"
    Write-Host "   ✓ OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Health Campaigns"
}

# Test 10: Feed Inventory
Write-Host "10. Feed Inventory (Création)..." -ForegroundColor Yellow
$feedBody = @{
    name = "Test Feed"
    type = "barley"
    quantity = 100
    unit = "kg"
    purchaseDate = "2024-11-15"
    notes = "Test"
} | ConvertTo-Json
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/feed" -Method Post -Body $feedBody -ContentType "application/json"
    Write-Host "   ✓ OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Feed Inventory"
}

# Test 11: Transactions
Write-Host "11. Transactions (Création)..." -ForegroundColor Yellow
$txBody = @{
    type = "income"
    category = "animal_sale"
    amount = 1000
    date = "2024-11-15"
    notes = "Test"
} | ConvertTo-Json
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/transactions" -Method Post -Body $txBody -ContentType "application/json"
    Write-Host "   ✓ OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Transactions"
}

# Test 12: Settings
Write-Host "12. Settings (GET)..." -ForegroundColor Yellow
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/settings" -Method Get
    Write-Host "   ✓ OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Settings GET"
}

# Test 13: Settings (UPDATE)
Write-Host "13. Settings (UPDATE)..." -ForegroundColor Yellow
$settingsBody = @{
    farmName = "Test Farm"
    ownerName = "Test Owner"
} | ConvertTo-Json
try {
    $res = Invoke-RestMethod -Uri "$API_BASE/settings" -Method Put -Body $settingsBody -ContentType "application/json"
    Write-Host "   ✓ OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Erreur: $_" -ForegroundColor Red
    $errors += "Settings UPDATE"
}

Write-Host ""
Write-Host "=== Résultats ===" -ForegroundColor Cyan
if ($errors.Count -eq 0) {
    Write-Host "Tous les modules fonctionnent correctement!" -ForegroundColor Green
} else {
    Write-Host "Modules avec erreurs:" -ForegroundColor Red
    foreach ($err in $errors) {
        Write-Host "  - $err" -ForegroundColor Red
    }
}
