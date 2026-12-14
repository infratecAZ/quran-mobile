import React from 'react';
import { Text, TextProps, View, ViewProps, StyleSheet } from 'react-native';
import { useApp } from '../lib/store';
export const ARABIC_FONT = 'AmiriQuran_400Regular';
export function T({ style, rtlAware, ...p }: TextProps & { rtlAware?: boolean }) {
  const { theme, rtl } = useApp();
  return <Text {...p} style={[{ color: theme.text, textAlign: rtlAware && rtl ? 'right' : undefined, writingDirection: rtlAware && rtl ? 'rtl' : undefined }, style]} />;
}
export function Card({ style, ...p }: ViewProps) {
  const { theme } = useApp();
  return <View {...p} style={[{ backgroundColor: theme.card, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: theme.border }, style]} />;
}
