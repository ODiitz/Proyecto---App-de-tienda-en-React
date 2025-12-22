import React from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Stop,
  Rect,
} from 'react-native-svg';

const { width, height } = Dimensions.get('window');

export default function VectorBackground() {
  return (
    <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
      <Defs>
        <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#4facfe" />
          <Stop offset="100%" stopColor="#00f2fe" />
        </LinearGradient>
      </Defs>

      <Rect width="100%" height="100%" fill="url(#grad)" />

      <Circle cx={80} cy={100} r={120} fill="#ffffff" opacity="0.15" />
      <Circle cx={width - 40} cy={260} r={100} fill="#ffffff" opacity="0.12" />
      <Circle cx={width / 2} cy={height - 50} r={150} fill="#ffffff" opacity="0.08" />
    </Svg>
  );
}
