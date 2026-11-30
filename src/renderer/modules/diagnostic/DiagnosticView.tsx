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
        return <CheckCircle className="w-5 h-5" style={{ color: '#22C55E' }} />;
      case 'error':
        return <XCircle className="w-5 h-5" style={{ color: '#EF4444' }} />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5" style={{ color: '#F59E0B' }} />;
    }
  };

  const getStatusColor = (status: 'success' | 'error' | 'warning') => {
    switch (status) {
      case 'success':
        return 'border-[rgba(34, 197, 94, 0.3)] bg-[rgba(34, 197, 94, 0.1)]';
      case 'error':
        return 'border-[rgba(239, 68, 68, 0.3)] bg-[rgba(239, 68, 68, 0.1)]';
      case 'warning':
        return 'border-[rgba(245, 158, 11, 0.3)] bg-[rgba(245, 158, 11, 0.1)]';
    }
  };

  const successCount = results.filter(r => r.status === 'success').length;
  const errorCount = results.filter(r => r.status === 'error').length;
  const warningCount = results.filter(r => r.status === 'warning').length;

  return (
    <div className="space-y-6 p-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--ink)' }}>Diagnostic Page</h1>
          <p style={{ color: 'var(--mut)' }}>Test the new repository-based data flow</p>
        </div>
        <button
          onClick={runDiagnostics}
          disabled={isRunning}
          className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-all cursor-pointer disabled:opacity-50"
          style={{
            background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
            color: 'var(--btx)',
            boxShadow: '0 6px 18px -6px var(--ac)',
          }}
        >
          <RefreshCw className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
          <span>Run Diagnostics</span>
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg p-4" style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5" style={{ color: '#22C55E' }} />
            <span className="text-2xl font-bold" style={{ color: '#22C55E' }}>{successCount}</span>
          </div>
          <p className="text-sm mt-1" style={{ color: 'var(--mut)' }}>Passed</p>
        </div>
        <div className="rounded-lg p-4" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          <div className="flex items-center space-x-2">
            <XCircle className="w-5 h-5" style={{ color: '#EF4444' }} />
            <span className="text-2xl font-bold" style={{ color: '#EF4444' }}>{errorCount}</span>
          </div>
          <p className="text-sm mt-1" style={{ color: 'var(--mut)' }}>Failed</p>
        </div>
        <div className="rounded-lg p-4" style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5" style={{ color: '#F59E0B' }} />
            <span className="text-2xl font-bold" style={{ color: '#F59E0B' }}>{warningCount}</span>
          </div>
          <p className="text-sm mt-1" style={{ color: 'var(--mut)' }}>Warnings</p>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-3">
        {results.map((result, index) => (
          <div
            key={index}
            className={`border rounded-lg p-4 transition-all duration-200 hover:-translate-y-1 ${getStatusColor(result.status)}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                {getStatusIcon(result.status)}
                <div>
                  <h3 className="font-semibold" style={{ color: 'var(--ink)' }}>{result.name}</h3>
                  <p className="text-sm mt-1" style={{ color: 'var(--mut)' }}>{result.message}</p>
                  {result.details && (
                    <p className="text-xs mt-2 font-mono" style={{ color: 'var(--mut)' }}>{result.details}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Architecture Info */}
      <div 
        className="rounded-lg p-6 transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s2)',
          border: '1px solid var(--line)',
          boxShadow: 'var(--sh)',
        }}
      >
        <h2 className="text-lg font-bold mb-4 flex items-center space-x-2" style={{ color: 'var(--ink)' }}>
          <Database className="w-5 h-5" style={{ color: 'var(--ac)' }} />
          <span>Architecture Overview</span>
        </h2>
        <div className="space-y-2 text-sm">
          <p style={{ color: 'var(--ink)' }}><strong>Data Flow:</strong> UI → Zustand Store → Repository → Dexie (local) → Outbox → Sync → Supabase</p>
          <p style={{ color: 'var(--ink)' }}><strong>Type Convention:</strong> camelCase in TypeScript, snake_case in database</p>
          <p style={{ color: 'var(--ink)' }}><strong>ID Format:</strong> String UUIDs (not numbers)</p>
          <p style={{ color: 'var(--ink)' }}><strong>Stores Updated:</strong> Animals, Stock, Transactions, Weights, Breeding, Health, Dashboard</p>
        </div>
      </div>
    </div>
  );
};
