import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {RootStackParamList, ScanResult} from '../App';
import {useScanHistory} from '@hooks/useScanHistory';

type Nav = StackNavigationProp<RootStackParamList, 'History'>;

export default function HistoryScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const {history, clearHistory} = useScanHistory();

  const riskColor = (r: string) =>
    r === 'high' ? '#ef4444' : r === 'medium' ? '#f97316' : '#22c55e';

  const confirmClear = () => {
    Alert.alert('Clear History', 'Delete all scan records?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Delete', style: 'destructive', onPress: clearHistory},
    ]);
  };

  const renderItem = ({item}: {item: ScanResult}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Results', {scanId: item.scanId, results: item})}
      activeOpacity={0.8}>
      <View style={[styles.riskBar, {backgroundColor: riskColor(item.riskLevel)}]} />
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.cardDiagnosis} numberOfLines={1}>{item.diagnosis}</Text>
          <Text style={[styles.cardConf, {color: riskColor(item.riskLevel)}]}>
            {(item.confidence * 100).toFixed(0)}%
          </Text>
        </View>
        <View style={styles.cardMeta}>
          <Text style={styles.metaChip}>{item.riskLevel.toUpperCase()} RISK</Text>
          <Text style={styles.metaSep}>·</Text>
          <Text style={styles.metaDate}>
            {new Date(item.timestamp).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </Text>
          <Text style={styles.metaSep}>·</Text>
          <Text style={styles.metaComp}>{item.compressionStats.ratio.toFixed(1)}× compressed</Text>
        </View>
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Scan History</Text>
        {history.length > 0 && (
          <TouchableOpacity onPress={confirmClear}>
            <Text style={styles.clearBtn}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {history.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🧠</Text>
          <Text style={styles.emptyText}>No scans yet</Text>
          <Text style={styles.emptySub}>Run your first analysis to see it here</Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => navigation.navigate('Scan')}>
            <Text style={styles.emptyBtnText}>+ New Scan</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={item => item.scanId}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#0a0a0f'},
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
  },
  back: {color: '#00ffb4', fontSize: 15, fontWeight: '600', marginRight: 16},
  title: {flex: 1, fontSize: 22, fontWeight: '900', color: '#f0f0f8'},
  clearBtn: {color: '#ef4444', fontSize: 14, fontWeight: '600'},
  list: {paddingHorizontal: 20, paddingBottom: 40},
  card: {
    flexDirection: 'row', backgroundColor: '#0d1117',
    borderRadius: 14, marginBottom: 10, overflow: 'hidden',
    borderWidth: 1, borderColor: '#1f2937', alignItems: 'center',
  },
  riskBar: {width: 4, alignSelf: 'stretch'},
  cardBody: {flex: 1, padding: 14},
  cardTop: {flexDirection: 'row', alignItems: 'center', marginBottom: 6},
  cardDiagnosis: {flex: 1, color: '#e5e7eb', fontSize: 15, fontWeight: '600'},
  cardConf: {fontSize: 20, fontWeight: '900'},
  cardMeta: {flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap'},
  metaChip: {color: '#6b7280', fontSize: 11, fontWeight: '700'},
  metaSep: {color: '#374151', marginHorizontal: 6, fontSize: 11},
  metaDate: {color: '#6b7280', fontSize: 11},
  metaComp: {color: '#4b5563', fontSize: 11},
  arrow: {color: '#374151', fontSize: 22, paddingRight: 14},
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80},
  emptyIcon: {fontSize: 56, marginBottom: 16},
  emptyText: {color: '#4b5563', fontSize: 20, fontWeight: '700', marginBottom: 6},
  emptySub: {color: '#374151', fontSize: 14, marginBottom: 28},
  emptyBtn: {
    backgroundColor: '#00ffb4', borderRadius: 16,
    paddingVertical: 14, paddingHorizontal: 32,
  },
  emptyBtnText: {color: '#0a0a0f', fontSize: 15, fontWeight: '800'},
});
