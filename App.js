import { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView, StyleSheet, Animated, Easing, Vibration, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { PACKS, PACK_NAMES, PACK_BY_NAME, TOTAL_PAIRS } from './src/words';

/* ---------- Design tokens ----------
   One committed dark look: the game is usually played in the evening, and a dark,
   evenly lit screen gives away less in reflections than a bright one. */
const C = {
  bg: '#0A0C17',
  bg2: '#121531',
  surface: '#171B36',
  surface2: '#20264A',
  line: '#2C335C',
  ink: '#F5F3FF',
  muted: '#9AA0C6',
  gold: '#FFC34D',      // primary action and highlight
  goldInk: '#1B1405',
  coral: '#FF5C7A',     // imposter, used only after the reveal
  mint: '#3DDC97',      // good outcomes
};
const F = {
  display: 'BricolageGrotesque_800ExtraBold',
  displaySemi: 'BricolageGrotesque_600SemiBold',
  body: 'Inter_400Regular',
  bodySemi: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
};
const AVATAR_COLORS = ['#FFC34D', '#FF7A45', '#4CC9F0', '#3DDC97', '#C77DFF', '#FF4F8B', '#9BE564', '#7AA2FF', '#F7A072', '#48CAE4', '#FFD23F', '#06D6A0'];

const STORE_KEY = 'imposter-word-game-v1';
const DEFAULT_SETTINGS = { imposters: 1, mode: 'blank', hint: true, knows: true, timer: 120, cats: PACK_NAMES, custom: '' };
const SAMPLE_PLAYERS = ['Aarav', 'Maya', 'Kabir', 'Zoe', 'Ishaan'];

const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const tap = () => Haptics.selectionAsync().catch(() => {});
const maxImposters = (n) => Math.max(1, Math.floor((n - 1) / 2));
const colorFor = (players, name) => AVATAR_COLORS[Math.max(0, players.indexOf(name)) % AVATAR_COLORS.length];

function parseCustom(text) {
  return text.split('\n')
    .map((l) => l.split(/[,/|]/).map((x) => x.trim()).filter(Boolean))
    .filter((p) => p.length >= 1)
    .map((p) => [p[0], p[1] || p[0]]);
}

export default function App() {
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_600SemiBold, BricolageGrotesque_800ExtraBold, Inter_400Regular, Inter_600SemiBold, Inter_700Bold,
  });
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {fontsLoaded ? <Game /> : <View style={{ flex: 1, backgroundColor: C.bg }} />}
    </SafeAreaProvider>
  );
}

function Game() {
  const [loaded, setLoaded] = useState(false);
  const [players, setPlayers] = useState(SAMPLE_PLAYERS);
  const [sample, setSample] = useState(true);
  const [scores, setScores] = useState({});
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [used, setUsed] = useState([]);
  const [round, setRound] = useState(null);
  const [screen, setScreen] = useState('setup');
  const [error, setError] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(STORE_KEY).then((raw) => {
      if (!raw) return;
      try {
        const d = JSON.parse(raw);
        if (Array.isArray(d.players)) { setPlayers(d.players); setSample(false); }
        setScores(d.scores || {});
        const st = { ...DEFAULT_SETTINGS, ...(d.settings || {}) };
        // Drop pack names from older versions of the app.
        st.cats = (st.cats || []).filter((c) => c === 'Custom' || PACK_BY_NAME[c]);
        if (!st.cats.length) st.cats = PACK_NAMES;
        setSettings(st);
        setUsed(d.used || []);
      } catch {}
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded || sample) return;
    AsyncStorage.setItem(STORE_KEY, JSON.stringify({ players, scores, settings, used: used.slice(-300) })).catch(() => {});
  }, [loaded, sample, players, scores, settings, used]);

  const update = (patch) => setSettings((st) => ({ ...st, ...patch }));

  function startRound() {
    setError('');
    if (players.length < 3) return setError('Add at least 3 players to start.');
    const pool = [];
    settings.cats.forEach((c) => (PACK_BY_NAME[c]?.pairs || []).forEach((pair) => pool.push({ cat: c, pair })));
    if (settings.cats.includes('Custom')) parseCustom(settings.custom).forEach((pair) => pool.push({ cat: 'Your words', pair }));
    if (!pool.length) return setError('Pick at least one word pack, or add your own words.');

    let fresh = pool.filter((x) => !used.includes(x.pair.join('|')));
    let nextUsed = used;
    if (!fresh.length) { fresh = pool; nextUsed = []; }
    const choice = pick(fresh);
    setUsed([...nextUsed, choice.pair.join('|')]);

    const flip = Math.random() < 0.5;
    const word = flip ? choice.pair[1] : choice.pair[0];
    const alt = flip ? choice.pair[0] : choice.pair[1];
    const n = Math.min(settings.imposters, maxImposters(players.length));
    const idx = players.map((_, i) => i);
    const imposters = shuffle(idx).slice(0, n);
    const order = shuffle(idx);
    if (imposters.includes(order[0]) && Math.random() < 0.6) {
      const k = order.findIndex((i) => !imposters.includes(i));
      [order[0], order[k]] = [order[k], order[0]];
    }
    setScores((sc) => { const o = { ...sc }; players.forEach((p) => { if (!(p in o)) o[p] = 0; }); return o; });
    setSample(false);
    setRound({ cat: choice.cat, word, alt, imposters, order, revealIdx: 0, accused: null, guessed: null, deltas: null });
    setScreen('pass');
  }

  function quitRound() { setRound(null); setScreen('setup'); }

  function finishRound(guessed) {
    const r = round;
    const caught = r.imposters.includes(r.accused);
    const d = {};
    if (!caught) r.imposters.forEach((i) => { d[players[i]] = 3; });
    else if (guessed) d[players[r.accused]] = 2;
    else players.forEach((p, i) => { if (!r.imposters.includes(i)) d[p] = 1; });
    setScores((sc) => { const o = { ...sc }; Object.entries(d).forEach(([p, v]) => { o[p] = (o[p] || 0) + v; }); return o; });
    setRound({ ...r, guessed, deltas: d });
  }

  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  const common = { players, settings, round, setRound, setScreen, quitRound };
  let body;
  if (screen === 'setup') {
    body = (
      <Setup {...common} sample={sample} scores={scores} error={error}
        onAdd={(name) => {
          const v = name.trim(); if (!v) return false;
          const list = sample ? [] : players;
          if (list.some((p) => p.toLowerCase() === v.toLowerCase())) { setError(`${v} is already playing.`); return false; }
          setError(''); setSample(false); setPlayers([...list, v]); return true;
        }}
        onRemove={(i) => {
          const next = players.filter((_, k) => k !== i);
          setSample(false); setPlayers(next);
          update({ imposters: Math.min(settings.imposters, maxImposters(next.length)) });
        }}
        update={update} onStart={startRound} onResetScores={() => setScores({})}
      />
    );
  } else if (screen === 'pass') body = <Pass key={`pass-${round.revealIdx}`} {...common} />;
  else if (screen === 'reveal') body = <Reveal key={`rev-${round.revealIdx}`} {...common} />;
  else if (screen === 'clues') body = <Clues {...common} />;
  else if (screen === 'vote') body = <Vote {...common} />;
  else body = <Result {...common} scores={scores} onGuess={finishRound} onAgain={startRound} />;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <LinearGradient colors={['#1C1838', C.bg]} style={StyleSheet.absoluteFill} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 0.55 }} />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right', 'bottom']}>
        {round ? <KeepAwake /> : null}
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {body}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

function KeepAwake() { useKeepAwake(); return null; }

/* ---------- Small building blocks ---------- */
function useEntrance(deps = []) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] };
}

function Btn({ title, onPress, variant = 'gold', disabled, sub }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (x) => Animated.spring(scale, { toValue: x, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  const bg = variant === 'gold' ? s.btnGold : variant === 'coral' ? s.btnCoral : s.btnGhost;
  const tx = variant === 'ghost' ? s.btnGhostText : s.btnText;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable accessibilityRole="button" disabled={disabled}
        onPressIn={() => to(0.96)} onPressOut={() => to(1)}
        onPress={() => { tap(); onPress(); }}
        style={[s.btn, bg, disabled && { opacity: 0.4 }]}>
        <Text style={tx}>{title}</Text>
        {sub ? <Text style={[s.btnSub, variant === 'ghost' && { color: C.muted }]}>{sub}</Text> : null}
      </Pressable>
    </Animated.View>
  );
}
function LinkBtn({ title, onPress }) {
  return <Pressable onPress={onPress} style={s.link} hitSlop={8}><Text style={s.linkText}>{title}</Text></Pressable>;
}
function Section({ title, right, children }) {
  return (
    <View style={s.section}>
      <View style={s.sectionHead}>
        <Text style={s.sectionTitle}>{title}</Text>
        {right}
      </View>
      {children}
    </View>
  );
}
function Avatar({ name, color, size = 40 }) {
  return (
    <View style={[s.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[s.avatarText, { fontSize: size * 0.45 }]}>{(name || '?').trim().charAt(0).toUpperCase()}</Text>
    </View>
  );
}
function Mask({ size = 64 }) {
  // A simple masquerade mark: gold disc with two slanted eye slits.
  const eyeW = size * 0.26, eyeH = size * 0.13;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: size * 0.1 }}>
      <View style={{ width: eyeW, height: eyeH, borderRadius: eyeH, backgroundColor: C.bg, transform: [{ rotate: '14deg' }], marginTop: -size * 0.05 }} />
      <View style={{ width: eyeW, height: eyeH, borderRadius: eyeH, backgroundColor: C.bg, transform: [{ rotate: '-14deg' }], marginTop: -size * 0.05 }} />
    </View>
  );
}
function Seg({ options, value, onChange, maxEnabled }) {
  return (
    <View style={s.seg}>
      {options.map(([v, label]) => {
        const on = v === value; const disabled = maxEnabled != null && v > maxEnabled;
        return (
          <Pressable key={String(v)} disabled={disabled} onPress={() => { tap(); onChange(v); }}
            style={[s.segBtn, on && s.segOn, disabled && { opacity: 0.3 }]} accessibilityState={{ selected: on, disabled }}>
            <Text style={[s.segText, on && s.segTextOn]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
function Toggle({ title, hint, value, onChange }) {
  return (
    <Pressable style={s.toggleRow} onPress={() => { tap(); onChange(!value); }} accessibilityRole="switch" accessibilityState={{ checked: value }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.rowTitle}>{title}</Text>
        {hint ? <Text style={s.hint}>{hint}</Text> : null}
      </View>
      <View style={[s.switch, value && s.switchOn]}><View style={[s.knob, value && s.knobOn]} /></View>
    </Pressable>
  );
}
function Progress({ total, idx }) {
  return (
    <View style={s.progress}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[s.dot, i < idx && s.dotDone, i === idx && s.dotNow]} />
      ))}
    </View>
  );
}

/* ---------- Setup / home ---------- */
function Setup({ players, sample, scores, settings, error, onAdd, onRemove, update, onStart, onResetScores }) {
  const [name, setName] = useState('');
  const [rulesOpen, setRulesOpen] = useState(false);
  const maxI = maxImposters(players.length);
  const hasScores = Object.values(scores).some((v) => v > 0);
  const add = () => { if (onAdd(name)) setName(''); };
  const customCount = parseCustom(settings.custom).length;
  const packCount = settings.cats.filter((c) => PACK_BY_NAME[c]).length;
  const wordCount = settings.cats.reduce((n, c) => n + (PACK_BY_NAME[c]?.pairs.length || 0), 0) + (settings.cats.includes('Custom') ? customCount : 0);
  const heroStyle = useEntrance();

  // Gentle breathing glow behind the logo
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.delay(500),
    ]));
    loop.start(); return () => loop.stop();
  }, [glow]);

  const n = Math.min(settings.imposters, maxI);
  const togglePack = (c) => { tap(); const on = settings.cats.includes(c); update({ cats: on ? settings.cats.filter((x) => x !== c) : [...settings.cats, c] }); };

  return (
    <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
      <Animated.View style={[s.hero, heroStyle]}>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={[s.logoRing, { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }), transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }] }]} />
          <Mask size={72} />
        </View>
        <Text style={s.logo}>IMPOSTER</Text>
        <Text style={s.tagline}>Everyone knows the word. Except one of you.</Text>
      </Animated.View>

      <Btn title="Start game" sub={`${players.length} players · ${n} imposter${n > 1 ? 's' : ''} · ${wordCount} words`} onPress={onStart} />
      {error ? <Text style={s.error}>{error}</Text> : null}

      <Section title="Players" right={<Text style={s.count}>{players.length}</Text>}>
        {sample ? <Text style={s.hint}>These are example names. Add your own and they'll be replaced.</Text> : null}
        <View style={s.playerGrid}>
          {players.length === 0 ? <Text style={s.muted}>No players yet. Add everyone who's playing.</Text> : null}
          {players.map((p, i) => (
            <View key={p} style={s.playerChip}>
              <Avatar name={p} color={AVATAR_COLORS[i % AVATAR_COLORS.length]} size={30} />
              <Text style={s.playerName} numberOfLines={1}>{p}</Text>
              <Pressable onPress={() => onRemove(i)} hitSlop={10} accessibilityLabel={`Remove ${p}`} style={s.chipX}>
                <Text style={s.chipXText}>×</Text>
              </Pressable>
            </View>
          ))}
        </View>
        <View style={s.addRow}>
          <TextInput value={name} onChangeText={setName} onSubmitEditing={add} placeholder="Add a player"
            placeholderTextColor={C.muted} maxLength={20} style={[s.input, { flex: 1 }]} returnKeyType="done" blurOnSubmit={false} />
          <Pressable onPress={add} style={s.addBtn} accessibilityLabel="Add player"><Text style={s.addBtnText}>+</Text></Pressable>
        </View>
      </Section>

      <Section title="Word packs" right={
        <Pressable hitSlop={8} onPress={() => { tap(); update({ cats: packCount === PACKS.length ? [] : [...PACK_NAMES, ...(settings.cats.includes('Custom') ? ['Custom'] : [])] }); }}>
          <Text style={s.linkGold}>{packCount === PACKS.length ? 'Clear all' : 'Select all'}</Text>
        </Pressable>}>
        <Text style={s.hint}>{TOTAL_PAIRS} word pairs in {PACKS.length} packs. Tap to switch a pack on or off.</Text>
        <View style={s.packGrid}>
          {PACKS.map((p) => {
            const on = settings.cats.includes(p.name);
            return (
              <Pressable key={p.name} onPress={() => togglePack(p.name)} accessibilityState={{ selected: on }}
                style={[s.pack, on && { borderColor: p.color, backgroundColor: C.surface2 }]}>
                <View style={[s.packStripe, { backgroundColor: on ? p.color : C.line }]} />
                <Text style={[s.packName, !on && { color: C.muted }]} numberOfLines={2}>{p.name}</Text>
                <View style={s.packFoot}>
                  <Text style={s.packCount}>{p.pairs.length} words</Text>
                  <View style={[s.check, on && { backgroundColor: p.color, borderColor: p.color }]}>{on ? <Text style={s.checkMark}>✓</Text> : null}</View>
                </View>
              </Pressable>
            );
          })}
          <Pressable onPress={() => togglePack('Custom')} accessibilityState={{ selected: settings.cats.includes('Custom') }}
            style={[s.pack, s.packCustom, settings.cats.includes('Custom') && { borderColor: C.gold, backgroundColor: C.surface2 }]}>
            <View style={[s.packStripe, { backgroundColor: settings.cats.includes('Custom') ? C.gold : C.line }]} />
            <Text style={s.packName}>Your words</Text>
            <View style={s.packFoot}>
              <Text style={s.packCount}>{customCount} added</Text>
              <View style={[s.check, settings.cats.includes('Custom') && { backgroundColor: C.gold, borderColor: C.gold }]}>{settings.cats.includes('Custom') ? <Text style={s.checkMark}>✓</Text> : null}</View>
            </View>
          </Pressable>
        </View>
        {settings.cats.includes('Custom') ? (
          <View style={{ gap: 6 }}>
            <TextInput multiline value={settings.custom} onChangeText={(t) => update({ custom: t })}
              placeholder={'One pair per line, e.g.\nOffice canteen, Food court\nGoa trip, Manali trip'} placeholderTextColor={C.muted}
              style={[s.input, { minHeight: 96, textAlignVertical: 'top' }]} />
            <Text style={s.hint}>Write "word, similar word". Inside jokes work great here.</Text>
          </View>
        ) : null}
      </Section>

      <Section title="Rules">
        <View style={s.setting}>
          <Text style={s.rowTitle}>What the imposter gets</Text>
          <Seg value={settings.mode} onChange={(v) => update({ mode: v })} options={[['blank', 'No word'], ['similar', 'A similar word']]} />
          <Text style={s.hint}>{settings.mode === 'blank'
            ? "The imposter is told they're the imposter and sees the category as a hint."
            : 'The imposter gets a close word (Samosa vs Kachori) and may not realise they are the odd one out.'}</Text>
        </View>
        {settings.mode === 'similar' ? (
          <Toggle title="Imposter knows their role" hint={'Off is the classic "Undercover" style.'} value={settings.knows} onChange={(v) => update({ knows: v })} />
        ) : null}
        <Toggle title="Show the category to everyone"
          hint={settings.mode === 'blank' ? 'The imposter always gets it. This shows it to the crew too.' : 'Gives the imposter a fighting chance.'}
          value={settings.hint} onChange={(v) => update({ hint: v })} />
        <View style={s.setting}>
          <Text style={s.rowTitle}>Imposters</Text>
          <Seg value={settings.imposters} onChange={(v) => update({ imposters: v })} maxEnabled={maxI} options={[[1, '1'], [2, '2'], [3, '3']]} />
          {maxI < 3 ? <Text style={s.hint}>Up to {maxI} with {players.length} players.</Text> : null}
        </View>
        <View style={s.setting}>
          <Text style={s.rowTitle}>Discussion timer</Text>
          <Seg value={settings.timer} onChange={(v) => update({ timer: v })} options={[[60, '1 min'], [120, '2 min'], [180, '3 min'], [0, 'Off']]} />
        </View>
      </Section>

      {hasScores ? (
        <Section title="Scoreboard" right={<LinkBtn title="Reset" onPress={onResetScores} />}>
          <ScoreTable players={players} scores={scores} />
        </Section>
      ) : null}

      <Section title="How to play" right={<Pressable hitSlop={8} onPress={() => setRulesOpen((o) => !o)}><Text style={s.linkGold}>{rulesOpen ? 'Hide' : 'Show'}</Text></Pressable>}>
        {rulesOpen ? [
          'Pass the phone around. Each player presses and holds the card to see their secret, then hands it on.',
          'Everyone gets the same word except the imposter.',
          'In the order shown, each person says one word linked to their secret word. Go round twice.',
          'Discuss, then point at your suspect on the count of three. The player with the most votes is accused.',
          'Catch the imposter and every crew member scores 1, unless the imposter then guesses the word and steals 2. If the imposter escapes, each imposter scores 3.',
        ].map((t, i) => (
          <View key={i} style={s.ruleRow}><Text style={s.ruleNum}>{i + 1}</Text><Text style={[s.muted, { flex: 1 }]}>{t}</Text></View>
        )) : <Text style={s.hint}>Five steps, two minutes to learn.</Text>}
      </Section>
    </ScrollView>
  );
}

/* ---------- Pass ---------- */
function Pass({ players, round, setScreen, quitRound }) {
  const name = players[round.revealIdx];
  const enter = useEntrance();
  return (
    <View style={s.stage}>
      <Progress total={players.length} idx={round.revealIdx} />
      <Animated.View style={[{ alignItems: 'center', gap: 14 }, enter]}>
        <Text style={s.eyebrow}>HAND THE PHONE TO</Text>
        <Avatar name={name} color={colorFor(players, name)} size={96} />
        <Text style={s.bigName} numberOfLines={2}>{name}</Text>
        <Text style={[s.muted, s.center]}>Everyone else, look away.</Text>
      </Animated.View>
      <Btn title={`I'm ${name}`} sub="Show my secret" onPress={() => setScreen('reveal')} />
      <LinkBtn title="End round" onPress={quitRound} />
    </View>
  );
}

/* ---------- Reveal ----------
   Every player's card looks, moves and buzzes the same. Only the words differ,
   so nobody can tell the imposter from colour, glare, layout or vibration. */
function Reveal({ players, settings, round, setRound, setScreen }) {
  const [seen, setSeen] = useState(false);
  const flip = useRef(new Animated.Value(0)).current;
  const i = round.revealIdx;
  const last = i === players.length - 1;
  const isImp = round.imposters.includes(i);

  let label = 'YOUR SECRET WORD';
  let main = round.word;
  let footLabel = settings.hint ? 'CATEGORY' : 'YOUR TURN';
  let footText = settings.hint ? round.cat : 'One-word clue, no spelling it out';
  let note = 'Give clues that prove you know it, without giving it away.';
  if (isImp && settings.mode === 'blank') {
    label = 'YOU ARE THE'; main = 'IMPOSTER';
    footLabel = 'YOUR HINT · CATEGORY'; footText = round.cat;
    note = 'You have no word. Listen, blend in and work it out.';
  } else if (isImp && settings.mode === 'similar') {
    main = round.alt;
    if (settings.knows) { label = "YOU'RE THE IMPOSTER · DECOY WORD"; note = 'Everyone else has a different, related word.'; }
  }

  const open = () => {
    setSeen(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.timing(flip, { toValue: 1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  };
  const close = () => Animated.timing(flip, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();

  const frontStyle = {
    opacity: flip.interpolate({ inputRange: [0, 0.5, 0.51, 1], outputRange: [1, 1, 0, 0] }),
    transform: [{ perspective: 900 }, { rotateY: flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }],
  };
  const backStyle = {
    opacity: flip.interpolate({ inputRange: [0, 0.5, 0.51, 1], outputRange: [0, 0, 1, 1] }),
    transform: [{ perspective: 900 }, { rotateY: flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] }) }],
  };

  return (
    <View style={s.stage}>
      <Progress total={players.length} idx={i} />
      <Text style={[s.eyebrow, s.center]}>{players[i].toUpperCase()}'S SECRET</Text>
      <Pressable onPressIn={open} onPressOut={close} delayLongPress={100000}
        accessibilityRole="button" accessibilityLabel="Press and hold to see your secret" style={s.cardWrap}>
        <Animated.View style={[s.card, s.cardFront, frontStyle]}>
          <Mask size={72} />
          <Text style={s.cardHold}>PRESS & HOLD</Text>
          <Text style={s.cardHoldSub}>Let go to hide</Text>
        </Animated.View>
        <Animated.View style={[s.card, s.cardBack, backStyle]}>
          <Text style={s.cardLabel}>{label}</Text>
          <Text style={s.cardWord} adjustsFontSizeToFit numberOfLines={2} minimumFontScale={0.6}>{main}</Text>
          <View style={s.cardFoot}>
            <Text style={s.cardFootLabel}>{footLabel}</Text>
            <Text style={s.cardFootText}>{footText}</Text>
          </View>
          <Text style={s.cardNote}>{note}</Text>
        </Animated.View>
      </Pressable>
      <Btn disabled={!seen} variant={seen ? 'gold' : 'ghost'}
        title={last ? "Everyone's seen it. Start clues" : `Done, pass to ${players[i + 1]}`}
        onPress={() => {
          if (last) setScreen('clues');
          else { setRound({ ...round, revealIdx: i + 1 }); setScreen('pass'); }
        }} />
    </View>
  );
}

/* ---------- Clues ---------- */
function Clues({ players, settings, round, setScreen, quitRound }) {
  const [left, setLeft] = useState(settings.timer);
  const [running, setRunning] = useState(false);
  const ref = useRef(null);
  const enter = useEntrance();

  useEffect(() => {
    if (!running) return;
    ref.current = setInterval(() => {
      setLeft((t) => {
        if (t <= 1) {
          clearInterval(ref.current); setRunning(false);
          Vibration.vibrate([0, 400, 150, 400]);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(ref.current);
  }, [running]);

  const toggleLabel = running ? 'Pause' : left === 0 ? "Time's up" : left === settings.timer ? 'Start timer' : 'Resume';
  const pct = settings.timer ? left / settings.timer : 0;
  const first = players[round.order[0]];

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <Animated.View style={[{ gap: 6 }, enter]}>
        <Text style={s.eyebrow}>{settings.hint ? `CATEGORY · ${round.cat.toUpperCase()}` : 'CLUE ROUND'}</Text>
        <Text style={s.h1}>{first} goes first</Text>
        <Text style={s.muted}>One word each, linked to your secret. Go round twice. Never say the word itself.</Text>
      </Animated.View>

      <Section title="Order">
        {round.order.map((idx, k) => (
          <View key={idx} style={[s.orderRow, k === 0 && s.orderFirst]}>
            <Text style={s.orderNum}>{k + 1}</Text>
            <Avatar name={players[idx]} color={colorFor(players, players[idx])} size={32} />
            <Text style={s.rowTitle}>{players[idx]}</Text>
          </View>
        ))}
      </Section>

      {settings.timer ? (
        <Section title="Discussion">
          <Text style={[s.timer, left <= 10 && { color: C.coral }]}>{fmt(left)}</Text>
          <View style={s.bar}><View style={[s.barFill, { width: `${pct * 100}%`, backgroundColor: left <= 10 ? C.coral : C.gold }]} /></View>
          <View style={s.btnRow}>
            <View style={{ flex: 1 }}><Btn variant="ghost" title={toggleLabel} disabled={left === 0} onPress={() => setRunning((r) => !r)} /></View>
            <View style={{ flex: 1 }}><Btn variant="ghost" title="Reset" onPress={() => { setRunning(false); setLeft(settings.timer); }} /></View>
          </View>
        </Section>
      ) : null}

      <Btn title="Time to vote" onPress={() => { setRunning(false); setScreen('vote'); }} />
      <LinkBtn title="End round" onPress={quitRound} />
    </ScrollView>
  );
}

/* ---------- Vote ---------- */
function Vote({ players, round, setRound, setScreen }) {
  const acc = round.accused;
  const enter = useEntrance();
  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <Animated.View style={[{ gap: 6 }, enter]}>
        <Text style={s.eyebrow}>VOTE</Text>
        <Text style={s.h1}>Who's the imposter?</Text>
        <Text style={s.muted}>On three, everyone points at a suspect. Tap whoever got the most votes. Tied? Argue it out and vote again.</Text>
      </Animated.View>
      <View style={s.voteGrid}>
        {players.map((p, i) => {
          const on = acc === i;
          return (
            <Pressable key={p} onPress={() => { tap(); setRound({ ...round, accused: i }); }}
              style={[s.voteBtn, on && s.voteOn]} accessibilityState={{ selected: on }}>
              <Avatar name={p} color={colorFor(players, p)} size={48} />
              <Text style={s.voteText} numberOfLines={1}>{p}</Text>
            </Pressable>
          );
        })}
      </View>
      <Btn disabled={acc == null} title={acc == null ? 'Pick a suspect' : `Accuse ${players[acc]}`} onPress={() => setScreen('result')} />
      <LinkBtn title="Back to clues" onPress={() => setScreen('clues')} />
    </ScrollView>
  );
}

/* ---------- Result ---------- */
function Result({ players, settings, round, scores, onGuess, onAgain, quitRound }) {
  const accName = players[round.accused];
  const caught = round.imposters.includes(round.accused);
  const impNames = round.imposters.map((i) => players[i]);
  const others = impNames.filter((n) => n !== accName);
  const needGuess = caught && round.deltas == null;

  useEffect(() => { if (!caught && round.deltas == null) onGuess(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Drum-roll: name pops in after a short pause
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(450),
      Animated.spring(pop, { toValue: 1, useNativeDriver: true, friction: 5, tension: 70 }),
    ]).start();
    const t = setTimeout(() => Haptics.notificationAsync(caught ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {}), 450);
    return () => clearTimeout(t);
  }, [pop, caught]);

  const altLabel = settings.mode === 'similar' ? "IMPOSTER'S WORD" : 'CATEGORY';
  const altVal = settings.mode === 'similar' ? round.alt : round.cat;
  const tone = caught ? C.mint : C.coral;

  let sub = '';
  if (impNames.length > 1) sub = `The imposters were ${impNames.join(' and ')}.`;
  if (caught && others.length) sub += ` ${others.join(' and ')} got away.`;

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <View style={[s.spotlight, { borderColor: tone }]}>
        <LinearGradient colors={[caught ? 'rgba(61,220,151,0.18)' : 'rgba(255,92,122,0.22)', 'rgba(0,0,0,0)']} style={StyleSheet.absoluteFill} />
        <Text style={[s.stamp, { color: tone, borderColor: tone }]}>{caught ? 'IMPOSTER CAUGHT' : 'IMPOSTER ESCAPED'}</Text>
        <Animated.View style={{ alignItems: 'center', gap: 10, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
          {caught ? (
            <>
              <Avatar name={accName} color={C.coral} size={84} />
              <Text style={s.resultName}>{accName}</Text>
              <Text style={[s.resultLine, { color: C.coral }]}>was the imposter</Text>
            </>
          ) : (
            <>
              <Text style={s.resultSmall}>{accName} was innocent.{'\n'}The imposter was</Text>
              <View style={s.impRow}>
                {impNames.map((n) => (
                  <View key={n} style={{ alignItems: 'center', gap: 6 }}>
                    <Avatar name={n} color={C.coral} size={impNames.length > 1 ? 64 : 84} />
                    <Text style={[s.resultName, impNames.length > 1 && { fontSize: 28 }]}>{n}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </Animated.View>
        {sub ? <Text style={[s.muted, s.center]}>{sub.trim()}</Text> : null}
      </View>

      {needGuess ? (
        <Section title="Last chance">
          <Text style={s.h2}>{accName}, guess the word</Text>
          <Text style={s.muted}>Say your guess out loud. The group decides if it's right. The word stays hidden until you choose.</Text>
          <View style={s.btnRow}>
            <View style={{ flex: 1 }}><Btn title="Got it" onPress={() => onGuess(true)} /></View>
            <View style={{ flex: 1 }}><Btn variant="ghost" title="Wrong" onPress={() => onGuess(false)} /></View>
          </View>
        </Section>
      ) : round.deltas ? (
        <>
          <View style={s.wordsRow}>
            <View style={s.wordBox}><Text style={s.eyebrow}>CREW WORD</Text><Text style={s.wordBig}>{round.word}</Text></View>
            <View style={s.wordBox}><Text style={s.eyebrow}>{altLabel}</Text><Text style={s.wordBig}>{altVal}</Text></View>
          </View>
          <Text style={[s.muted, s.center]}>{caught
            ? (round.guessed ? `${accName} guessed it and steals 2 points.` : `${accName} couldn't guess it. Crew scores 1 point each.`)
            : 'Each imposter scores 3 points.'}</Text>
          <Section title="Scoreboard">
            <ScoreTable players={players} scores={scores} deltas={round.deltas} imposters={impNames} />
          </Section>
          <Btn title="Next round" onPress={onAgain} />
          <Btn variant="ghost" title="Change players or rules" onPress={quitRound} />
        </>
      ) : null}
    </ScrollView>
  );
}

function ScoreTable({ players, scores, deltas = {}, imposters = [] }) {
  const rows = players.map((p) => [p, scores[p] || 0]).sort((a, b) => b[1] - a[1]);
  const top = rows.length ? rows[0][1] : 0;
  return (
    <View>
      {rows.map(([p, v], k) => (
        <View key={p} style={[s.scoreRow, k === rows.length - 1 && { borderBottomWidth: 0 }]}>
          <Text style={s.rank}>{k + 1}</Text>
          <Avatar name={p} color={colorFor(players, p)} size={28} />
          <View style={s.scoreName}>
            <Text style={[s.rowTitle, v === top && top > 0 && { color: C.gold }]} numberOfLines={1}>{p}</Text>
            {imposters.includes(p) ? <View style={s.tag}><Text style={s.tagText}>IMPOSTER</Text></View> : null}
          </View>
          {deltas[p] ? <Text style={s.delta}>+{deltas[p]}</Text> : null}
          <Text style={s.scoreVal}>{v}</Text>
        </View>
      ))}
    </View>
  );
}

/* ---------- Styles ---------- */
const s = StyleSheet.create({
  scroll: { padding: 18, paddingBottom: 48, gap: 18, maxWidth: 560, width: '100%', alignSelf: 'center' },
  stage: { flex: 1, padding: 18, gap: 22, justifyContent: 'center', maxWidth: 560, width: '100%', alignSelf: 'center' },
  center: { textAlign: 'center' },

  hero: { alignItems: 'center', gap: 10, paddingTop: 34, paddingBottom: 4 },
  logoRing: { position: 'absolute', width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: C.gold },
  logo: { fontFamily: F.display, color: C.ink, fontSize: 52, letterSpacing: 2, marginTop: 8 },
  tagline: { fontFamily: F.body, color: C.muted, fontSize: 15, textAlign: 'center' },

  h1: { fontFamily: F.display, color: C.ink, fontSize: 34, lineHeight: 38 },
  h2: { fontFamily: F.display, color: C.ink, fontSize: 26, lineHeight: 30 },
  eyebrow: { fontFamily: F.bodyBold, color: C.muted, fontSize: 11, letterSpacing: 2 },
  muted: { fontFamily: F.body, color: C.muted, fontSize: 15, lineHeight: 22 },
  hint: { fontFamily: F.body, color: C.muted, fontSize: 13, lineHeight: 19 },
  rowTitle: { fontFamily: F.bodySemi, color: C.ink, fontSize: 16 },
  error: { fontFamily: F.bodySemi, color: C.coral, fontSize: 15, textAlign: 'center' },

  section: { backgroundColor: C.surface, borderColor: C.line, borderWidth: 1, borderRadius: 20, padding: 18, gap: 14 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontFamily: F.displaySemi, color: C.ink, fontSize: 20 },
  count: { fontFamily: F.bodyBold, color: C.goldInk, backgroundColor: C.gold, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2, overflow: 'hidden', fontSize: 13 },
  setting: { gap: 8 },

  btn: { paddingVertical: 16, paddingHorizontal: 20, borderRadius: 16, alignItems: 'center', gap: 2 },
  btnGold: { backgroundColor: C.gold, shadowColor: C.gold, shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  btnCoral: { backgroundColor: C.coral },
  btnGhost: { backgroundColor: 'transparent', borderColor: C.line, borderWidth: 1.5 },
  btnText: { fontFamily: F.display, color: C.goldInk, fontSize: 20 },
  btnGhostText: { fontFamily: F.bodySemi, color: C.ink, fontSize: 16 },
  btnSub: { fontFamily: F.bodySemi, color: C.goldInk, opacity: 0.7, fontSize: 13 },
  btnRow: { flexDirection: 'row', gap: 10 },
  link: { alignSelf: 'center', padding: 6 },
  linkText: { fontFamily: F.body, color: C.muted, textDecorationLine: 'underline', fontSize: 14 },
  linkGold: { fontFamily: F.bodySemi, color: C.gold, fontSize: 14 },

  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: F.display, color: '#14101F' },
  playerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  playerChip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.surface2, borderRadius: 999, paddingLeft: 4, paddingRight: 6, paddingVertical: 4, maxWidth: '100%' },
  playerName: { fontFamily: F.bodySemi, color: C.ink, fontSize: 15, flexShrink: 1 },
  chipX: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  chipXText: { color: C.muted, fontSize: 20, lineHeight: 22 },
  addRow: { flexDirection: 'row', gap: 8 },
  addBtn: { backgroundColor: C.gold, borderRadius: 14, width: 52, alignItems: 'center', justifyContent: 'center' },
  addBtnText: { fontFamily: F.display, color: C.goldInk, fontSize: 28, lineHeight: 32 },
  input: { fontFamily: F.body, color: C.ink, backgroundColor: C.bg2, borderColor: C.line, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },

  packGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pack: { flexBasis: '47%', flexGrow: 1, minHeight: 92, backgroundColor: C.bg2, borderColor: C.line, borderWidth: 1.5, borderRadius: 16, padding: 12, paddingTop: 16, gap: 6, overflow: 'hidden', justifyContent: 'space-between' },
  packCustom: { borderStyle: 'dashed' },
  packStripe: { position: 'absolute', top: 0, left: 0, right: 0, height: 5 },
  packName: { fontFamily: F.displaySemi, color: C.ink, fontSize: 17, lineHeight: 20 },
  packFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  packCount: { fontFamily: F.body, color: C.muted, fontSize: 12 },
  check: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: '#14101F', fontSize: 13, fontFamily: F.bodyBold },

  seg: { flexDirection: 'row', backgroundColor: C.bg2, borderRadius: 14, padding: 4, gap: 4 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  segOn: { backgroundColor: C.surface2, borderWidth: 1, borderColor: C.gold },
  segText: { fontFamily: F.bodySemi, color: C.muted, fontSize: 14 },
  segTextOn: { color: C.ink },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  switch: { width: 50, height: 30, borderRadius: 15, backgroundColor: C.line, padding: 3 },
  switchOn: { backgroundColor: C.gold },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.ink },
  knobOn: { transform: [{ translateX: 20 }], backgroundColor: C.goldInk },
  ruleRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  ruleNum: { fontFamily: F.display, color: C.gold, fontSize: 18, width: 18 },

  progress: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 6 },
  dot: { width: 22, height: 6, borderRadius: 3, backgroundColor: C.line },
  dotDone: { backgroundColor: C.muted },
  dotNow: { backgroundColor: C.gold, width: 34 },
  bigName: { fontFamily: F.display, color: C.ink, fontSize: 52, lineHeight: 56, textAlign: 'center' },

  // The secret card: identical for every player.
  cardWrap: { width: '100%', maxWidth: 340, aspectRatio: 3 / 4, alignSelf: 'center' },
  card: { ...StyleSheet.absoluteFillObject, borderRadius: 26, padding: 24, alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden', borderWidth: 1.5 },
  cardFront: { backgroundColor: C.surface2, borderColor: C.line, gap: 14 },
  cardBack: { backgroundColor: C.surface2, borderColor: C.line, gap: 16 },
  cardHold: { fontFamily: F.bodyBold, color: C.ink, fontSize: 14, letterSpacing: 2.5, marginTop: 8 },
  cardHoldSub: { fontFamily: F.body, color: C.muted, fontSize: 13 },
  cardLabel: { fontFamily: F.bodyBold, color: C.muted, fontSize: 12, letterSpacing: 2, textAlign: 'center' },
  cardWord: { fontFamily: F.display, color: C.ink, fontSize: 44, lineHeight: 48, textAlign: 'center' },
  cardFoot: { backgroundColor: C.bg2, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 16, alignItems: 'center', gap: 2, alignSelf: 'stretch' },
  cardFootLabel: { fontFamily: F.bodyBold, color: C.muted, fontSize: 10, letterSpacing: 1.6 },
  cardFootText: { fontFamily: F.displaySemi, color: C.ink, fontSize: 18, textAlign: 'center' },
  cardNote: { fontFamily: F.body, color: C.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 250 },

  orderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 14 },
  orderFirst: { backgroundColor: C.surface2, borderWidth: 1, borderColor: C.gold },
  orderNum: { fontFamily: F.display, color: C.muted, fontSize: 16, width: 18, textAlign: 'center' },
  timer: { fontFamily: F.display, color: C.ink, fontSize: 72, textAlign: 'center', fontVariant: ['tabular-nums'] },
  bar: { height: 8, borderRadius: 4, backgroundColor: C.bg2, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },

  voteGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  voteBtn: { flexBasis: '30%', flexGrow: 1, backgroundColor: C.surface, borderColor: C.line, borderWidth: 1.5, borderRadius: 18, paddingVertical: 16, paddingHorizontal: 8, alignItems: 'center', gap: 8 },
  voteOn: { borderColor: C.gold, backgroundColor: C.surface2 },
  voteText: { fontFamily: F.bodySemi, color: C.ink, fontSize: 15 },

  spotlight: { borderWidth: 1.5, borderRadius: 24, padding: 22, alignItems: 'center', gap: 16, overflow: 'hidden', backgroundColor: C.surface },
  stamp: { fontFamily: F.bodyBold, fontSize: 12, letterSpacing: 2.5, borderWidth: 2, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, transform: [{ rotate: '-3deg' }] },
  resultName: { fontFamily: F.display, color: C.ink, fontSize: 40, lineHeight: 44, textAlign: 'center' },
  resultLine: { fontFamily: F.displaySemi, fontSize: 20 },
  resultSmall: { fontFamily: F.bodySemi, color: C.muted, fontSize: 16, lineHeight: 23, textAlign: 'center' },
  impRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 20 },
  wordsRow: { flexDirection: 'row', gap: 10 },
  wordBox: { flex: 1, backgroundColor: C.surface, borderColor: C.line, borderWidth: 1, borderRadius: 16, padding: 14, gap: 4 },
  wordBig: { fontFamily: F.display, color: C.ink, fontSize: 22, lineHeight: 26 },

  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  rank: { fontFamily: F.display, color: C.muted, fontSize: 15, width: 18, textAlign: 'center' },
  scoreName: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 },
  scoreVal: { fontFamily: F.display, color: C.ink, fontSize: 20, minWidth: 28, textAlign: 'right', fontVariant: ['tabular-nums'] },
  delta: { fontFamily: F.bodyBold, color: C.mint, fontSize: 13 },
  tag: { backgroundColor: C.coral, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { fontFamily: F.bodyBold, color: '#1A0A0E', fontSize: 9, letterSpacing: 1 },
});
