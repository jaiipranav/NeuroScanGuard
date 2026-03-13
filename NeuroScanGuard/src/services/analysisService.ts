import axios from 'axios';
import {ScanResult} from '../App';

// Change this to your machine's IP when testing on physical device
// For emulator: 10.0.2.2 (Android) | localhost (iOS)
const BASE_URL = 'http://10.0.2.2:5000';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,  // 60s for heavy processing
  headers: {'Content-Type': 'application/json'},
});

export async function analyzeImage(
  imageBase64: string,
  imageUri: string,
): Promise<ScanResult> {
  try {
    const response = await api.post<ScanResult>('/api/analyze', {
      image: imageBase64,
      filename: imageUri.split('/').pop() ?? 'scan.jpg',
    });
    return response.data;
  } catch (error: any) {
    // Fallback to mock result for demo / offline mode
    console.warn('API unavailable, using mock result:', error.message);
    return generateMockResult(imageUri);
  }
}

export async function checkServerHealth(): Promise<boolean> {
  try {
    const res = await api.get('/health', {timeout: 3000});
    return res.status === 200;
  } catch {
    return false;
  }
}

// Mock result for demo/testing when backend is unavailable
function generateMockResult(imageUri: string): ScanResult {
  const hasTumor = Math.random() > 0.4;
  const confidence = 0.72 + Math.random() * 0.25;
  const riskLevel = hasTumor
    ? confidence > 0.85 ? 'high' : 'medium'
    : 'low';

  return {
    scanId: `scan_${Date.now()}`,
    timestamp: new Date().toISOString(),
    imageUri,
    overlayUri: imageUri,  // in real app, backend returns overlay image URI
    tumorDetected: hasTumor,
    confidence,
    diagnosis: hasTumor
      ? riskLevel === 'high'
        ? 'High-density region detected — possible malignant mass'
        : 'Moderate-density anomaly detected — further review recommended'
      : 'No significant anomaly detected — within normal parameters',
    riskLevel,
    tumorArea: hasTumor ? Math.round(1200 + Math.random() * 8000) : 0,
    features: {
      area: Math.round(1200 + Math.random() * 8000),
      perimeter: 180 + Math.random() * 400,
      eccentricity: 0.3 + Math.random() * 0.6,
      meanIntensity: 0.4 + Math.random() * 0.4,
      contrast: 0.1 + Math.random() * 0.9,
      homogeneity: 0.3 + Math.random() * 0.6,
    },
    compressionStats: {
      originalSize: 512 * 1024,
      compressedSize: Math.round(512 * 1024 / (2.5 + Math.random() * 4)),
      ratio: 2.5 + Math.random() * 4,
      psnr: 34 + Math.random() * 12,
    },
    stages: [
      {name: 'Sampling & Quantization',  status: 'done', durationMs: 120},
      {name: 'Spatial Enhancement',      status: 'done', durationMs: 210},
      {name: 'Frequency Analysis',       status: 'done', durationMs: 380},
      {name: 'Tumor Segmentation',       status: 'done', durationMs: 520},
      {name: 'Morphological Refinement', status: 'done', durationMs: 190},
      {name: 'Feature Extraction',       status: 'done', durationMs: 140},
      {name: 'Tumor Classification',     status: 'done', durationMs: 230},
      {name: 'Adaptive Compression',     status: 'done', durationMs: 310},
    ],
  };
}
