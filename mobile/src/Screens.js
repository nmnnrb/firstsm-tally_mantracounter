import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';
import { Badge, Button, Card, Empty, Icon, IconButton, Pill, Txt, useTheme } from './ui';
import { colors, rounds, sessionsInRange } from './model.mjs';
import { categories, library } from './library';

export function Library({ category, setCategory, favorites, onFavorite, onOpen }) {
  const t = useTheme();
  const [search, setSearch] = useState('');
  const query = search.trim().toLocaleLowerCase();
  const visible = library.filter((item) => (category === 'All' || (category === 'Saved' ? favorites.includes(item.id) : item.category === category))
    && [item.title, item.subtitle, item.text, item.roman].some((value) => value.toLocaleLowerCase().includes(query)));
  return (
    <Card style={styles.panel}>
      <View style={[styles.search, { borderColor: t.line, backgroundColor: t.bg }]}>
        <Icon name="search-outline" />
        <TextInput accessibilityLabel="Search library" placeholder="Search by title or verse" placeholderTextColor={t.muted} value={search} onChangeText={setSearch} style={[styles.input, { color: t.ink, flex: 1 }]} />
        {!!search && <IconButton icon="close" size={32} label="Clear search" onPress={() => setSearch('')} />}
      </View>
      <View style={styles.pills}>
        {['All', ...categories.map((item) => item.name), 'Saved'].map((name) =>
          <Pill key={name} label={name} selected={name === category} icon={name === 'Saved' ? 'bookmark-outline' : undefined} onPress={() => setCategory(name)} />)}
      </View>
      {!visible.length && <Empty icon={category === 'Saved' && !query ? 'bookmark-outline' : 'search-outline'}
        title={category === 'Saved' && !query ? 'No saved verses yet' : 'No matching verses'}
        description={category === 'Saved' && !query ? 'Bookmark a verse to find it here.' : 'Try a different search or category.'} />}
      {visible.map((item) => {
        const info = categories.find((entry) => entry.name === item.category);
        const saved = favorites.includes(item.id);
        return (
          <View key={item.id} style={[styles.listRow, { borderTopColor: t.line }]}>
            <Pressable accessibilityRole="button" onPress={() => onOpen(item)} style={styles.listMain}>
              <Badge tone={info.tone} icon={info.icon} />
              <View style={{ flex: 1 }}>
                <Txt weight="bold" style={{ fontSize: 16 }}>{item.title}</Txt>
                <Txt muted style={{ marginTop: 3, fontSize: 13 }}>{item.subtitle}</Txt>
              </View>
            </Pressable>
            <IconButton active={saved} icon={saved ? 'bookmark' : 'bookmark-outline'} label={saved ? `Remove ${item.title} from saved verses` : `Save ${item.title}`} onPress={() => onFavorite(item.id)} />
          </View>
        );
      })}
    </Card>
  );
}

export function Reading({ item, saved, onFavorite, onPractice }) {
  const t = useTheme();
  const [script, setScript] = useState('Devanagari');
  const info = categories.find((entry) => entry.name === item.category);
  return (
    <View style={{ gap: 16 }}>
      <View style={styles.inline}>
        <Badge icon={info.icon} tone={info.tone} />
        <Txt muted style={{ flex: 1 }}>{item.subtitle}</Txt>
        <IconButton active={saved} icon={saved ? 'bookmark' : 'bookmark-outline'} label={saved ? 'Remove bookmark' : 'Bookmark verse'} onPress={onFavorite} />
      </View>
      <View style={styles.pills}>
        {['Devanagari', 'Transliteration'].map((name) => <Pill label={name} key={name} selected={script === name} onPress={() => setScript(name)} />)}
      </View>
      <View style={{ backgroundColor: t[info.tone + 'Soft'], borderRadius: 14, padding: 16 }}>
        <Txt selectable style={{ fontSize: 19, lineHeight: 32 }}>{script === 'Devanagari' ? item.text : item.roman}</Txt>
      </View>
      <View>
        <Txt weight="bold" style={{ marginBottom: 5 }}>Meaning</Txt>
        <Txt muted style={{ lineHeight: 22 }}>{item.meaning}</Txt>
      </View>
      <Button kind="solid" icon="finger-print-outline" onPress={onPractice}>Open counter</Button>
    </View>
  );
}

export function History({ state, onExport }) {
  const t = useTheme();
  const [period, setPeriod] = useState('All time');
  const [counterId, setCounterId] = useState('all');
  const counters = new Map(state.counters.map((counter) => [counter.id, counter.name]));
  for (const session of state.sessions) {
    if (!counters.has(session.counterId)) counters.set(session.counterId, session.name + ' (archived)');
  }
  const visible = sessionsInRange(state.sessions, period, counterId);
  return (
    <View style={{ gap: 16 }}>
      <Card style={styles.panel}>
        <View style={[styles.inline, { flexWrap: 'wrap', justifyContent: 'space-between' }]}>
          <View style={styles.inline}>
            <Badge icon="analytics-outline" tone="teal" />
            <View>
              <Txt weight="display" style={{ fontSize: 31 }}>{visible.reduce((sum, item) => sum + item.total, 0).toLocaleString()}</Txt>
              <Txt muted>Repetitions across {visible.length} {visible.length === 1 ? 'session' : 'sessions'}</Txt>
            </View>
          </View>
          <Button icon="download-outline" disabled={!visible.length} onPress={() => onExport(visible)}>Export CSV</Button>
        </View>
      </Card>
      <Card style={styles.panel}>
        <View style={styles.pills}>
          {['Today', '7 days', 'All time'].map((name) => <Pill label={name} key={name} selected={period === name} onPress={() => setPeriod(name)} />)}
        </View>
        <View style={[styles.pills, { marginTop: 10, marginBottom: 16 }]}>
          <Pill label="All counters" selected={counterId === 'all'} onPress={() => setCounterId('all')} />
          {Array.from(counters, ([id, name]) => <Pill key={id} label={name} selected={counterId === id} onPress={() => setCounterId(id)} />)}
        </View>
        {!visible.length && <Empty icon="time-outline" title="No sessions in this view" description="Finish a session to see it here." />}
        {visible.map((session) => (
          <View key={session.id} style={[styles.listRow, { borderTopColor: t.line }]}>
            <Badge icon="checkmark-done-outline" tone="teal" />
            <View style={{ flex: 1 }}>
              <Txt weight="bold">{session.name}{state.counters.some((counter) => counter.id === session.counterId) ? '' : ' (archived)'}</Txt>
              <Txt muted style={{ marginTop: 3, fontSize: 12 }}>{session.date}{session.target ? ` · ${rounds(session.total, session.target)} completed rounds` : ''}</Txt>
            </View>
            <Txt weight="bold" style={{ color: t.teal, fontSize: 19 }}>{session.total.toLocaleString()}</Txt>
          </View>
        ))}
      </Card>
      <Card style={styles.panel}>
        <Txt weight="bold">In progress</Txt>
        {state.counters.map((counter) => <View key={counter.id} style={[styles.inline, { justifyContent: 'space-between', marginTop: 10 }]}><Txt muted style={{ flex: 1 }}>{counter.name}</Txt><Txt weight="semibold">{counter.total.toLocaleString()}</Txt></View>)}
      </Card>
    </View>
  );
}

export function Settings({ settings, hasVolumeKeys, onChange, onErase, onExport, hasSessions }) {
  const t = useTheme();
  const toggles = [
    ['tapFeedback', 'Tap feedback', 'A light vibration when you count on a supported device.'],
    ['targetFeedback', 'Round feedback', 'Two pulses when you reach the target.'],
    ...(hasVolumeKeys ? [['volumeKeys', 'Volume buttons', 'Volume Up adds and Volume Down subtracts during practice. Media and touch exploration keep their normal controls.']] : []),
    ['keepAwake', 'Keep screen awake', 'Keeps the display on during counting and can use more battery.'],
    ['reducedMotion', 'Reduce motion', 'Use a static counter display.'],
  ];
  return (
    <View style={{ gap: 16 }}>
      <Card style={styles.panel}>
        <Txt accessibilityRole="header" weight="bold" style={styles.label}>Appearance</Txt>
        <View style={[styles.pills, { marginTop: 10, marginBottom: 13 }]}>
          {['system', 'light', 'dark'].map((name) => <Pill label={name[0].toUpperCase() + name.slice(1)} key={name} selected={settings.theme === name} onPress={() => onChange('theme', name)} />)}
        </View>
        {toggles.map(([key, label, detail]) => (
          <View key={key} style={[styles.listRow, { borderTopColor: t.line }]}>
            <View style={{ flex: 1 }}><Txt weight="bold">{label}</Txt><Txt muted style={{ marginTop: 4 }}>{detail}</Txt></View>
            <Switch accessibilityLabel={label} value={settings[key]} onValueChange={(value) => onChange(key, value)} trackColor={{ true: t.primary, false: t.line }} />
          </View>
        ))}
      </Card>
      <Card style={styles.panel}>
        <Txt accessibilityRole="header" weight="bold" style={styles.label}>Local data</Txt>
        <Txt muted style={{ marginTop: 7, marginBottom: 13, lineHeight: 21 }}>Your counters, sessions, and bookmarks are stored on this device or browser. Clearing app or browser data removes them. CSV exports contain finished sessions and may include private counter names.</Txt>
        <View style={[styles.pills, { gap: 9 }]}>
          <Button onPress={onExport} icon="download-outline" disabled={!hasSessions}>Export history</Button>
          <Button onPress={onErase} icon="trash-outline">Erase local data</Button>
        </View>
      </Card>
      <Txt muted style={{ paddingLeft: 4 }}>Japa Daily · Version 1.0.0</Txt>
    </View>
  );
}

export function CounterEditor({ edit, onSave, onCancel }) {
  const t = useTheme();
  const [name, setName] = useState(edit?.name || '');
  const [target, setTarget] = useState(edit?.target ? String(edit.target) : '');
  const [choice, setChoice] = useState(edit?.target ? [50, 100, 108].includes(edit.target) ? String(edit.target) : 'Custom' : 'Off');
  const [color, setColor] = useState(edit?.color || 'saffron');
  const [error, setError] = useState('');
  const save = () => {
    const trimmed = name.trim();
    const value = choice === 'Custom' ? target.trim() : choice;
    if (!trimmed || [...trimmed].length > 32) return setError('Enter a counter name of 1–32 characters.');
    if (choice !== 'Off' && (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 999999)) return setError('Enter a whole number from 1 to 999,999.');
    const failure = onSave({ name: trimmed, target: choice === 'Off' ? null : Number(value), color });
    if (failure) setError(failure);
  };
  const inputStyle = [styles.input, { borderWidth: 1, borderColor: t.line, paddingHorizontal: 12, borderRadius: 9, color: t.ink, backgroundColor: t.bg }];
  return (
    <View style={{ gap: 12 }}>
      <Txt weight="bold">Counter name</Txt>
      <TextInput accessibilityLabel="Counter name" value={name} maxLength={64} onChangeText={setName} style={inputStyle} placeholder="Evening mantra" placeholderTextColor={t.muted} />
      <Txt weight="bold">Round target</Txt>
      <View style={styles.pills}>{['Off', '50', '100', '108', 'Custom'].map((option) => <Pill key={option} label={option} selected={option === choice} onPress={() => setChoice(option)} />)}</View>
      {choice === 'Custom' && <TextInput accessibilityLabel="Custom round target" keyboardType="numeric" inputMode="numeric" value={target} onChangeText={setTarget} style={inputStyle} placeholder="1–999,999" placeholderTextColor={t.muted} />}
      <Txt weight="bold">Accent color</Txt>
      <View style={styles.pills}>{colors.map((item) => <Pill key={item} label={item[0].toUpperCase() + item.slice(1)} icon={color === item ? 'checkmark' : undefined} selected={color === item} onPress={() => setColor(item)} />)}</View>
      {!!error && <Txt accessibilityLiveRegion="polite" style={{ color: t.rose }}>{error}</Txt>}
      <View style={[styles.pills, { justifyContent: 'flex-end' }]}>
        <Button onPress={onCancel}>Cancel</Button><Button kind="solid" onPress={save}>Save counter</Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { padding: 19 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  search: { minHeight: 48, paddingHorizontal: 12, borderWidth: 1, borderRadius: 11, flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  input: { fontFamily: 'DMRegular', fontSize: 15, minHeight: 43 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  listRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, gap: 12, paddingVertical: 12, minHeight: 62 },
  listMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46 },
  label: { fontSize: 17 },
});
