# 🧠 NeuroScan Guard

> AI-powered brain tumor detection & segmentation — React Native + Python/OpenCV

[![CI/CD](https://github.com/YOUR_USERNAME/neuroscanguard/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/YOUR_USERNAME/neuroscanguard/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Capstone Project — 24CYS212 Multimedia Processing**  
Amrita School of Engineering, Chennai · B.Tech CSE-CYS · 2025-26

---

## 📱 App Screenshots

| Home | Scan | Processing | Results |
|------|------|------------|---------|
| Dark medical UI | Camera / Gallery / DICOM | 8-stage pipeline | Tumor overlay + metrics |

---

## 🏗️ Architecture

```
NeuroScanGuard/
├── src/
│   ├── screens/
│   │   ├── HomeScreen.tsx        # Dashboard + history preview
│   │   ├── ScanScreen.tsx        # Camera / gallery / DICOM picker
│   │   ├── ProcessingScreen.tsx  # Real-time 8-stage pipeline progress
│   │   ├── ResultsScreen.tsx     # Tumor overlay, metrics, compression stats
│   │   └── HistoryScreen.tsx     # Past scan records
│   ├── services/
│   │   └── analysisService.ts   # Axios API client + offline mock fallback
│   ├── hooks/
│   │   └── useScanHistory.ts    # AsyncStorage-backed scan history
│   └── App.tsx                  # Navigation container + type definitions
│
├── backend/
│   ├── app.py                   # Flask API — all processing stages
│   └── requirements.txt
│
└── .github/
    └── workflows/
        └── ci-cd.yml            # Lint → Test → Android/iOS build
```

---

## 🔬 Processing Pipeline (CDP Coverage)

| Stage | Algorithm | CDP Mapping |
|-------|-----------|-------------|
| 1. Sampling & Quantization | Nyquist-compliant digitization, 8-bit quantization | CO1, Unit 1 |
| 2. Spatial Enhancement | CLAHE, Gaussian smoothing, unsharp masking | CO2, Unit 1 |
| 3. Frequency Analysis | 2D-FFT, Gaussian LPF/HPF, homomorphic filtering | CO3, Unit 2 |
| 4. Tumor Segmentation | Otsu's threshold, Canny edges, watershed | CO4, Unit 2 |
| 5. Morphological Refinement | Erosion, dilation, opening, closing, hole-filling | CO5, Unit 2 |
| 6. Feature Extraction | Image moments, eccentricity, GLCM texture | CO4, Unit 2 |
| 7. Classification | Rule-based (Area × Contrast) → risk grading | CO4, Unit 2 |
| 8. Adaptive Compression | ROI-aware JPEG + Huffman + RLE comparison | Unit 3 |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- React Native CLI
- Android Studio / Xcode
- Python 3.11+

### 1. Clone & install frontend
```bash
git clone https://github.com/YOUR_USERNAME/neuroscanguard.git
cd neuroscanguard
npm install
```

### 2. Start Python backend
```bash
cd backend
pip install -r requirements.txt
python app.py
# Server starts at http://localhost:5000
```

### 3. Run the app
```bash
# Android (emulator or device)
npm run android

# iOS
npm run ios
```

### 4. Configure backend URL
In `src/services/analysisService.ts`:
```ts
// Android emulator
const BASE_URL = 'http://10.0.2.2:5000';

// Physical device (replace with your machine's local IP)
const BASE_URL = 'http://192.168.x.x:5000';

// iOS simulator
const BASE_URL = 'http://localhost:5000';
```

---

## 🔄 CI/CD Pipeline

Push to `main` triggers:
1. **TypeScript type-check + ESLint** (frontend)
2. **Python pytest + health endpoint smoke test** (backend)
3. **Android APK build** (release, signed via GitHub Secrets)
4. **iOS build** (simulator, macOS runner)

### Required GitHub Secrets
```
ANDROID_KEYSTORE_BASE64     # Base64-encoded .jks keystore
ANDROID_KEYSTORE_PASSWORD   # Keystore password
ANDROID_KEY_ALIAS           # Key alias
ANDROID_KEY_PASSWORD        # Key password
```

---

## 📊 Dataset

Uses **BraTS 2020** (Brain Tumor Segmentation Challenge):
- 369 training cases, 125 validation cases
- Ground truth segmentation masks available
- Download: https://www.kaggle.com/datasets/awsaf49/brats20-dataset-training-validation

---

## 🧪 Evaluation Metrics

| Metric | Description |
|--------|-------------|
| Dice Coefficient | Segmentation overlap vs BraTS ground truth |
| PSNR | ROI reconstruction quality after compression |
| Compression Ratio | File size reduction |
| Sensitivity / Specificity | True positive / negative rates |
| Processing Time | Per-stage and end-to-end latency |

---

## 📚 References

1. Gonzalez & Woods, *Digital Image Processing*, Pearson, 2009 (TB1)
2. Anil K Jain, *Fundamentals of Digital Image Processing*, PHI, 2010 (TB2)
3. BraTS 2020 Challenge Dataset
4. OpenCV 4.x Documentation

---

## ⚠️ Disclaimer

For educational/research purposes only. Not a clinical diagnostic tool.

---

## 👨‍💻 Author

**24CYS112** · Amrita School of Engineering, Chennai  
Supervisor: Dr. P Mathivanan
