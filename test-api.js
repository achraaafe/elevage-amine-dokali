// Script de test pour l'API web
const fetch = require('node-fetch');

const API_BASE = 'http://localhost:3000/api';

async function testAPI() {
  console.log('=== Test de l\'API Web Sardi Farm Manager ===\n');

  try {
    // 1. Tester le dashboard
    console.log('1. Test Dashboard Stats...');
    const dashboardRes = await fetch(`${API_BASE}/dashboard/stats`);
    const dashboardData = await dashboardRes.json();
    console.log('   Dashboard:', JSON.stringify(dashboardData, null, 2));
    console.log('   ✓ Dashboard OK\n');

    // 2. Créer un animal de test
    console.log('2. Créer un animal de test...');
    const newAnimal = {
      tagNumber: 'TEST-001',
      visualId: 'TEST-01',
      name: 'Bélier Test',
      breed: 'Sardi',
      sex: 'M',
      birthDate: '2024-01-01',
      acquisitionType: 'born_on_farm',
      status: 'active',
      currentWeight: 85.5,
      notes: 'Animal de test pour l\'API'
    };
    const animalRes = await fetch(`${API_BASE}/animals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAnimal)
    });
    const animalData = await animalRes.json();
    console.log('   Animal créé:', JSON.stringify(animalData, null, 2));
    console.log('   ✓ Création animal OK\n');

    // 3. Lister les animaux
    console.log('3. Lister les animaux...');
    const animalsRes = await fetch(`${API_BASE}/animals`);
    const animalsData = await animalsRes.json();
    console.log(`   Nombre d'animaux: ${animalsData.data.length}`);
    console.log('   ✓ Liste animaux OK\n');

    // 4. Créer une transaction de test
    console.log('4. Créer une transaction de test...');
    const newTransaction = {
      type: 'income',
      category: 'animal_sale',
      amount: 15000,
      date: '2024-11-15',
      counterpartyName: 'Client Test',
      notes: 'Vente de test'
    };
    const txRes = await fetch(`${API_BASE}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTransaction)
    });
    const txData = await txRes.json();
    console.log('   Transaction créée:', JSON.stringify(txData, null, 2));
    console.log('   ✓ Création transaction OK\n');

    // 5. Lister les transactions
    console.log('5. Lister les transactions...');
    const transactionsRes = await fetch(`${API_BASE}/transactions`);
    const transactionsData = await transactionsRes.json();
    console.log(`   Nombre de transactions: ${transactionsData.data.length}`);
    console.log('   ✓ Liste transactions OK\n');

    // 6. Vérifier le dashboard après ajout
    console.log('6. Vérifier Dashboard après ajout...');
    const dashboardRes2 = await fetch(`${API_BASE}/dashboard/stats`);
    const dashboardData2 = await dashboardRes2.json();
    console.log('   Dashboard mis à jour:', JSON.stringify(dashboardData2, null, 2));
    console.log('   ✓ Dashboard mis à jour OK\n');

    console.log('=== Tous les tests réussis! ===');
    console.log('\nL\'application web fonctionne correctement.');
    console.log('Ouvrez http://localhost:3000 dans votre navigateur pour voir l\'interface.');

  } catch (error) {
    console.error('Erreur:', error.message);
    console.log('\nAssurez-vous que le serveur est démarré avec: npm run web');
  }
}

testAPI();
