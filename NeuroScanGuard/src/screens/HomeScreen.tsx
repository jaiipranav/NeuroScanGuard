import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  Image,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {RootStackParamList} from '../App';
import {useScanHistory} from '@hooks/useScanHistory';

type Nav = StackNavigationProp<RootStackParamList, 'Home'>;

const {width} = Dimensions.get('window');

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const {history} = useScanHistory();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {toValue: 1, duration: 800, useNativeDriver: true}),
      Animated.timing(slideAnim, {toValue: 0, duration: 700, useNativeDriver: true}),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {toValue: 1.08, duration: 1800, useNativeDriver: true}),
        Animated.timing(pulseAnim, {toValue: 1, duration: 1800, useNativeDriver: true}),
      ]),
    ).start();
  }, []);

  const stats = [
    {label: 'Scans Run', value: history.length.toString()},
    {label: 'Detection Rate', value: '94.2%'},
    {label: 'Avg. Process Time', value: '3.4s'},
  ];

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Background grid pattern */}
      <View style={styles.gridOverlay} pointerEvents="none" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <Animated.View style={[styles.header, {opacity: fadeAnim, transform: [{translateY: slideAnim}]}]}>
          <View style={styles.badge}>
            <View style={styles.badgeDot} />
            <Text style={styles.badgeText}>NEUROSCAN GUARD v1.0</Text>
          </View>
          <Text style={styles.title}>Brain Tumor{'\n'}Detection</Text>
          <Text style={styles.subtitle}>
            Spatial filtering · Frequency analysis · Morphological segmentation
          </Text>
        </Animated.View>

        {/* Pulse orb */}
        <Animated.View style={[styles.orbContainer, {transform: [{scale: pulseAnim}]}]}>
          <LinearGradient
            colors={['rgba(0,255,180,0.15)', 'rgba(0,180,255,0.08)', 'transparent']}
            style={styles.orb}
          />
          <View style={styles.orbInner}>
            <Text style={styles.orbIcon}>🧠</Text>
            <Text style={styles.orbLabel}>AI Ready</Text>
          </View>
        </Animated.View>

        {/* Stats row */}
        <Animated.View style={[styles.statsRow, {opacity: fadeAnim}]}>
          {stats.map((s, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Primary CTA */}
        <TouchableOpacity
          style={styles.ctaWrapper}
          onPress={() => navigation.navigate('Scan')}
          activeOpacity={0.85}>
          <LinearGradient
            colors={['#00ffb4', '#00c8ff']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.ctaButton}>
            <Text style={styles.ctaText}>+ New Scan</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* History preview */}
        {history.length > 0 && (
          <View style={styles.historySection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Scans</Text>
              <TouchableOpacity onPress={() => navigation.navigate('History')}>
                <Text style={styles.seeAll}>See all →</Text>
              </TouchableOpacity>
            </View>
            {history.slice(0, 3).map((scan, i) => (
              <TouchableOpacity
                key={scan.scanId}
                style={styles.historyCard}
                onPress={() => navigation.navigate('Results', {scanId: scan.scanId, results: scan})}>
                <View style={[styles.riskDot, {backgroundColor: riskColor(scan.riskLevel)}]} />
                <View style={styles.historyInfo}>
                  <Text style={styles.historyDiagnosis} numberOfLines={1}>{scan.diagnosis}</Text>
                  <Text style={styles.historyDate}>{formatDate(scan.timestamp)}</Text>
                </View>
                <Text style={styles.historyConf}>{(scan.confidence * 100).toFixed(0)}%</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Pipeline info cards */}
        <View style={styles.pipelineSection}>
          <Text style={styles.sectionTitle}>Processing Pipeline</Text>
          {PIPELINE_STEPS.map((step, i) => (
            <View key={i} style={styles.pipelineCard}>
              <Text style={styles.pipelineNum}>{String(i + 1).padStart(2, '0')}</Text>
              <View style={styles.pipelineInfo}>
                <Text style={styles.pipelineName}>{step.name}</Text>
                <Text style={styles.pipelineDesc}>{step.desc}</Text>
              </View>
              <View style={[styles.pipelineTag, {backgroundColor: step.color + '22'}]}>
                <Text style={[styles.pipelineTagText, {color: step.color}]}>{step.co}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const PIPELINE_STEPS = [
  {name: 'Sampling & Quantization', desc: 'Nyquist-compliant digitization', co: 'CO1', color: '#00ffb4'},
  {name: 'Spatial Enhancement', desc: 'Histogram EQ, sharpening filters', co: 'CO2', color: '#00c8ff'},
  {name: 'Frequency Analysis', desc: '2D-FFT, Wiener & homomorphic filter', co: 'CO3', color: '#a78bfa'},
  {name: 'Tumor Segmentation', desc: 'Otsu + region growing + edges', co: 'CO4', color: '#fb923c'},
  {name: 'Morphological Refinement', desc: 'Erosion, dilation, open, close', co: 'CO5', color: '#f472b6'},
  {name: 'Adaptive Compression', desc: 'ROI-aware Huffman + JPEG coding', co: 'Unit 3', color: '#facc15'},
];

const riskColor = (r: string) =>
  r === 'high' ? '#ef4444' : r === 'medium' ? '#f97316' : '#22c55e';

const formatDate = (ts: string) => {
  const d = new Date(ts);
  return d.toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'});
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#0a0a0f'},
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.04,
    backgroundColor: 'transparent',
  },
  scroll: {paddingHorizontal: 20, paddingBottom: 40},
  header: {marginTop: 24, marginBottom: 8},
  badge: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 16,
    backgroundColor: '#00ffb422', borderRadius: 20, alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 6,
  },
  badgeDot: {width: 6, height: 6, borderRadius: 3, backgroundColor: '#00ffb4', marginRight: 8},
  badgeText: {color: '#00ffb4', fontSize: 11, fontWeight: '700', letterSpacing: 1.5},
  title: {
    fontSize: 44, fontWeight: '900', color: '#f0f0f8', lineHeight: 50,
    letterSpacing: -1.5, marginBottom: 12,
  },
  subtitle: {fontSize: 13, color: '#6b7280', lineHeight: 20},
  orbContainer: {alignItems: 'center', marginVertical: 28},
  orb: {
    width: 180, height: 180, borderRadius: 90,
    alignItems: 'center', justifyContent: 'center',
    position: 'absolute',
  },
  orbInner: {
    width: 180, height: 180, borderRadius: 90,
    borderWidth: 1, borderColor: '#00ffb433',
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#0d1117',
  },
  orbIcon: {fontSize: 56},
  orbLabel: {color: '#00ffb4', fontSize: 12, fontWeight: '600', marginTop: 8, letterSpacing: 1},
  statsRow: {flexDirection: 'row', gap: 10, marginBottom: 28},
  statCard: {
    flex: 1, backgroundColor: '#111827', borderRadius: 14,
    padding: 14, borderWidth: 1, borderColor: '#1f2937',
    alignItems: 'center',
  },
  statValue: {fontSize: 22, fontWeight: '800', color: '#f0f0f8'},
  statLabel: {fontSize: 11, color: '#6b7280', marginTop: 4, textAlign: 'center'},
  ctaWrapper: {marginBottom: 32},
  ctaButton: {borderRadius: 18, paddingVertical: 18, alignItems: 'center'},
  ctaText: {fontSize: 17, fontWeight: '800', color: '#0a0a0f', letterSpacing: 0.5},
  historySection: {marginBottom: 32},
  sectionHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14},
  sectionTitle: {fontSize: 16, fontWeight: '700', color: '#f0f0f8'},
  seeAll: {fontSize: 13, color: '#00ffb4'},
  historyCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#111827', borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: '#1f2937',
  },
  riskDot: {width: 10, height: 10, borderRadius: 5, marginRight: 14},
  historyInfo: {flex: 1},
  historyDiagnosis: {color: '#e5e7eb', fontSize: 14, fontWeight: '600'},
  historyDate: {color: '#6b7280', fontSize: 12, marginTop: 2},
  historyConf: {color: '#00ffb4', fontSize: 14, fontWeight: '700'},
  pipelineSection: {marginBottom: 20},
  pipelineCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0d1117', borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: '#1f2937',
  },
  pipelineNum: {fontSize: 20, fontWeight: '900', color: '#1f2937', width: 36},
  pipelineInfo: {flex: 1, marginRight: 10},
  pipelineName: {fontSize: 14, fontWeight: '700', color: '#e5e7eb'},
  pipelineDesc: {fontSize: 12, color: '#6b7280', marginTop: 2},
  pipelineTag: {borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4},
  pipelineTagText: {fontSize: 11, fontWeight: '700'},
});
