import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { runOnJS } from 'react-native-reanimated';
import { Camera, useCameraDevice, useCameraPermission, useFrameProcessor } from 'react-native-vision-camera';
import CameraOverlay from '../components/CameraOverlay';
import { parseReceipt } from '../utils/receiptParser';

// Mock OCR function (simulated)
function scanTextMock(): string | null {
    'worklet';
    // Simulate random detection
    const detected = Math.random() > 0.95;
    if (detected) {
        return "TOTAL\n$45.50\nMERCHANT INC";
    }
    return null;
}

export default function ScannerScreen() {
    const { hasPermission, requestPermission } = useCameraPermission();
    const device = useCameraDevice('back');
    const [torch, setTorch] = useState<'off' | 'on'>('off');
    const [isDetected, setIsDetected] = useState(false);
    const router = useRouter();
    const camera = useRef<Camera>(null);

    const onTextDetected = useCallback((text: string) => {
        setIsDetected(true);
        // Auto-hide indicator after 1s if no more text
        setTimeout(() => setIsDetected(false), 500);
    }, []);

    const frameProcessor = useFrameProcessor((frame) => {
        'worklet';
        // Run at ~5FPS by skipping frames if needed, or rely on frameProcessorFps (if available in v3/v4)
        // v4 runs indiscriminately, so we can throttle logic.
        // For this mock, we just run every frame but low probability.
        const text = scanTextMock();
        if (text) {
            runOnJS(onTextDetected)(text);
        }
    }, [onTextDetected]);

    const processReceipt = (source: string) => {
        // Simulate parsing a receipt
        // In real app, we would process the image source (OCR)
        const parsed = parseReceipt("Mock OCR Text\nDATE 12/12/2024\nTOTAL $123.45");
        Alert.alert("Receipt Scanned", `Merchant: ${parsed.merchant}\nTotal: $${parsed.price}`);
    }

    const takePhoto = async () => {
        if (camera.current) {
            try {
                const photo = await camera.current.takePhoto();
                processReceipt(photo.path);
            } catch (e) {
                console.error(e);
                Alert.alert("Error", "Failed to take photo");
            }
        } else {
            // Simulator fallback
            processReceipt("simulator-mock");
        }
    };

    const pickImage = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                quality: 1,
            });

            if (!result.canceled) {
                processReceipt(result.assets[0].uri);
            }
        } catch (e) {
            console.error(e);
            Alert.alert("Error", "Failed to pick image");
        }
    };

    useEffect(() => {
        if (!hasPermission) {
            requestPermission();
        }
    }, [hasPermission, requestPermission]);

    if (!hasPermission) {
        return (
            <View style={styles.container}>
                <Text style={styles.text}>Camera permission is required to scan receipts.</Text>
                <TouchableOpacity onPress={requestPermission} style={styles.button}>
                    <Text style={styles.buttonText}>Grant Permission</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={pickImage} style={[styles.button, { marginTop: 20, backgroundColor: '#4B5563' }]}>
                    <Text style={styles.buttonText}>Pick from Gallery</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!device) {
        return (
            <View style={styles.container}>
                <Text style={styles.text}>Camera not available (Simulator)</Text>
                <TouchableOpacity style={styles.button} onPress={takePhoto}>
                    <Text style={styles.buttonText}>Simulate Scan</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={pickImage} style={[styles.button, { marginTop: 20, backgroundColor: '#4B5563' }]}>
                    <Text style={styles.buttonText}>Pick from Gallery</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Camera
                ref={camera}
                style={StyleSheet.absoluteFill}
                device={device}
                isActive={true}
                torch={torch}
                frameProcessor={frameProcessor}
                photo={true}
            />

            <CameraOverlay isDetected={isDetected} />

            <View style={styles.controls}>
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={pickImage}
                >
                    <FontAwesome name="picture-o" size={24} color="white" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.captureButton} onPress={takePhoto}>
                    <View style={styles.captureInner} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => setTorch(t => t === 'off' ? 'on' : 'off')}
                >
                    <FontAwesome name={torch === 'on' ? "flash" : "flash"} size={24} color={torch === 'on' ? "#F59E0B" : "white"} />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        color: 'white',
        marginBottom: 20,
    },
    button: {
        backgroundColor: '#3B82F6',
        padding: 10,
        borderRadius: 5,
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    controls: {
        position: 'absolute',
        bottom: 50,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    iconButton: {
        padding: 10,
    },
    captureButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    captureInner: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'white',
    }
});
