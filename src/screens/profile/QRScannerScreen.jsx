import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { parseQRPayload } from '../../utils/qrHelper';

export default function QRScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [result, setResult] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const showResult = (data) => {
    setResult(data);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const handleBarCodeScanned = ({ data }) => {
    if (scanned) return;
    setScanned(true);
    const payload = parseQRPayload(data);
    if (payload && payload.bookingId) {
      showResult({ valid: true, payload });
    } else {
      showResult({ valid: false, raw: data });
    }
  };

  const handleReset = () => {
    setScanned(false);
    setResult(null);
    fadeAnim.setValue(0);
  };

  if (!permission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.text}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.text}>Camera access is required to scan QR tickets.</Text>
        <TouchableOpacity style={styles.btn} onPress={requestPermission}>
          <Text style={styles.btnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>QR Scanner</Text>
      <Text style={styles.subtitle}>Scan a Ticketly QR code to validate entry</Text>

      {!scanned ? (
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            onBarcodeScanned={handleBarCodeScanned}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          />
          <View style={styles.overlay}>
            <View style={styles.scanFrame} />
          </View>
        </View>
      ) : (
        <Animated.View style={[styles.resultCard, { opacity: fadeAnim }]}>
          {result?.valid ? (
            <>
              <Text style={styles.validIcon}>✅</Text>
              <Text style={styles.validText}>Valid Ticket</Text>
              <View style={styles.payloadRow}>
                <Text style={styles.payloadLabel}>Booking ID</Text>
                <Text style={styles.payloadValue}>{result.payload.bookingId}</Text>
              </View>
              <View style={styles.payloadRow}>
                <Text style={styles.payloadLabel}>Seats</Text>
                <Text style={styles.payloadValue}>{result.payload.seats?.join(', ')}</Text>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.invalidIcon}>❌</Text>
              <Text style={styles.invalidText}>Invalid QR Code</Text>
              <Text style={styles.rawText}>{result?.raw}</Text>
            </>
          )}
          <TouchableOpacity style={styles.btn} onPress={handleReset}>
            <Text style={styles.btnText}>Scan Another</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F1A', padding: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F0F1A', padding: 24 },
  heading: { color: '#F1F5F9', fontSize: 24, fontWeight: '800', marginBottom: 6 },
  subtitle: { color: '#94A3B8', fontSize: 14, marginBottom: 24 },
  text: { color: '#94A3B8', fontSize: 15, textAlign: 'center', marginBottom: 20 },
  cameraContainer: { flex: 1, borderRadius: 20, overflow: 'hidden', position: 'relative' },
  camera: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: 220,
    height: 220,
    borderWidth: 3,
    borderColor: '#7C3AED',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  resultCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#374151',
    marginTop: 20,
  },
  validIcon: { fontSize: 56, marginBottom: 12 },
  validText: { color: '#34D399', fontSize: 22, fontWeight: '800', marginBottom: 20 },
  invalidIcon: { fontSize: 56, marginBottom: 12 },
  invalidText: { color: '#F87171', fontSize: 22, fontWeight: '800', marginBottom: 12 },
  rawText: { color: '#6B7280', fontSize: 13, marginBottom: 20 },
  payloadRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 10 },
  payloadLabel: { color: '#94A3B8', fontSize: 14 },
  payloadValue: { color: '#F1F5F9', fontSize: 14, fontWeight: '600' },
  btn: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 20,
  },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});
