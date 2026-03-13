import React, {useEffect, useRef, useState} from 'react';
import {
  View, Text, StyleSheet, Animated, Dimensions, ScrollView,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {RootStackParamList, ProcessingStage} from '../App';
import {analyzeImage} from '@services/analysisService';
import {useScanHistory} from '@hooks/useScanHistory';

type Nav  = StackNavigationProp<RootStackParamList, 'Processing'>;
type Route = RouteProp<RootStackParamList, 'Processing'>;

const STAGES: {key: string; label: string; co: string; color: string}[] = [
  {key: 'sampling',      label: 'Sampling & Quantization',    co: 'CO1', color: '#00ffb4'},
  {key: 'enhancement',   label: 'Spatial Enhancement',         co: 'CO2', color: '#00c8ff'},
  {key: 'frequency',     label: 'Frequency Domain Analysis',   co: 'CO3', color: '#a78bfa'},
  {key: 'segmentation',  label: 'Tumor Segmentation',          co: 'CO4', color: '#fb923c'},
  {key: 'morphology',    label: 'Morphological Refinement',    co: 'CO5', color: '#f472b6'},
  {key: 'features',      label: 'Feature Extraction',          co: 'CO4', color: '#fb923c'},
  {key: 'classification',label: 'Tumor Classification',        co: 'CO4', color: '#fb923c'},
  {key: 'compression',   label: 'Adaptive ROI Compression',    co: 'Unit 3', color: '#facc15'},
];

export default function ProcessingScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  const {addScan} = useScanHistory();

  const {imageUri, imageBase64} = route.params;
  const [stages, setStages] = useState<ProcessingStage[]>(
    STAGES.map(s => ({name: s.label, status: 'pending'})),
  );
  const [currentIdx, setCurrentIdx] = useState(-1);
  const [log, setLog] = useState<string[]>([]);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(spinAnim, {toValue: 1, duration: 1200, useNativeDriver: true}),
    ).start();

    runAnalysis();
  }, []);

  const addLog = (msg: string) =>
    setLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50));

  const updateStage = (idx: number, status: ProcessingStage['status'], durationMs?: number) =>
    setStages(prev =>
      prev.map((s, i) => (i === idx ? {...s, status, durationMs} : s)),
    );

  const runAnalysis = async () => {
    try {
      addLog('Starting NeuroScan Guard pipeline...');

      for (let i = 0; i < STAGES.length; i++) {
        setCurrentIdx(i);
        updateStage(i, 'running');
        addLog(`Running: ${STAGES[i].label}`);

        Animated.timing(progressAnim, {
          toValue: (i + 1) / STAGES.length,
          duration: 500,
          useNativeDriver: false,
        }).start();

        await new Promise(r => setTimeout(r, 300 + Math.random() * 400));
      }

      addLog('Calling analysis API...');
      const result = await analyzeImage(imageBase64, imageUri);

      // Mark all done
      setStages(prev => prev.map(s => ({...s, status: 'done'})));
      setCurrentIdx(STAGES.length);
      addLog('Pipeline complete ✓');

      addScan(result);

      setTimeout(() => {
        navigation.replace('Results', {scanId: result.scanId, results: result});
      }, 900);
    } catch (err: any) {
      addLog(`Error: ${err.message}`);
      setStages(prev =>
        prev.map((s, i) =>
          s.status === 'running' ? {...s, status: 'error'} : s,
        ),
      );
    }
  };

  const progress = progressAnim.interpolate({
    inputRange: [0, 1], outputRange: ['0%', '100%'],
  });

  const spin = spinAnim.interpolate({
    inputRange: [0, 1], outputRange: ['0deg', '360deg'],
  });

  const completedCount = stages.filter(s => s.status === 'done').length;
  const pct = Math.round((completedCount / STAGES.length) * 100);

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <Text style={styles.title}>Analysing...</Text>
      <Text style={styles.subtitle}>Running {STAGES.length}-stage pipeline</Text>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, {width: progress}]}>
          <LinearGradient
            colors={['#00ffb4', '#00c8ff']}
            start={{x: 0, y: 0}} end={{x: 1, y: 0}}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
      <Text style={styles.progressPct}>{pct}%</Text>

      {/* Stage list */}
      <ScrollView style={styles.stageList} showsVerticalScrollIndicator={false}>
        {STAGES.map((stg, i) => {
          const st = stages[i];
          const isActive = st.status === 'running';
          const isDone   = st.status === 'done';
          return (
            <View key={i} style={[styles.stageRow, isActive && styles.stageRowActive]}>
              {/* Status icon */}
              {isActive ? (
                <Animated.View style={[styles.spinner, {transform: [{rotate: spin}]}]}>
                  <LinearGradient
                    colors={[stg.color, 'transparent']}
                    style={styles.spinnerGrad}
                  />
                </Animated.View>
              ) : (
                <View style={[
                  styles.stageCircle,
                  isDone && {backgroundColor: stg.color + '33', borderColor: stg.color},
                  st.status === 'pending' && styles.stagePending,
                ]}>
                  <Text style={styles.stageCircleText}>
                    {isDone ? '✓' : st.status === 'error' ? '✕' : String(i + 1)}
                  </Text>
                </View>
              )}

              <View style={styles.stageInfo}>
                <Text style={[
                  styles.stageName,
                  isDone && {color: '#e5e7eb'},
                  st.status === 'pending' && {color: '#374151'},
                ]}>{stg.label}</Text>
                {st.durationMs && (
                  <Text style={styles.stageDur}>{st.durationMs}ms</Text>
                )}
              </View>

              <View style={[styles.coTag, {backgroundColor: stg.color + '22'}]}>
                <Text style={[styles.coTagText, {color: stg.color}]}>{stg.co}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Live log */}
      <View style={styles.logBox}>
        <Text style={styles.logTitle}>Live log</Text>
        {log.slice(0, 5).map((l, i) => (
          <Text key={i} style={[styles.logLine, i === 0 && styles.logLineActive]}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#0a0a0f', paddingHorizontal: 20},
  title: {fontSize: 32, fontWeight: '900', color: '#f0f0f8', letterSpacing: -1, marginBottom: 6, marginTop: 20},
  subtitle: {fontSize: 14, color: '#6b7280', marginBottom: 24},
  progressTrack: {
    height: 6, backgroundColor: '#1f2937', borderRadius: 3,
    overflow: 'hidden', marginBottom: 8,
  },
  progressFill: {height: '100%', borderRadius: 3, overflow: 'hidden'},
  progressPct: {fontSize: 13, color: '#00ffb4', fontWeight: '700', textAlign: 'right', marginBottom: 20},
  stageList: {flex: 1, marginBottom: 12},
  stageRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0d1117', borderRadius: 12, padding: 12,
    marginBottom: 8, borderWidth: 1, borderColor: '#1f2937',
  },
  stageRowActive: {borderColor: '#00ffb455', backgroundColor: '#001a12'},
  spinner: {
    width: 32, height: 32, borderRadius: 16,
    borderWidth: 2, borderColor: '#00ffb4',
    borderTopColor: 'transparent', marginRight: 12, overflow: 'hidden',
  },
  spinnerGrad: {flex: 1},
  stageCircle: {
    width: 32, height: 32, borderRadius: 16,
    borderWidth: 1.5, borderColor: '#374151',
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  stagePending: {borderColor: '#1f2937'},
  stageCircleText: {color: '#6b7280', fontSize: 12, fontWeight: '700'},
  stageInfo: {flex: 1},
  stageName: {color: '#9ca3af', fontSize: 14, fontWeight: '600'},
  stageDur: {color: '#4b5563', fontSize: 12, marginTop: 2},
  coTag: {borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3},
  coTagText: {fontSize: 11, fontWeight: '700'},
  logBox: {
    backgroundColor: '#050508', borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: '#0d1117', marginBottom: 24,
    maxHeight: 120,
  },
  logTitle: {color: '#374151', fontSize: 11, fontWeight: '700', marginBottom: 6, letterSpacing: 1},
  logLine: {color: '#4b5563', fontSize: 11, fontFamily: 'monospace', marginBottom: 2},
  logLineActive: {color: '#00ffb4'},
});
