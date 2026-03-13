import React, {useState, useRef} from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Alert, ActivityIndicator, Image, Dimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {launchImageLibrary, launchCamera, ImagePickerResponse} from 'react-native-image-picker';
import DocumentPicker from 'react-native-document-picker';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import RNFS from 'react-native-fs';
import {RootStackParamList} from '../App';

type Nav = StackNavigationProp<RootStackParamList, 'Scan'>;
const {width, height} = Dimensions.get('window');

export default function ScanScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const handleImagePicked = async (uri: string) => {
    setSelectedImage(uri);
    Animated.timing(fadeAnim, {toValue: 1, duration: 400, useNativeDriver: true}).start();
  };

  const openGallery = () => {
    launchImageLibrary(
      {mediaType: 'photo', quality: 1, includeBase64: true, selectionLimit: 1},
      (response: ImagePickerResponse) => {
        if (response.assets?.[0]?.uri) {
          handleImagePicked(response.assets[0].uri);
        }
      },
    );
  };

  const openCamera = () => {
    launchCamera(
      {mediaType: 'photo', quality: 1, includeBase64: true},
      (response: ImagePickerResponse) => {
        if (response.assets?.[0]?.uri) {
          handleImagePicked(response.assets[0].uri);
        }
      },
    );
  };

  const openDICOM = async () => {
    try {
      const res = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.allFiles],
        copyTo: 'documentDirectory',
      });
      if (res.fileCopyUri) {
        handleImagePicked(res.fileCopyUri);
      }
    } catch (e) {
      if (!DocumentPicker.isCancel(e)) Alert.alert('Error', 'Could not open file');
    }
  };

  const startProcessing = async () => {
    if (!selectedImage) return;
    setLoading(true);
    try {
      const base64 = await RNFS.readFile(selectedImage, 'base64');
      navigation.navigate('Processing', {imageUri: selectedImage, imageBase64: base64});
    } catch (e) {
      Alert.alert('Error', 'Failed to read image file.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Back */}
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Load MRI Scan</Text>
      <Text style={styles.subtitle}>
        Upload a brain MRI image — JPEG, PNG, or DICOM
      </Text>

      {/* Image preview area */}
      <View style={styles.previewArea}>
        {selectedImage ? (
          <Animated.View style={[styles.previewWrapper, {opacity: fadeAnim}]}>
            <Image source={{uri: selectedImage}} style={styles.preview} resizeMode="contain" />
            <LinearGradient
              colors={['transparent', '#0a0a0f']}
              style={styles.previewGradient}
            />
            <TouchableOpacity
              style={styles.changeBtn}
              onPress={() => setSelectedImage(null)}>
              <Text style={styles.changeBtnText}>Change image</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderIcon}>🧠</Text>
            <Text style={styles.placeholderText}>No image selected</Text>
            <Text style={styles.placeholderSub}>Supports JPEG · PNG · DICOM</Text>
          </View>
        )}
      </View>

      {/* Source pickers */}
      {!selectedImage && (
        <View style={styles.pickerGrid}>
          <TouchableOpacity style={styles.pickerCard} onPress={openGallery} activeOpacity={0.8}>
            <Text style={styles.pickerIcon}>🖼️</Text>
            <Text style={styles.pickerLabel}>Gallery</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pickerCard} onPress={openCamera} activeOpacity={0.8}>
            <Text style={styles.pickerIcon}>📷</Text>
            <Text style={styles.pickerLabel}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pickerCard} onPress={openDICOM} activeOpacity={0.8}>
            <Text style={styles.pickerIcon}>📁</Text>
            <Text style={styles.pickerLabel}>DICOM File</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Process CTA */}
      {selectedImage && (
        <TouchableOpacity
          style={styles.processBtn}
          onPress={startProcessing}
          disabled={loading}
          activeOpacity={0.85}>
          <LinearGradient
            colors={['#00ffb4', '#00c8ff']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.processBtnGradient}>
            {loading ? (
              <ActivityIndicator color="#0a0a0f" />
            ) : (
              <Text style={styles.processBtnText}>Analyse Scan →</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Info note */}
      <View style={styles.infoBox}>
        <Text style={styles.infoIcon}>🔒</Text>
        <Text style={styles.infoText}>
          Images are processed locally via on-device Python backend. Nothing is uploaded to external servers.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#0a0a0f', paddingHorizontal: 20},
  back: {marginTop: 8, marginBottom: 20},
  backText: {color: '#00ffb4', fontSize: 15, fontWeight: '600'},
  title: {fontSize: 32, fontWeight: '900', color: '#f0f0f8', letterSpacing: -1, marginBottom: 8},
  subtitle: {fontSize: 14, color: '#6b7280', marginBottom: 28, lineHeight: 20},
  previewArea: {
    height: 260, borderRadius: 20, overflow: 'hidden',
    backgroundColor: '#0d1117', borderWidth: 1, borderColor: '#1f2937',
    marginBottom: 24, alignItems: 'center', justifyContent: 'center',
  },
  previewWrapper: {width: '100%', height: '100%'},
  preview: {width: '100%', height: '100%'},
  previewGradient: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
  },
  changeBtn: {
    position: 'absolute', bottom: 12, right: 12,
    backgroundColor: '#1f2937cc', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 6,
  },
  changeBtnText: {color: '#e5e7eb', fontSize: 13, fontWeight: '600'},
  placeholder: {alignItems: 'center'},
  placeholderIcon: {fontSize: 48, marginBottom: 12},
  placeholderText: {color: '#4b5563', fontSize: 16, fontWeight: '600'},
  placeholderSub: {color: '#374151', fontSize: 13, marginTop: 4},
  pickerGrid: {flexDirection: 'row', gap: 12, marginBottom: 28},
  pickerCard: {
    flex: 1, backgroundColor: '#111827', borderRadius: 16,
    paddingVertical: 24, alignItems: 'center',
    borderWidth: 1, borderColor: '#1f2937',
  },
  pickerIcon: {fontSize: 28, marginBottom: 8},
  pickerLabel: {color: '#e5e7eb', fontSize: 13, fontWeight: '600'},
  processBtn: {marginBottom: 20},
  processBtnGradient: {borderRadius: 18, paddingVertical: 18, alignItems: 'center'},
  processBtnText: {fontSize: 17, fontWeight: '800', color: '#0a0a0f'},
  infoBox: {
    flexDirection: 'row', backgroundColor: '#0d1117',
    borderRadius: 14, padding: 14, alignItems: 'flex-start',
    borderWidth: 1, borderColor: '#1f2937',
  },
  infoIcon: {fontSize: 16, marginRight: 10, marginTop: 1},
  infoText: {flex: 1, color: '#6b7280', fontSize: 13, lineHeight: 19},
});
