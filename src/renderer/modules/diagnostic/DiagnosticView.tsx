import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Database, Server, RefreshCw } from 'lucide-react';
import { useAnimalsStore } from '../../store/useAnimalsStore';
import { useStockStore } from '../../store/useStockStore';
import { useTransactionsStore } from '../../store/useTransactionsStore';
import { useWeightsStore } from '../../store/useWeightsStore';
import { useBreedingStore } from '../../store/useBreedingStore';
import { useHealthStore } from '../../store/useHealthStore';
import { useDashboardStore } from '../../store/useDashboardStore';

interface DiagnosticResult {
  name: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: string;
}

export const DiagnosticView: React.FC = () => {
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const {
    animals,
    fetchAnimals,
    addAnimal,
    removeAnimal,
    error: animalsError
  } = useAnimalsStore();

  const {
    items,
    fetchStock,
    addStockItem,
    error: stockError
  } = useStockStore();

  const {
    transactions,
    fetchTransactions,
    addTransaction,
    error: transactionsError
  } = useTransactionsStore();

  const {
    weights,
    fetchWeights,
    addWeight,
    error: weightsError
  } = useWeightsStore();

  const {
    breedings,
    gestations,
    births,
    fetchBreedings,
    fetchGestations,
    fetchBirths,
    addBreeding,
    error: breedingError
  } = useBreedingStore();

  const {
    treatments,
    campaigns,
    fetchTreatments,
    fetchCampaigns,
    addTreatment,
    error: healthError
  } = useHealthStore();

  const {
    stats,
    refreshStats
  } = useDashboardStore();

  const runDiagnostics = async () => {
    setIsRunning(true);
    const newResults: DiagnosticResult[] = [];

    // Test 1: Animals Store
    try {
      await fetchAnimals();
      newResults.push({
        name: 'Animals Store - Fetch',
        status: animalsError ? 'error' : 'success',
        message: animalsError || 'Successfully fetched animals',
        details: `Count: ${animals.length}`
      });

      // Test Create
      const testAnimal = {
        tagNumber: 'TEST-' + Date.now(),
        sex: 'F' as const,
        breed: 'Sardi',
        birthDate: new Date().toISOString().slice(0, 10),
        acquisitionType: 'born_on_farm' as const,
        status: 'active' as const,
      };
      const created = await addAnimal(testAnimal);
      if (created) {
        newResults.push({
          name: 'Animals Store - Create',
          status: 'success',
          message: 'Successfully created test animal'
        });
        // Clean up
        const testAnimalId = animals.find(a => a.tagNumber === testAnimal.tagNumber)?.id;
        if (testAnimalId) {
          await removeAnimal(testAnimalId);
          newResults.push({
            name: 'Animals Store - Delete',
            status: 'success',
            message: 'Successfully deleted test animal'
          });
        }
      } else {
        newResults.push({
          name: 'Animals Store - Create',
          status: 'error',
          message: 'Failed to create test animal'
        });
      }
    } catch (e: any) {
      newResults.push({
        name: 'Animals Store',
        status: 'error',
        message: e.message || 'Unknown error',
        details: e.stack
      });
    }

    // Test 2: Stock Store
    try {
      await fetchStock();
      newResults.push({
        name: 'Stock Store - Fetch',
        status: stockError ? 'error' : 'success',
        message: stockError || 'Successfully fetched stock items',
        details: `Count: ${items.length}`
      });
    } catch (e: any) {
      newResults.push({
        name: 'Stock Store',
        status: 'error',
        message: e.message || 'Unknown error'
      });
    }

    // Test 3: Transactions Store
    try {
      await fetchTransactions();
      newResults.push({
        name: 'Transactions Store - Fetch',
        status: transactionsError ? 'error' : 'success',
        message: transactionsError || 'Successfully fetched transactions',
        details: `Count: ${transactions.length}`
      });
    } catch (e: any) {
      newResults.push({
        name: 'Transactions Store',
        status: 'error',
        message: e.message || 'Unknown error'
      });
    }

    // Test 4: Weights Store
    try {
      await fetchWeights();
      newResults.push({
        name: 'Weights Store - Fetch',
        status: weightsError ? 'error' : 'success',
        message: weightsError || 'Successfully fetched weights',
        details: `Count: ${weights.length}`
      });
    } catch (e: any) {
      newResults.push({
        name: 'Weights Store',
        status: 'error',
        message: e.message || 'Unknown error'
      });
    }

    // Test 5: Breeding Store
    try {
      await fetchBreedings();
      await fetchGestations();
      await fetchBirths();
      newResults.push({
        name: 'Breeding Store - Fetch',
        status: breedingError ? 'error' : 'success',
        message: breedingError || 'Successfully fetched breeding data',
        details: `Breedings: ${breedings.length}, Gestations: ${gestations.length}, Births: ${births.length}`
      });
    } catch (e: any) {
      newResults.push({
        name: 'Breeding Store',
        status: 'error',
        message: e.message || 'Unknown error'
      });
    }

    // Test 6: Health Store
    try {
      await fetchTreatments();
      await fetchCampaigns();
      newResults.push({
        name: 'Health Store - Fetch',
        status: healthError ? 'error' : 'success',
        message: healthError || 'Successfully fetched health data',
        details: `Treatments: ${treatments.length}, Campaigns: ${campaigns.length}`
      });
    } catch (e: any) {
      newResults.push({
        name: 'Health Store',
        status: 'error',
        message: e.message || 'Unknown error'
      });
    }

    // Test 7: Dashboard Store
    try {
      await refreshStats();
      newResults.push({
        name: 'Dashboard Store - Refresh',
        status: 'success',
        message: 'Successfully refreshed dashboard stats',
        details: `Total Animals: ${stats.totalAnimals}, Balance: ${stats.financialSummary?.balance || 0}`
      });
    } catch (e: any) {
      newResults.push({
        name: 'Dashboard Store',
        status: 'error',
        message: e.message || 'Unknown error'
      });
    }

    setResults(newResults);
    setIsRunning(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const getStatusIcon = (status: 'success' | 'error' | 'warning') => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: 'success' | 'error' | 'warning') => {
    switch (status) {
      case 'success':
        return 'border-green-500/30 bg-green-500/10';
      case 'error':
        return 'border-red-500/30 bg-red-500/10';
      case 'warning':
        return 'border-yellow-500/30 bg-yellow-500/10';
    }
  };

  const successCount = results.filter(r => r.status === 'success').length;
  const errorCount = results.filter(r => r.status === 'error').length;
  const warningCount = results.filter(r => r.status === 'warning').length;

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Diagnostic Page</h1>
          <p className="text-muted-foreground">Test the new repository-based data flow</p>
        </div>
        <button
          onClick={runDiagnostics}
          disabled={isRunning}
          className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
          <span>Run Diagnostics</span>
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="text-2xl font-bold text-green-500">{successCount}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">Passed</p>
        </div>
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <XCircle className="w-5 h-5 text-red-500" />
            <span className="text-2xl font-bold text-red-500">{errorCount}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">Failed</p>
        </div>
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            <span className="text-2xl font-bold text-yellow-500">{warningCount}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">Warnings</p>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-3">
        {results.map((result, index) => (
          <div
            key={index}
            className={`border rounded-lg p-4 ${getStatusColor(result.status)}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                {getStatusIcon(result.status)}
                <div>
                  <h3 className="font-semibold">{result.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{result.message}</p>
                  {result.details && (
                    <p className="text-xs text-muted-foreground mt-2 font-mono">{result.details}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Architecture Info */}
      <div className="bg-muted/50 border border-border rounded-lg p-6">
        <h2 className="text-lg font-bold mb-4 flex items-center space-x-2">
          <Database className="w-5 h-5" />
          <span>Architecture Overview</span>
        </h2>
        <div className="space-y-2 text-sm">
          <p><strong>Data Flow:</strong> UI → Zustand Store → Repository → Dexie (local) → Outbox → Sync → Supabase</p>
          <p><strong>Type Convention:</strong> camelCase in TypeScript, snake_case in database</p>
          <p><strong>ID Format:</strong> String UUIDs (not numbers)</p>
          <p><strong>Stores Updated:</strong> Animals, Stock, Transactions, Weights, Breeding, Health, Dashboard</p>
        </div>
      </div>
    </div>
  );
};
