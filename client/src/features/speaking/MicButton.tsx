import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../components/ui';
import { colors } from '../../theme';

/** Large microphone button that pulses while listening. */
export function MicButton({ listening, onPress, label, disabled = false, size = 84 }: {
  listening: boolean; onPress: () => void; label: string; disabled?: boolean; size?: number;
}) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!listening) { pulse.stopAnimation(); pulse.setValue(0); return; }
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1100, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [listening, pulse]);

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size * 1.5, height: size * 1.5, alignItems: 'center', justifyContent: 'center' }}>
        {listening ? (
          <Animated.View
            style={[st.halo, {
              width: size, height: size, borderRadius: size / 2,
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] }) }],
            }]}
          />
        ) : null}
        <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label}
          style={({ pressed }) => [{ opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }]}>
          <LinearGradient
            colors={listening ? ['#C0503A', '#E07A5F'] : colors.goldGradient}
            style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name={listening ? 'stop' : 'mic'} size={size * 0.42} color="#fff" />
          </LinearGradient>
        </Pressable>
      </View>
      <Text style={st.label}>{label}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  halo: { position: 'absolute', backgroundColor: '#E07A5F' },
  label: { fontSize: 13, fontWeight: '800', color: colors.inkSoft, marginTop: 2, textAlign: 'center' },
});
