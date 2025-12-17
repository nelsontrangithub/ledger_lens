import { FontAwesome } from '@expo/vector-icons';
import { Asset } from 'expo-asset';
import * as Crypto from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { runOnJS } from 'react-native-reanimated';
import { Camera, useCameraDevice, useCameraPermission, useFrameProcessor } from 'react-native-vision-camera';
import { PhotoRecognizer } from 'react-native-vision-camera-ocr-plus';
import CameraOverlay from '../components/CameraOverlay';
import { db } from '../db/client';
import { transactions } from '../db/schema';
import { useCategories } from '../hooks/useData';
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
    const [isProcessing, setIsProcessing] = useState(false);
    const router = useRouter();
    const camera = useRef<Camera>(null);
    const { data: categories } = useCategories();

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

    const processReceipt = async (source: string) => {
        // Prevent multiple concurrent processing
        if (isProcessing) {
            console.log('Already processing a receipt, skipping...');
            return;
        }

        setIsProcessing(true);

        try {
            console.log('Processing receipt from:', source);

            // PhotoRecognizer handles URI normalization internally
            // (removes file:// on iOS, adds it on Android if needed)
            // Note: Don't specify orientation for static images - let ML Kit auto-detect
            const ocrResult = await PhotoRecognizer({
                uri: source,
            });

            console.log('OCR Result (full):', JSON.stringify(ocrResult, null, 2));
            console.log('OCR Result keys:', Object.keys(ocrResult || {}));
            console.log('resultText:', ocrResult?.resultText);
            console.log('blocks count:', ocrResult?.blocks?.length);

            // Log each block's text for debugging
            if (ocrResult?.blocks) {
                ocrResult.blocks.forEach((block: any, i: number) => {
                    console.log(`Block ${i}:`, block.blockText || block.text || JSON.stringify(block));
                });
            }

            // Extract the full text - the library returns { resultText, blocks }
            let ocrText = '';

            if (ocrResult?.resultText) {
                // Primary: use resultText which contains the full recognized text
                console.log('Using resultText');
                ocrText = ocrResult.resultText;
            } else if (ocrResult?.blocks && Array.isArray(ocrResult.blocks)) {
                // Fallback: concatenate block text
                console.log('Concatenating blocks:', ocrResult.blocks.length);
                ocrText = ocrResult.blocks.map((block: any) => block.blockText || block.text).join('\n');
            }

            console.log('Extracted OCR Text:', ocrText);

            if (!ocrText || ocrText.trim().length === 0) {
                Alert.alert(
                    "No Text Found",
                    "Could not detect any text in the image. Please try:\n• Better lighting\n• A clearer photo\n• Positioning the receipt flat"
                );
                return;
            }

            // Parse the OCR text to extract structured data
            const parsed = parseReceipt(ocrText);

            if (!parsed.price) {
                Alert.alert("Scan Failed", "Could not detect a price on the receipt. Please try again.");
                return;
            }

            // Generate UUID for transaction
            const transactionId = Crypto.randomUUID();

            // Get default category (Meals) or first available category
            const defaultCategory = categories?.find(c => c.name === 'Meals') || categories?.[0];

            if (!defaultCategory) {
                Alert.alert("Error", "No categories available. Please restart the app.");
                return;
            }

            // Prepare transaction data
            const newTransaction = {
                id: transactionId,
                amountCents: Math.round((parsed.price || 0) * 100), // Convert to cents
                currencyIso: 'USD',
                merchantRaw: parsed.merchant || 'Unknown Merchant',
                merchantClean: parsed.merchant || 'Unknown Merchant',
                date: parsed.date || new Date().toISOString(),
                categoryId: defaultCategory.id,
                receiptUri: source, // Store the image path
                isVerified: false, // User hasn't manually verified yet
                createdAt: new Date(),
            };

            console.log('Saving transaction:', newTransaction);

            // Insert into database
            await db.insert(transactions).values(newTransaction);

            console.log('Transaction saved successfully!');

            // Show success message
            Alert.alert(
                "Receipt Saved!",
                `${parsed.merchant || 'Unknown Merchant'}\nAmount: $${parsed.price?.toFixed(2)}\nCategory: ${defaultCategory.name}`,
                [
                    {
                        text: "OK",
                        onPress: () => {
                            // Navigate to dashboard to see the new transaction
                            router.push('/(tabs)/dashboard');
                        }
                    }
                ]
            );

        } catch (error) {
            console.error('Error processing receipt:', error);
            Alert.alert(
                "Error",
                `Failed to process receipt. Please try again.\n\nError: ${error instanceof Error ? error.message : 'Unknown error'}`,
                [{ text: "OK" }]
            );
        } finally {
            setIsProcessing(false);
        }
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
            console.log('Opening image picker...');

            // Request media library permissions
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            console.log('Media library permission status:', status);

            if (status !== 'granted') {
                Alert.alert('Permission Required', 'We need access to your photo library to select receipts.');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: false,
                quality: 1,
            });

            console.log('Image picker result:', JSON.stringify(result, null, 2));

            if (!result.canceled) {
                console.log('Image selected:', result.assets[0].uri);
                processReceipt(result.assets[0].uri);
            } else {
                console.log('Image picker was canceled');
            }
        } catch (e) {
            console.error('Error in pickImage:', e);
            Alert.alert("Error", "Failed to pick image");
        }
    };

    useEffect(() => {
        if (!hasPermission) {
            requestPermission();
        }
    }, [hasPermission, requestPermission]);

    console.log("hasPermission", hasPermission);
    console.log("device", device);
    console.log("camera", camera);
    console.log("isProcessing", isProcessing);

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
            <View style={styles.container} pointerEvents="box-none">
                <Text style={styles.text}>Camera not available (Simulator)</Text>
                <TouchableOpacity
                    style={styles.button}
                    onPress={async () => {
                        console.log('Test OCR button pressed - using bundled test image');
                        try {
                            // Load bundled asset and download to local filesystem
                            // Using JPEG for better ML Kit compatibility
                            const asset = Asset.fromModule(require('../assets/test-images/receipt-test.jpg'));
                            await asset.downloadAsync();
                            console.log('Test image downloaded:', asset.localUri);

                            if (asset.localUri) {
                                processReceipt(asset.localUri);
                            } else {
                                Alert.alert('Error', 'Could not download image to local filesystem');
                            }
                        } catch (e) {
                            console.error('Test image error:', e);
                            Alert.alert('Test Image Not Found', 'Error loading test image: ' + (e instanceof Error ? e.message : 'Unknown'));
                        }
                    }}
                    activeOpacity={0.7}
                >
                    <Text style={styles.buttonText}>Test OCR (Bundled)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => {
                        console.log('Pick from Gallery button pressed');
                        pickImage();
                    }}
                    style={[styles.button, { marginTop: 20, backgroundColor: '#4B5563' }]}
                    activeOpacity={0.7}
                >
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

            {/* Processing Overlay */}
            {isProcessing && (
                <View style={styles.processingOverlay}>
                    <View style={styles.processingCard}>
                        <ActivityIndicator size="large" color="#3B82F6" />
                        <Text style={styles.processingText}>Reading receipt...</Text>
                    </View>
                </View>
            )}

            <View style={styles.controls}>
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={pickImage}
                    disabled={isProcessing}
                >
                    <FontAwesome name="picture-o" size={24} color={isProcessing ? "#666" : "white"} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.captureButton}
                    onPress={takePhoto}
                    disabled={isProcessing}
                >
                    <View style={[styles.captureInner, isProcessing && { backgroundColor: '#666' }]} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => setTorch(t => t === 'off' ? 'on' : 'off')}
                    disabled={isProcessing}
                >
                    <FontAwesome name={torch === 'on' ? "flash" : "flash"} size={24} color={isProcessing ? "#666" : torch === 'on' ? "#F59E0B" : "white"} />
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
    },
    processingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    processingCard: {
        backgroundColor: 'white',
        padding: 30,
        borderRadius: 15,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    processingText: {
        marginTop: 15,
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    }
});
