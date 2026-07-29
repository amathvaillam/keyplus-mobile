import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface WebQRScannerProps {
  onBarcodeScanned?: (result: { data: string }) => void;
  style?: any;
}

/**
 * Web-based QR code scanner using getUserMedia + jsQR
 * Provides the same callback interface as expo-camera's CameraView.onBarcodeScanned
 */
export const WebQRScanner: React.FC<WebQRScannerProps> = ({ onBarcodeScanned, style }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const stopCamera = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const scanQRCode = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !onBarcodeScanned) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx || video.readyState !== video.HAVE_ENOUGH_DATA) {
      animationRef.current = requestAnimationFrame(scanQRCode);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      // Dynamic import of jsQR
      const jsQR = (window as any).__jsQR;
      if (jsQR) {
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });
        if (code && code.data) {
          onBarcodeScanned({ data: code.data });
          return; // Stop scanning after successful read
        }
      }
    } catch (e) {
      // Ignore scan errors, keep trying
    }

    animationRef.current = requestAnimationFrame(scanQRCode);
  }, [onBarcodeScanned]);

  useEffect(() => {
    let mounted = true;

    const startCamera = async () => {
      try {
        // Load jsQR library dynamically
        if (!(window as any).__jsQR) {
          const jsQRModule = await import('jsqr');
          (window as any).__jsQR = jsQRModule.default || jsQRModule;
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });

        if (!mounted) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true');
          await videoRef.current.play();
          setIsReady(true);
          animationRef.current = requestAnimationFrame(scanQRCode);
        }
      } catch (err: any) {
        if (mounted) {
          if (err.name === 'NotAllowedError') {
            setError('Accès caméra refusé. Autorisez la caméra dans les paramètres du navigateur.');
          } else if (err.name === 'NotFoundError') {
            setError('Aucune caméra détectée sur cet appareil.');
          } else {
            setError(`Erreur caméra: ${err.message}`);
          }
        }
      }
    };

    startCamera();

    return () => {
      mounted = false;
      stopCamera();
    };
  }, [scanQRCode, stopCamera]);

  if (error) {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              setError(null);
              stopCamera();
              // Re-trigger by remounting
              setIsReady(false);
            }}
          >
            <Text style={styles.retryText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {/* @ts-ignore - web-only elements */}
      <video
        ref={videoRef as any}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover' as any,
        }}
        playsInline
        muted
      />
      {/* Hidden canvas for QR processing */}
      {/* @ts-ignore */}
      <canvas ref={canvasRef as any} style={{ display: 'none' }} />
      {!isReady && (
        <View style={styles.loadingOverlay}>
          <Text style={styles.loadingText}>Activation de la caméra...</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    overflow: 'hidden',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#FF4444',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#00F5FF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#0A0E27',
    fontWeight: '700',
    fontSize: 14,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  loadingText: {
    color: '#00F5FF',
    fontSize: 14,
    fontWeight: '600',
  },
});
