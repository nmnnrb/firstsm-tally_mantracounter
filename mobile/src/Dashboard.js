import React, { useEffect, useRef } from 'react';
import { Animated, ImageBackground, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Badge, Button, Card, Icon, IconButton, Pill, Txt, useTheme } from './ui';
import { MAX_COUNT, progress, rounds } from './model.mjs';
import { categories, library } from './library';

export function Hero({ compact, onStart }) {
  return (
    <ImageBackground source={require('../assets/diya.jpg')} resizeMode="cover"
      style={[styles.hero, { minHeight: compact ? 172 : 230 }]} imageStyle={{ borderRadius: 20, width: '100%', height: '100%' }}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#321d1770' }]} />
      <View style={{ paddingHorizontal: compact ? 21 : 32, paddingVertical: compact ? 15 : 23, maxWidth: 520 }}>
        <View style={styles.heroTag}>
          <Icon name="sunny-outline" color="#ffd5a1" size={15} />
          <Txt weight="bold" style={styles.heroKicker}>DAILY PRACTICE</Txt>
        </View>
        <Txt accessibilityRole="header" weight="display" style={[styles.heroTitle, { fontSize: compact ? 26 : 43, marginTop: compact ? 6 : 10 }]}>Make time for stillness.</Txt>
        <Txt style={[styles.heroText, compact && { fontSize: 12, marginTop: 4 }]}>One bead, one breath, one moment at a time.</Txt>
        <Pressable accessibilityRole="button" onPress={onStart} style={({ pressed }) => [styles.heroButton, compact && { minHeight: 38, marginTop: 12 }, { opacity: pressed ? .8 : 1 }]}>
          <Txt weight="bold" style={{ color: '#612d1b', fontSize: 13 }}>Begin practice</Txt>
          <Icon name="arrow-forward" color="#612d1b" size={16} />
        </Pressable>
      </View>
    </ImageBackground>
  );
}

export function Ring({ counter, focus = false, reducedMotion, compact }) {
  const t = useTheme();
  const ratio = progress(counter.total, counter.target);
  const color = focus ? '#f0aa7a' : t[counter.color];
  const diameter = compact ? 152 : 192;
  const radius = 81;
  const circumference = 2 * Math.PI * radius;
  const angle = (ratio * 360 - 90) * Math.PI / 180;
  const value = counter.total.toLocaleString();
  const digitSize = Math.min(compact ? 48 : 61, Math.floor((compact ? 195 : 248) / value.length));
  const scale = useRef(new Animated.Value(1)).current;
  const prior = useRef(counter);

  useEffect(() => {
    const changed = prior.current.id === counter.id && counter.total > prior.current.total;
    prior.current = counter;
    if (reducedMotion || !changed) {
      scale.setValue(1);
      return;
    }
    scale.setValue(1.045);
    const settle = Animated.timing(scale, { toValue: 1, duration: 125, useNativeDriver: true });
    settle.start();
    return () => settle.stop();
  }, [counter, reducedMotion, scale]);
  return (
    <View accessibilityLabel={`${value} repetitions`} style={{ width: diameter, height: diameter, justifyContent: 'center', alignItems: 'center' }}>
      {!!counter.target && (
        <Svg width={diameter} height={diameter} viewBox="0 0 192 192" style={StyleSheet.absoluteFill} pointerEvents="none">
          {Array.from({ length: 36 }, (_, i) => {
            const radian = (i * 10 - 90) * Math.PI / 180;
            return <Circle key={i} cx={96 + 92 * Math.cos(radian)} cy={96 + 92 * Math.sin(radian)} r={i % 3 === 0 ? 1.35 : .8} fill={focus ? '#534137' : t.line} />;
          })}
          <Circle cx="96" cy="96" r={radius} stroke={focus ? '#33261e' : t[counter.color + 'Soft']} fill="none" strokeWidth="6" />
          {ratio > 0 && <Circle cx="96" cy="96" r={radius} stroke={color} fill="none" strokeWidth="6"
            strokeLinecap="round" strokeDasharray={[circumference, circumference]} strokeDashoffset={circumference * (1 - ratio)} transform="rotate(-90 96 96)" />}
          <Circle cx={96 + radius * Math.cos(angle)} cy={96 + radius * Math.sin(angle)} r="6.5" fill={color} />
        </Svg>
      )}
      <Animated.View style={{ transform: [{ scale }] }}>
      <Txt weight="display" adjustsFontSizeToFit numberOfLines={1} style={{ fontSize: digitSize, maxWidth: compact ? 116 : 145, lineHeight: compact ? 59 : 74, color: focus ? '#fff2e6' : t.ink, fontVariant: ['tabular-nums'] }}>{value}</Txt>
      </Animated.View>
      <Txt weight="bold" style={{ marginTop: -4, color: focus ? '#cab2a2' : t.muted, fontSize: 10, letterSpacing: 1.7 }}>REPETITIONS</Txt>
    </View>
  );
}

export function CounterCard({ counter, counters, select, onAdd, onMinus, onFocus, onReset, onCreate, onManage, onFinish, onUndo, pending, notice, reducedMotion, compact }) {
  const t = useTheme();
  const done = rounds(counter.total, counter.target);
  const remaining = counter.target ? counter.total % counter.target : null;
  const color = t[counter.color];
  return (
    <Card style={{ padding: compact ? 16 : 20, flex: 1 }}>
      <View style={styles.sectionHeader}>
        <Badge icon="finger-print-outline" tone={counter.color} />
        <View style={{ flex: 1 }}>
          <Txt accessibilityRole="header" weight="bold" style={styles.sectionTitle}>Japa Counter</Txt>
          <Txt muted style={styles.sectionSub}>Count your repetitions</Txt>
        </View>
        <IconButton icon="ellipsis-horizontal" label="Manage counters" onPress={onManage} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.counterTabs}>
        {counters.map((item) => <Pill key={item.id} label={item.name} icon={item.id === counter.id ? 'checkmark' : undefined} selected={item.id === counter.id} onPress={() => select(item.id)} />)}
        {counters.length < 4 && <IconButton icon="add" size={37} label="Add a counter" onPress={onCreate} />}
      </ScrollView>
      <View style={{ alignItems: 'center', marginTop: compact ? 10 : 15, marginBottom: compact ? 11 : 14 }}>
        <Ring counter={counter} reducedMotion={reducedMotion} compact={compact} />
        <View accessibilityLiveRegion="polite" style={styles.goalLine}>
          <Icon name={done && remaining === 0 ? 'checkmark-circle' : 'radio-button-on-outline'} size={15} color={color} />
          <Txt weight="semibold" style={{ color }}>{counter.target
            ? done && remaining === 0
              ? `${done} ${done === 1 ? 'round' : 'rounds'} complete · ${counter.target}/${counter.target}`
              : `${remaining} / ${counter.target} this round${done ? ` · ${done} complete` : ''}`
            : 'Free counting'}</Txt>
        </View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Add one, current count ${counter.total}`} onPress={onAdd}
        style={({ pressed }) => [styles.tapPad, { backgroundColor: color, opacity: pressed ? .84 : 1, transform: [{ scale: pressed ? .992 : 1 }] }]}>
        <Icon name="add" size={28} color={t.bg} />
        <Txt weight="bold" style={{ color: t.bg, fontSize: 16 }}>Tap to count</Txt>
      </Pressable>
      {pending && (
        <View style={[styles.undoNotice, { backgroundColor: t.saffronSoft }]}>
          <Txt weight="medium" style={{ flex: 1, color: t.primaryDeep }}>Reset {pending.name}</Txt>
          <Pressable accessibilityRole="button" onPress={onUndo} hitSlop={6}><Txt weight="bold" style={{ color: t.primaryDeep }}>Undo</Txt></Pressable>
        </View>
      )}
      {(notice || counter.total >= MAX_COUNT) && <Txt accessibilityLiveRegion="polite" muted style={{ marginTop: 9 }}>{notice || 'Maximum count reached.'}</Txt>}
      <View style={styles.shortcuts}>
        <Action icon="remove-circle-outline" text="Subtract" onPress={onMinus} disabled={!counter.total} />
        <Action icon="expand-outline" text="Focus" onPress={onFocus} />
        <Action icon="refresh-outline" text="Reset" onPress={onReset} disabled={!counter.total} />
        <Action icon="checkmark-done-outline" text="Finish" onPress={onFinish} disabled={!counter.total} />
      </View>
    </Card>
  );
}

function Action({ icon, text, onPress, disabled }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={text} accessibilityState={{ disabled }} onPress={onPress} disabled={disabled}
      style={({ pressed }) => [styles.action, { backgroundColor: pressed ? t.soft : 'transparent', opacity: disabled ? .56 : 1 }]}>
      <Icon name={icon} size={19} />
      <Txt weight="semibold" muted style={{ fontSize: 11 }}>{text}</Txt>
    </Pressable>
  );
}

export function LibraryCard({ onCategory, onBrowse }) {
  return (
    <Card style={{ padding: 19 }}>
      <View style={styles.sectionHeader}>
        <Badge icon="library-outline" />
        <View style={{ flex: 1 }}>
          <Txt accessibilityRole="header" weight="bold" style={styles.sectionTitle}>Devotional Library</Txt>
          <Txt muted style={styles.sectionSub}>Find something to recite</Txt>
        </View>
        <IconButton icon="arrow-forward" label="Browse entire library" onPress={onBrowse} />
      </View>
      <View style={styles.categoryGrid}>
        {categories.map((item) => <Category key={item.name} item={item} onPress={() => onCategory(item.name)} />)}
      </View>
    </Card>
  );
}

export function Category({ item, onPress }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.category, { backgroundColor: t[item.tone + 'Soft'], opacity: pressed ? .75 : 1 }]}>
      <Icon name={item.icon} color={t[item.tone]} size={22} />
      <Txt weight="bold" style={{ color: t.ink, fontSize: 14, marginTop: 6 }}>{item.name}</Txt>
      <Txt muted style={{ fontSize: 11, marginTop: 2 }}>{item.description}</Txt>
      <Icon name="chevron-forward" color={t[item.tone]} size={14} style={{ position: 'absolute', right: 10, top: 13 }} />
    </Pressable>
  );
}

export function DailyCard({ onOpen }) {
  const t = useTheme();
  const verses = library.filter((item) => item.category === 'Shloka');
  const date = new Date();
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  const verse = verses[day % verses.length];
  return (
    <Card style={{ backgroundColor: t.saffronSoft, borderColor: t.saffronSoft, padding: 19 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <Icon name="sunny-outline" size={18} color={t.primary} />
        <Txt weight="bold" style={{ color: t.primaryDeep, fontSize: 11, letterSpacing: 1.35 }}>SHLOKA OF THE DAY</Txt>
      </View>
      <Txt weight="display" style={{ lineHeight: 30, fontSize: 19, marginTop: 11 }}>{verse.text.split('\n')[0]}</Txt>
      <Txt muted style={{ marginTop: 5, lineHeight: 20, fontSize: 13 }}>{verse.title}</Txt>
      <Pressable accessibilityRole="button" onPress={() => onOpen(verse)} hitSlop={7} style={{ alignSelf: 'flex-start', marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Txt weight="bold" style={{ color: t.primaryDeep, fontSize: 13 }}>Read the shloka</Txt>
        <Icon name="arrow-forward" color={t.primaryDeep} size={14} />
      </Pressable>
    </Card>
  );
}

export function SummaryCard({ sessions, onHistory }) {
  const t = useTheme();
  const total = sessions.reduce((sum, session) => sum + session.total, 0);
  return (
    <Card style={{ padding: 17, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Badge icon="stats-chart-outline" tone="teal" />
      <View style={{ flex: 1 }}>
        <Txt weight="bold">Today’s practice</Txt>
        <Txt muted style={{ fontSize: 12 }}>{total.toLocaleString()} repetitions · {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}</Txt>
      </View>
      <IconButton icon="chevron-forward" label="Open practice history" onPress={onHistory} size={36} />
    </Card>
  );
}

export function Focus({ counter, onAdd, onExit, error, onRetry, reducedMotion }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0f0b09' }}>
      <View style={{ alignSelf: 'flex-end', padding: 18, paddingTop: 6 }}><Button icon="contract-outline" onPress={onExit}>Exit focus</Button></View>
      {error && <View style={{ padding: 16, gap: 8 }}><Txt style={{ color: '#ffcdab' }}>Changes are waiting to save.</Txt><Button onPress={onRetry}>Retry saving</Button></View>}
      <Pressable accessibilityRole="button" accessibilityLabel={`Add one, current count ${counter.total}`} onPress={onAdd}
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 60 }}>
        <Txt weight="display" style={{ color: '#ffcdab', fontSize: 26, marginBottom: 20 }}>{counter.name}</Txt>
        <Ring counter={counter} reducedMotion={reducedMotion} focus />
        <Txt style={{ color: '#d2b7a5', marginTop: 20 }}>
          {counter.target ? `${rounds(counter.total, counter.target)} completed rounds · Target ${counter.target}` : 'Free counting'} · Tap to count
        </Txt>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 20, overflow: 'hidden', justifyContent: 'center', backgroundColor: '#573424' },
  heroTag: { flexDirection: 'row', gap: 7, alignItems: 'center', borderRadius: 6, backgroundColor: '#f3d5ba24', paddingHorizontal: 9, paddingVertical: 6, alignSelf: 'flex-start' },
  heroKicker: { letterSpacing: 1.5, fontSize: 10, color: '#ffe0bb' },
  heroTitle: { color: '#fff5e9', marginTop: 10, lineHeight: undefined },
  heroText: { color: '#f2dfd2', marginTop: 7, fontSize: 14 },
  heroButton: { backgroundColor: '#fff0df', minHeight: 41, paddingHorizontal: 13, borderRadius: 9, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 10, marginTop: 19 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  sectionTitle: { fontSize: 19, letterSpacing: -.35 },
  sectionSub: { fontSize: 12, marginTop: 2 },
  counterTabs: { paddingTop: 15, gap: 6, alignItems: 'center' },
  goalLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  tapPad: { minHeight: 91, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 3 },
  shortcuts: { flexDirection: 'row', gap: 4, marginTop: 10 },
  action: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 44, borderRadius: 9 },
  undoNotice: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 9, padding: 9, borderRadius: 8 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 17 },
  category: { flexGrow: 1, flexBasis: '46%', minHeight: 92, padding: 12, borderRadius: 12 },
});
