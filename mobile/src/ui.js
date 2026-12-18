import React, { createContext, useContext } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

const light = {
  bg: '#fbf8f2', sidebar: '#fdfaf5', card: '#fffdf9', ink: '#2b201b', muted: '#74635b',
  line: '#eadfd3', soft: '#f5eee5', primary: '#a64a29', primaryDeep: '#87391d',
  saffron: '#ac4f2c', saffronSoft: '#faeadc', rose: '#9e4860', roseSoft: '#f7e5e9',
  teal: '#3a6656', tealSoft: '#e7efe7', violet: '#695387', violetSoft: '#eee8f4',
};
const dark = {
  bg: '#1b1614', sidebar: '#201a17', card: '#29211d', ink: '#fff4e8', muted: '#d0bbae',
  line: '#49392f', soft: '#382b24', primary: '#eea482', primaryDeep: '#f7b498',
  saffron: '#eea482', saffronSoft: '#483024', rose: '#f2a3b5', roseSoft: '#4a2f38',
  teal: '#a3ccb0', tealSoft: '#293d33', violet: '#cab3e8', violetSoft: '#392f48',
};
export const Theme = createContext(light);
export const palette = (isDark) => isDark ? dark : light;
export const useTheme = () => useContext(Theme);

const font = { regular: 'DMRegular', medium: 'DMMedium', semibold: 'DMSemiBold', bold: 'DMBold', display: 'Playfair' };

export function Txt({ children, style, weight = 'regular', muted, ...props }) {
  const t = useTheme();
  return <Text {...props} style={[{ color: muted ? t.muted : t.ink, fontFamily: font[weight], fontSize: 14 }, style]}>{children}</Text>;
}

export function Icon({ name, size = 21, color, ...props }) {
  const t = useTheme();
  return <Ionicons name={name} size={size} color={color || t.muted} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden {...props} />;
}

export function IconButton({ icon, label, onPress, active = false, size = 40 }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4}
      style={({ pressed }) => [styles.iconButton, { width: size, height: size, backgroundColor: pressed || active ? t.saffronSoft : t.card, borderColor: t.line }]}>
      <Icon name={icon} size={19} color={active ? t.primary : t.muted} />
    </Pressable>
  );
}

export function Button({ children, icon, onPress, kind = 'outline', disabled, style }) {
  const t = useTheme();
  const solid = kind === 'solid';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={typeof children === 'string' ? children : undefined} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: solid ? t.primary : pressed ? t.soft : t.card, borderColor: solid ? t.primary : t.line, opacity: disabled ? .45 : pressed ? .82 : 1 }, style]}>
      {icon && <Icon name={icon} size={17} color={solid ? t.bg : t.primary} />}
      <Txt weight="bold" style={{ color: solid ? t.bg : t.ink }}>{children}</Txt>
    </Pressable>
  );
}

export function Card({ children, style }) {
  const t = useTheme();
  return <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }, style]}>{children}</View>;
}

export function Badge({ icon, tone = 'saffron', size = 42 }) {
  const t = useTheme();
  return <View style={[styles.badge, { width: size, height: size, backgroundColor: t[tone + 'Soft'] }]}><Icon name={icon} size={size * .49} color={t[tone]} /></View>;
}

export function Pill({ label, selected, onPress, icon }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" aria-pressed={Boolean(selected)} accessibilityState={{ selected }} onPress={onPress}
      style={({ pressed }) => [styles.pill, { backgroundColor: selected ? t.saffronSoft : pressed ? t.soft : t.card, borderColor: selected ? t.saffronSoft : t.line }]}>
      {icon && <Icon name={icon} size={15} color={selected ? t.primary : t.muted} />}
      <Txt weight={selected ? 'bold' : 'medium'} style={{ fontSize: 13, color: selected ? t.primaryDeep : t.ink }}>{label}</Txt>
    </Pressable>
  );
}

export function Empty({ icon, title, description }) {
  return <View style={styles.empty}><Badge icon={icon} size={48} /><Txt weight="bold" style={{ marginTop: 12 }}>{title}</Txt><Txt muted style={{ marginTop: 5, textAlign: 'center' }}>{description}</Txt></View>;
}

export function Dialog({ title, visible, onClose, children }) {
  const t = useTheme();
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss dialog" onPress={onClose} style={StyleSheet.absoluteFill} />
        <View accessibilityViewIsModal style={[styles.dialog, { backgroundColor: t.card, borderColor: t.line }]}>
          <View style={styles.dialogHeader}>
            <Txt accessibilityRole="header" weight="display" style={{ fontSize: 25, flex: 1 }}>{title}</Txt>
            <IconButton icon="close" label="Close dialog" onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 4 }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function Loading() {
  const t = useTheme();
  return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: t.bg }}><ActivityIndicator accessibilityLabel="Loading your practice" color={t.primary} /></View>;
}

const styles = StyleSheet.create({
  badge: { borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  card: { borderRadius: 21, borderWidth: 1 },
  button: { minHeight: 44, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  iconButton: { flexShrink: 0, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pill: { minHeight: 37, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  empty: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 12 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: '#21140ec2' },
  dialog: { width: '100%', maxWidth: 500, maxHeight: '88%', borderWidth: 1, borderRadius: 22, padding: 21, flexShrink: 1 },
  dialogHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 17 },
});
