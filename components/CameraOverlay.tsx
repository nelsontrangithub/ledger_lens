import React from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import Svg, { Defs, Mask, Rect } from 'react-native-svg';

const { width, height } = Dimensions.get('window');
const VIEWPORT_WIDTH = width * 0.8;
const VIEWPORT_HEIGHT = height * 0.4;

export default function CameraOverlay({ isDetected }: { isDetected: boolean }) {
    return (
        <Svg height="100%" width="100%" style={styles.overlay}>
            <Defs>
                <Mask id="mask">
                    <Rect x="0" y="0" width={width} height={height} fill="white" />
                    <Rect
                        x={(width - VIEWPORT_WIDTH) / 2}
                        y={(height - VIEWPORT_HEIGHT) / 2}
                        width={VIEWPORT_WIDTH}
                        height={VIEWPORT_HEIGHT}
                        fill="black"
                    />
                </Mask>
            </Defs>
            <Rect
                x="0"
                y="0"
                width={width}
                height={height}
                fill="rgba(0,0,0,0.6)"
                mask="url(#mask)"
            />
            {/* Border for viewport */}
            <Rect
                x={(width - VIEWPORT_WIDTH) / 2}
                y={(height - VIEWPORT_HEIGHT) / 2}
                width={VIEWPORT_WIDTH}
                height={VIEWPORT_HEIGHT}
                fill="transparent"
                stroke={isDetected ? "#10B981" : "white"}
                strokeWidth={isDetected ? 4 : 2}
                rx={20}
            />
        </Svg>
    );
}

const styles = StyleSheet.create({
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
});
