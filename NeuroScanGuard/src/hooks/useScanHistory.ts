import {useState, useEffect, useCallback} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ScanResult} from '../App';

const STORAGE_KEY = '@neuroscan_history';

export function useScanHistory() {
  const [history, setHistory] = useState<ScanResult[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch (e) {
      console.error('Failed to load scan history:', e);
    }
  };

  const saveHistory = async (data: ScanResult[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save scan history:', e);
    }
  };

  const addScan = useCallback((scan: ScanResult) => {
    setHistory(prev => {
      const updated = [scan, ...prev].slice(0, 50); // keep last 50
      saveHistory(updated);
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  return {history, addScan, clearHistory};
}
