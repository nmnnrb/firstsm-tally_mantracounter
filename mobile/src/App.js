import React, { useEffect, useRef, useState } from 'react';
import { Animated, AppState, BackHandler, Platform, Pressable, ScrollView, StatusBar, StyleSheet, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import Feather from '@expo/vector-icons/Feather';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { PlayfairDisplay_600SemiBold } from '@expo-google-fonts/playfair-display/600SemiBold';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Button, Card, Dialog, Icon, IconButton, Loading, Pill, Theme, Txt, palette, useTheme } from './ui';
import { CounterCard, DailyCard, Focus, Hero, LibraryCard, SummaryCard } from './Dashboard';
import { CounterEditor, History, Library, Reading, Settings } from './Screens';
import { usePersistence } from './persistence';
import { MAX_COUNT, change, exportCsv, finish, initialState, resetCounter, rounds, sessionsInRange, undoReset } from './model.mjs';
import { getCsv } from './export';
import { volume } from './volume';

const routes = [
  { id: 'counter', label: 'Practice', icon: 'finger-print-outline', title: 'Your daily practice', description: 'A quiet space for japa, devotion, and reflection.' },
  { id: 'library', label: 'Library', icon: 'book-outline', title: 'Devotional library', description: 'Read and save aarti, bhajans, shlokas, and mantras.' },
  { id: 'history', label: 'History', icon: 'time-outline', title: 'Practice history', description: 'Review your finished sessions and track your repetitions.' },
  { id: 'settings', label: 'Settings', icon: 'settings-outline', title: 'Settings', description: 'Make Japa Daily feel right for you.' },
];

const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const id = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function feedback(kind) {
  if (Platform.OS === 'web') {
    globalThis.navigator?.vibrate?.(kind === 'round' ? [32, 55, 32] : kind === 'reset' ? 45 : 14);
    return;
  }
  const strength = kind === 'tap' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Heavy;
  void Haptics.impactAsync(strength).catch(() => {});
  if (kind === 'round') setTimeout(() => void Haptics.impactAsync(strength).catch(() => {}), 85);
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    DMRegular: DMSans_400Regular, DMMedium: DMSans_500Medium,
    DMSemiBold: DMSans_600SemiBold, DMBold: DMSans_700Bold, Playfair: PlayfairDisplay_600SemiBold,
  });
  const { state, update, current, load, retry, loading, error } = usePersistence();
  const systemTheme = useColorScheme();
  const { width } = useWindowDimensions();
  const desktop = width >= 920;
  const split = width >= 1060 || (width >= 700 && width < 920);
  const [screen, setScreen] = useState('counter');
  const [category, setCategory] = useState('All');
  const [dialog, setDialog] = useState(null);
  const [appActive, setAppActive] = useState(AppState.currentState !== 'background');
  const countKey = useRef(null);
  const [focus, setFocus] = useState(false);
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(Date.now());
  const [timerDuration, setTimerDuration] = useState(5);
  const [timerEnd, setTimerEnd] = useState(0);
  const timerDone = useRef(false);
  const scroll = useRef(null);
  const counterTop = useRef(0);
  const awake = state?.settings.keepAwake && screen === 'counter';
  const captureKeys = state?.settings.volumeKeys && screen === 'counter' && appActive && !dialog && !error;
  const dark = (state?.settings.theme === 'system' || !state) ? systemTheme === 'dark' : state.settings.theme === 'dark';
  const t = palette(dark);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      setAppActive(status === 'active');
      if (status === 'active') setNow(Date.now());
    });
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    const live = Object.values(state?.pending || {}).filter((reset) => reset.expires > now);
    const expiry = Math.min(...live.map((reset) => reset.expires));
    if (!Number.isFinite(expiry)) return;
    const timeout = setTimeout(() => setNow(Date.now()), Math.max(0, expiry - Date.now()) + 20);
    return () => clearTimeout(timeout);
  }, [state?.pending, now]);
  useEffect(() => {
    if (!timerEnd) return;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (time >= timerEnd && !timerDone.current) {
        timerDone.current = true;
        if (current.current?.settings.targetFeedback) feedback('round');
      }
    };
    tick();
    if (timerEnd <= Date.now()) return;
    const interval = setInterval(() => {
      tick();
      if (Date.now() >= timerEnd) clearInterval(interval);
    }, 250);
    return () => clearInterval(interval);
  }, [timerEnd, current]);
  useEffect(() => {
    if (!focus) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setFocus(false);
      return true;
    });
    const keydown = (event) => { if (event.key === 'Escape') setFocus(false); };
    if (Platform.OS === 'web') window.addEventListener('keydown', keydown);
    return () => {
      back.remove();
      if (Platform.OS === 'web') window.removeEventListener('keydown', keydown);
    };
  }, [focus]);
  useEffect(() => {
    if (!awake || Platform.OS === 'web') return;
    let active = true;
    const tag = 'japa-daily';
    void activateKeepAwakeAsync(tag).then(() => {
      if (!active) void deactivateKeepAwake(tag).catch(() => {});
    }).catch(() => {});
    return () => {
      active = false;
      void deactivateKeepAwake(tag).catch(() => {});
    };
  }, [awake]);

  const navigate = (page, filter = 'All') => {
    setDialog(null);
    setFocus(false);
    if (page === 'library') setCategory(filter);
    setScreen(page);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  useEffect(() => {
    if (!volume || !captureKeys) return;
    const subscription = volume.addListener('onCountKey', ({ delta }) => countKey.current?.(delta));
    volume.setEnabled(true);
    return () => {
      volume.setEnabled(false);
      subscription.remove();
    };
  }, [captureKeys]);

  if (loading || (!fontsLoaded && !fontError)) return <Theme.Provider value={t}><Loading /></Theme.Provider>;

  if (!state) {
    return <Theme.Provider value={t}><View style={[styles.failure, { backgroundColor: t.bg }]}>
      <Txt weight="display" style={{ fontSize: 28 }}>Couldn’t open your practice</Txt>
      <Txt muted>Your saved data is still on this device. Try reading it again.</Txt>
      <Button kind="solid" onPress={load}>Retry</Button>
    </View></Theme.Provider>;
  }

  const counter = state.counters.find((item) => item.id === state.activeId) || state.counters[0];
  const select = (counterId) => {
    setNotice('');
    update((data) => ({ ...data, activeId: counterId }));
  };
  const add = (delta) => {
    const before = current.current.counters.find((item) => item.id === counter.id);
    const next = update((data) => change(data, before.id, delta));
    const after = next?.counters.find((item) => item.id === before.id);
    if (!after || delta < 0 || after.total === before.total) {
      if (delta > 0 && after && before.total < MAX_COUNT) setNotice('Undo the reset or wait for it to expire before adding more.');
      return;
    }
    if (notice) setNotice('');
    if (after.target && after.total % after.target === 0) {
      if (next.settings.targetFeedback) feedback('round');
    } else if (next.settings.tapFeedback) {
      feedback('tap');
    }
  };
  countKey.current = captureKeys ? add : null;
  const favorite = (entryId) => update((data) => ({
    ...data, favorites: data.favorites.includes(entryId)
      ? data.favorites.filter((item) => item !== entryId) : [...data.favorites, entryId],
  }));
  const editSave = (values) => {
    const edit = dialog?.edit;
    const data = current.current;
    if (data.counters.some((item) => item.id !== edit?.id && item.name.toLocaleLowerCase() === values.name.toLocaleLowerCase())) return 'Choose a distinct name for this counter.';
    if (!edit && data.counters.length >= 4) return 'You can have up to four counters.';
    const counterId = edit?.id || id();
    const result = update((previous) => ({
      ...previous, activeId: counterId,
      counters: edit ? previous.counters.map((item) => item.id === counterId ? { ...item, ...values } : item)
        : [...previous.counters, { ...values, id: counterId, total: 0 }],
    }));
    if (!result) return 'Retry saving your existing changes before editing.';
    setDialog(null);
    setNotice('');
    return '';
  };
  const reset = () => {
    const next = update((data) => resetCounter(data, dialog.counter.id));
    if (next?.settings.targetFeedback) feedback('reset');
    setNow(Date.now());
    setDialog(null);
  };
  const saveSession = () => {
    update((data) => finish(data, dialog.counter.id, dialog.sessionId));
    setDialog(null);
  };
  const deleteCounter = () => {
    update((data) => {
      if (data.counters.length <= 1) return data;
      const counters = data.counters.filter((entry) => entry.id !== dialog.counter.id);
      const pending = { ...data.pending };
      delete pending[dialog.counter.id];
      return { ...data, counters, pending, activeId: data.activeId === dialog.counter.id ? counters[0].id : data.activeId };
    });
    setDialog(null);
  };
  const requestCounterAction = (type) => {
    if (current.current.pending[counter.id]?.expires > Date.now()) {
      setNotice('Undo the reset or wait for it to expire before continuing.');
      return;
    }
    setDialog({ type, counter, sessionId: id() });
  };
  const exportSessions = (sessions) => setDialog({ type: 'export', sessions });
  const doExport = async () => {
    try {
      await getCsv(exportCsv(dialog.sessions));
      setDialog(null);
    } catch {
      setDialog({ type: 'export-error' });
    }
  };

  const pending = Object.entries(state.pending)
    .map(([counterId, entry]) => ({ ...entry, counterId, name: state.counters.find((item) => item.id === counterId)?.name }))
    .filter((entry) => entry.expires > now && entry.name)
    .sort((a, b) => b.expires - a.expires)[0];
  const route = routes.find((entry) => entry.id === screen);
  const seconds = Math.max(0, Math.ceil((timerEnd - now) / 1000));
  const timerLabel = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const startPractice = () => scroll.current?.scrollTo({ y: counterTop.current, animated: !state.settings.reducedMotion });
  const close = () => setDialog(null);
  const openReading = (item) => setDialog({ type: 'reading', item });
  const counterProps = {
    counter, counters: state.counters, select, onAdd: () => add(1), onMinus: () => add(-1),
    onFocus: () => setFocus(true), onReset: () => requestCounterAction('reset'),
    onCreate: () => setDialog({ type: 'edit' }), onManage: () => setDialog({ type: 'manage' }),
    onFinish: () => requestCounterAction('finish'),
    onUndo: () => { update((data) => undoReset(data, pending.counterId)); setNotice(''); },
    pending, notice, reducedMotion: state.settings.reducedMotion, compact: width < 600,
  };

  if (focus) return <Theme.Provider value={t}><StatusBar barStyle="light-content" /><Focus counter={counter} reducedMotion={state.settings.reducedMotion} onAdd={() => add(1)} onExit={() => setFocus(false)} error={error} onRetry={retry} /></Theme.Provider>;

  return (
    <Theme.Provider value={t}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <SafeAreaView style={[styles.shell, { backgroundColor: t.bg, flexDirection: desktop ? 'row' : 'column' }]}>
        {desktop && (
          <View style={[styles.sidebar, { backgroundColor: t.sidebar, borderRightColor: t.line }]}>
            <Brand />
            <View style={{ marginTop: 44, gap: 5 }}>
              <Txt weight="bold" muted style={styles.navCaption}>WORKSPACE</Txt>
              {routes.map((item) => <Navigation key={item.id} item={item} selected={screen === item.id} onPress={() => navigate(item.id)} />)}
            </View>
            <View style={{ flex: 1 }} />
            <Pressable accessibilityRole="button" accessibilityLabel="Practice timer" onPress={() => setDialog({ type: 'timer' })} style={[styles.timerLink, { backgroundColor: t.saffronSoft }]}>
              <View style={[styles.timerIcon, { backgroundColor: t.card }]}><Icon name="timer-outline" size={19} color={t.primary} /></View>
              <View style={{ flex: 1 }}>
                <Txt weight="bold" style={{ color: t.primaryDeep, fontSize: 13 }}>Practice timer</Txt>
                <Txt muted style={{ fontSize: 11, marginTop: 2 }}>{seconds ? `${timerLabel} remaining` : 'Set a quiet interval'}</Txt>
              </View>
              <Icon name="chevron-forward" size={14} color={t.primary} />
            </Pressable>
            <View style={[styles.sidebarFoot, { borderTopColor: t.line }]}><Icon name="shield-checkmark-outline" size={15} /><Txt muted style={{ fontSize: 11 }}>Practice data stays on this device</Txt></View>
          </View>
        )}
        <View style={{ flex: 1, minWidth: 0 }}>
          {!desktop && <View style={[styles.mobileTop, { borderBottomColor: t.line }]}><Brand /><IconButton icon="timer-outline" label="Practice timer" onPress={() => setDialog({ type: 'timer' })} active={seconds > 0} /></View>}
          <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
            <View style={[styles.content, { paddingHorizontal: desktop ? 33 : 16, paddingTop: desktop ? 30 : 20 }]}>
              <View style={styles.pageHeader}>
                <View style={{ flex: 1 }}>
                  <Txt accessibilityRole="header" weight="display" style={{ fontSize: desktop ? 40 : 32, letterSpacing: -.9 }}>{route.title}</Txt>
                  <Txt muted style={{ fontSize: 14, marginTop: 5 }}>{route.description}</Txt>
                </View>
                {desktop && <View style={[styles.date, { backgroundColor: t.card, borderColor: t.line }]}><Icon name="calendar-outline" size={17} color={t.primary} /><Txt weight="semibold" style={{ fontSize: 13 }}>{dateFormat.format(now)}</Txt></View>}
              </View>
              {error === 'write' && <View style={[styles.error, { backgroundColor: t.roseSoft }]}><Txt accessibilityLiveRegion="assertive" style={{ flex: 1 }}>Changes are waiting to save. Retry before making more edits.</Txt><Button onPress={retry}>Retry</Button></View>}
              {screen === 'counter' && (
                <View style={{ gap: 19 }}>
                  <Hero compact={!desktop} onStart={startPractice} />
                  <View onLayout={(event) => { counterTop.current = event.nativeEvent.layout.y + (desktop ? 112 : 90); }} style={{ flexDirection: split ? 'row' : 'column', gap: 18, alignItems: 'stretch' }}>
                    <View style={{ flex: split ? 1.34 : undefined, minWidth: 0 }}><CounterCard {...counterProps} /></View>
                    <View style={{ flex: split ? 1 : undefined, minWidth: 0, gap: 15 }}>
                      <LibraryCard onBrowse={() => navigate('library')} onCategory={(name) => navigate('library', name)} />
                      <DailyCard onOpen={openReading} />
                      <SummaryCard sessions={sessionsInRange(state.sessions, 'Today', 'all', new Date(now))} onHistory={() => navigate('history')} />
                    </View>
                  </View>
                </View>
              )}
              {screen === 'library' && <Library {...{ category, setCategory, favorites: state.favorites, onFavorite: favorite, onOpen: openReading }} />}
              {screen === 'history' && <History state={state} onExport={exportSessions} />}
              {screen === 'settings' && <Settings settings={state.settings} hasVolumeKeys={!!volume} onChange={(key, value) => update((data) => ({ ...data, settings: { ...data.settings, [key]: value } }))}
                hasSessions={!!state.sessions.length} onExport={() => exportSessions(state.sessions)} onErase={() => setDialog({ type: 'erase' })} />}
            </View>
          </ScrollView>
          {!desktop && <View style={[styles.bottomNav, { backgroundColor: t.sidebar, borderTopColor: t.line, paddingBottom: 7 }]}>
            {routes.map((item) => <Navigation key={item.id} item={item} selected={screen === item.id} onPress={() => navigate(item.id)} compact />)}
          </View>}
        </View>
      </SafeAreaView>
      {dialog?.type === 'reading' && <Dialog visible title={dialog.item.title} onClose={close}>
        <Reading key={dialog.item.id} item={dialog.item} saved={state.favorites.includes(dialog.item.id)} onFavorite={() => favorite(dialog.item.id)} onPractice={() => navigate('counter')} />
      </Dialog>}
      {dialog?.type === 'edit' && <Dialog visible title={dialog.edit ? 'Edit counter' : 'New counter'} onClose={close}><CounterEditor edit={dialog.edit} onSave={editSave} onCancel={close} /></Dialog>}
      {dialog?.type === 'manage' && <Dialog visible title="Manage counters" onClose={close}>
        <View style={{ gap: 10 }}>
          <Txt muted>Switch between up to four independent counters.</Txt>
          {state.counters.map((entry) => (
            <View key={entry.id} style={[styles.manageRow, { borderBottomColor: t.line }]}>
              <View style={[styles.colorDot, { backgroundColor: t[entry.color] }]} />
              <View style={{ flex: 1 }}><Txt weight="bold">{entry.name}</Txt><Txt muted style={{ fontSize: 12 }}>{entry.total.toLocaleString()} repetitions</Txt></View>
              <IconButton icon="pencil-outline" label={`Edit ${entry.name}`} onPress={() => setDialog({ type: 'edit', edit: entry })} />
              {state.counters.length > 1 && <IconButton icon="trash-outline" label={`Delete ${entry.name}`} onPress={() => setDialog({ type: 'delete', counter: entry })} />}
            </View>
          ))}
          {state.counters.length < 4 && <Button kind="solid" icon="add" onPress={() => setDialog({ type: 'edit' })}>Add counter</Button>}
        </View>
      </Dialog>}
      {dialog?.type === 'reset' && (
        <Dialog visible title={`Reset ${dialog.counter.name}?`} onClose={close}>
          <Txt muted style={styles.dialogCopy}>This sets the active count to zero. You’ll have five seconds to undo the reset.</Txt>
          <HoldReset onReset={reset} reducedMotion={state.settings.reducedMotion} />
          <View style={styles.dialogButtons}><Button onPress={close}>Cancel</Button><Button onPress={reset}>Confirm reset</Button></View>
        </Dialog>
      )}
      {dialog?.type === 'finish' && <Confirm title="Finish this session?" body={`Save ${dialog.counter.total.toLocaleString()} repetitions${dialog.counter.target ? ` and ${rounds(dialog.counter.total, dialog.counter.target)} completed rounds` : ''} to history, then start at zero.`} action="Save session" close={close} onConfirm={saveSession} />}
      {dialog?.type === 'delete' && <Confirm title={`Delete ${dialog.counter.name}?`} body={`Delete the counter and its current ${dialog.counter.total.toLocaleString()} repetitions. Finished sessions stay in history.`} action="Delete counter" close={close} onConfirm={deleteCounter} />}
      {dialog?.type === 'erase' && <Confirm title="Erase local data?" body="This permanently removes your counters, finished sessions, bookmarks, and preferences from this device." action="Erase data" close={close} onConfirm={() => { update(initialState); navigate('counter'); }} />}
      {dialog?.type === 'export' && <Confirm title="Export history?" body={`The CSV will include ${dialog.sessions.length} finished ${dialog.sessions.length === 1 ? 'session' : 'sessions'} with counter names, dates, counts, targets, and completed rounds.`} action="Export CSV" close={close} onConfirm={doExport} />}
      {dialog?.type === 'export-error' && <Dialog visible title="Couldn’t export history" onClose={close}><Txt muted>Check whether downloads or sharing are available, then try again.</Txt></Dialog>}
      {dialog?.type === 'timer' && (
        <Dialog visible title="Practice timer" onClose={close}>
          <Card style={{ padding: 16, alignItems: 'center', backgroundColor: t.saffronSoft }}>
            <Icon name="timer-outline" color={t.primary} size={24} />
            <Txt weight="display" style={{ fontSize: 48, fontVariant: ['tabular-nums'] }}>{timerEnd ? timerLabel : `${timerDuration}:00`}</Txt>
            <Txt muted>{timerEnd && !seconds ? 'Practice time complete' : seconds ? 'Timer running' : 'Choose a practice interval'}</Txt>
          </Card>
          {!seconds && <View style={[styles.dialogButtons, { justifyContent: 'center' }]}>
            {[1, 5, 10, 15].map((minutes) => <Pill key={minutes} label={`${minutes} min`} selected={timerDuration === minutes} onPress={() => { setTimerDuration(minutes); setTimerEnd(0); }} />)}
          </View>}
          <View style={styles.dialogButtons}>
            <Button onPress={close}>Close</Button>
            {seconds ? <Button icon="stop-outline" onPress={() => setTimerEnd(0)}>Stop timer</Button>
              : <Button kind="solid" icon="play-outline" onPress={() => {
                const time = Date.now();
                timerDone.current = false;
                setNow(time);
                setTimerEnd(time + timerDuration * 60000);
              }}>Start timer</Button>}
          </View>
        </Dialog>
      )}
    </Theme.Provider>
  );
}

function HoldReset({ onReset, reducedMotion }) {
  const t = useTheme();
  const progress = useRef(new Animated.Value(0)).current;
  const holding = useRef(false);
  const stop = () => { holding.current = false; progress.stopAnimation(); progress.setValue(0); };
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => { if (status !== 'active') stop(); });
    return () => { subscription.remove(); progress.stopAnimation(); };
  }, [progress]);
  return <Pressable accessibilityRole="button" accessibilityLabel="Hold to reset" delayLongPress={1200} onLongPress={() => { if (holding.current) onReset(); }}
    onPressIn={() => { holding.current = true; if (!reducedMotion) Animated.timing(progress, { toValue: 1, duration: 1200, useNativeDriver: false }).start(); }}
    onPressOut={stop} style={[styles.holdReset, { borderColor: t.line, backgroundColor: t.bg }]}>
    <Animated.View pointerEvents="none" style={[styles.holdFill, { backgroundColor: t.roseSoft, width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
    <Icon name="refresh" size={17} color={t.rose} />
    <Txt weight="bold">Hold to reset</Txt>
  </Pressable>;
}

function Confirm({ title, body, action, close, onConfirm }) {
  return <Dialog visible title={title} onClose={close}>
    <Txt muted style={styles.dialogCopy}>{body}</Txt>
    <View style={styles.dialogButtons}><Button onPress={close}>Cancel</Button><Button kind="solid" onPress={onConfirm}>{action}</Button></View>
  </Dialog>;
}

function Brand() {
  const t = useTheme();
  return <View style={styles.brand}>
    <View style={[styles.brandIcon, { backgroundColor: t.primary }]}>
      <Feather name="sun" color={t.bg} size={23} accessible={false} />
    </View>
    <View>
      <Txt weight="display" style={{ fontSize: 23, letterSpacing: -.5 }}>Japa Daily</Txt>
      <Txt muted style={{ fontSize: 11, marginTop: 1 }}>Tally & Mantra Counter</Txt>
    </View>
  </View>;
}

function Navigation({ item, selected, onPress, compact = false }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="tab" accessibilityLabel={item.label} accessibilityState={{ selected }} onPress={onPress}
      style={({ pressed }) => [styles.navItem, compact && styles.navCompact, { backgroundColor: selected ? t.saffronSoft : pressed ? t.soft : 'transparent' }]}>
      <Icon name={item.icon} size={20} color={selected ? t.primary : t.muted} />
      <Txt weight={selected ? 'bold' : 'medium'} style={{ color: selected ? t.primaryDeep : t.muted, fontSize: compact ? 11 : 14, flex: compact ? undefined : 1 }}>{item.label}</Txt>
      {selected && !compact && <View style={[styles.selectedDot, { backgroundColor: t.primary }]} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1 },
  sidebar: { width: 228, borderRightWidth: 1, paddingTop: 28, paddingHorizontal: 17, paddingBottom: 15 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 4 },
  brandIcon: { borderRadius: 13, width: 45, height: 45, alignItems: 'center', justifyContent: 'center' },
  navCaption: { paddingHorizontal: 12, fontSize: 10, letterSpacing: 1.5, marginBottom: 5 },
  navItem: { minHeight: 46, flexDirection: 'row', gap: 11, alignItems: 'center', borderRadius: 10, paddingHorizontal: 12 },
  navCompact: { flex: 1, flexDirection: 'column', gap: 3, justifyContent: 'center', minHeight: 48, paddingHorizontal: 3 },
  selectedDot: { width: 6, height: 6, borderRadius: 3 },
  timerLink: { minHeight: 60, borderRadius: 13, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 9 },
  timerIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  sidebarFoot: { marginTop: 16, paddingTop: 13, borderTopWidth: 1, flexDirection: 'row', gap: 6, alignItems: 'center' },
  mobileTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingBottom: 11, paddingTop: 12, borderBottomWidth: 1 },
  bottomNav: { flexDirection: 'row', gap: 4, paddingHorizontal: 10, paddingTop: 7, borderTopWidth: 1 },
  content: { width: '100%', maxWidth: 1430, alignSelf: 'center', paddingBottom: 29 },
  pageHeader: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 20 },
  date: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 10, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 13 },
  dialogCopy: { lineHeight: 22, marginBottom: 5 },
  dialogButtons: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: 14 },
  manageRow: { flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: 1, paddingVertical: 7 },
  colorDot: { width: 10, height: 10, borderRadius: 5 },
  holdReset: { minHeight: 48, borderRadius: 10, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden', marginTop: 8 },
  holdFill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  error: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 9, padding: 10, marginBottom: 13 },
  failure: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 18 },
});
