// src/features/match/Pitch.js
// Cancha de alineaciones con CAMISETAS (v3.2)
// - Cancha clara con líneas blancas, como pizarra de DT.
// - Cada jugador: camiseta con el color de su club (cuello con el color secundario),
//   dorsal grande en blanco y apellido en etiqueta amarilla.
// - Portero con camiseta verde. Goles, tarjetas y cambios como insignias.
// Usa fieldX/fieldY si el Núcleo los manda (0–100); si no, reparte por la formación.
import React, { memo, useMemo } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Rect, Line, Circle, Path, Defs, LinearGradient as SvgLinear, Stop } from 'react-native-svg';
import { useDesign } from '../../design/useDesign';
import { Txt, PressableScale } from '../../ui';
import EventIcon from './EventIcon';
import { positionGroup } from '../../api/profiles';

const GROUP_RANK = { gk: 0, df: 1, mf: 2, fw: 3, other: 2 };
const GK = { fill: '#1FA35C', trim: '#FFD60A' };
const TAG = '#FFD60A';

export function layoutStarters(starters, formation) {
  if (!starters?.length) return [];
  if (starters.every((p) => p.x !== null && p.y !== null)) {
    return starters.map((p) => ({ ...p, px: p.x / 100, py: p.y / 100, isGk: positionGroup(p.position) === 'gk' }));
  }
  const lines = [1, ...String(formation || '4-4-2').split('-').map((v) => parseInt(v, 10)).filter((v) => v > 0)];
  const total = lines.reduce((a, b) => a + b, 0);
  const sorted = [...starters].sort((a, b) => GROUP_RANK[positionGroup(a.position)] - GROUP_RANK[positionGroup(b.position)]);
  const fixedLines = total === sorted.length ? lines : [1, ...chunkEven(sorted.length - 1)];
  const out = [];
  let idx = 0;
  fixedLines.forEach((count, li) => {
    // py: 0 = arco propio (abajo) → 1 = ataque (arriba)
    const py = fixedLines.length === 1 ? 0.5 : 0.08 + (li / (fixedLines.length - 1)) * 0.79;
    for (let k = 0; k < count && idx < sorted.length; k += 1, idx += 1) {
      const px = count === 1 ? 0.5 : 0.12 + (k / (count - 1)) * 0.76;
      out.push({ ...sorted[idx], px, py, isGk: li === 0 });
    }
  });
  return out;
}

function chunkEven(n) {
  if (n <= 0) return [];
  const a = Math.round(n * 0.4);
  const b = Math.round(n * 0.4);
  return [a, b, n - a - b].filter((v) => v > 0);
}

const Field = memo(function Field({ w, h }) {
  const pad = 12;
  const iw = w - pad * 2;
  const ih = h - pad * 2;
  const bw = iw * 0.56;
  const bh = ih * 0.15;
  const sw = iw * 0.27;
  const sh = ih * 0.055;
  const l = '#FFFFFF';
  const lw = 2.2;
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
      <Defs>
        <SvgLinear id="f" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#E9EDF4" />
          <Stop offset="1" stopColor="#D9DFE9" />
        </SvgLinear>
      </Defs>
      <Rect x={0} y={0} width={w} height={h} fill="url(#f)" />
      {Array.from({ length: 14 }).map((_, i) => (
        <Rect key={i} x={0} y={(i * h) / 14} width={w} height={h / 28} fill="rgba(255,255,255,0.28)" />
      ))}
      <Rect x={pad} y={pad} width={iw} height={ih} rx={3} stroke={l} strokeWidth={lw} fill="none" />
      <Line x1={pad} y1={h / 2} x2={w - pad} y2={h / 2} stroke={l} strokeWidth={lw} />
      <Circle cx={w / 2} cy={h / 2} r={iw * 0.15} stroke={l} strokeWidth={lw} fill="none" />
      <Circle cx={w / 2} cy={h / 2} r={3} fill={l} />
      <Rect x={(w - bw) / 2} y={pad} width={bw} height={bh} stroke={l} strokeWidth={lw} fill="none" />
      <Rect x={(w - sw) / 2} y={pad} width={sw} height={sh} stroke={l} strokeWidth={lw} fill="none" />
      <Rect x={(w - bw) / 2} y={h - pad - bh} width={bw} height={bh} stroke={l} strokeWidth={lw} fill="none" />
      <Rect x={(w - sw) / 2} y={h - pad - sh} width={sw} height={sh} stroke={l} strokeWidth={lw} fill="none" />
      <Path d={`M ${w / 2 - iw * 0.1} ${pad + bh} A ${iw * 0.12} ${iw * 0.12} 0 0 0 ${w / 2 + iw * 0.1} ${pad + bh}`} stroke={l} strokeWidth={lw} fill="none" />
      <Path d={`M ${w / 2 - iw * 0.1} ${h - pad - bh} A ${iw * 0.12} ${iw * 0.12} 0 0 1 ${w / 2 + iw * 0.1} ${h - pad - bh}`} stroke={l} strokeWidth={lw} fill="none" />
    </Svg>
  );
});

// Silueta de camiseta (viewBox 100×96)
const Shirt = memo(function Shirt({ fill, trim, size }) {
  return (
    <Svg width={size} height={size * 0.96} viewBox="0 0 100 96">
      <Path d="M33 6 L43 2 Q50 9 57 2 L67 6 L95 21 L84 42 L73 36 L73 92 Q50 96 27 92 L27 36 L16 42 L5 21 Z" fill={fill} stroke="rgba(0,0,0,0.18)" strokeWidth={2} />
      <Path d="M5 21 L16 42 L27 36 L27 24 Z M95 21 L84 42 L73 36 L73 24 Z" fill="rgba(0,0,0,0.14)" />
      <Path d="M43 2 Q50 13 57 2" fill="none" stroke={trim} strokeWidth={5} />
      <Path d="M27 92 Q50 96 73 92" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={3} />
    </Svg>
  );
});

const Player = memo(function Player({ p, marks, color, trim, onPress }) {
  const size = 54;
  const fill = p.isGk ? GK.fill : color;
  const neck = p.isGk ? GK.trim : trim;
  const badges = (marks || []).filter((k) => k !== 'sub_in');
  const subbedIn = (marks || []).includes('sub_in');
  return (
    <PressableScale onPress={() => onPress?.(p)} style={styles.wrap} accessibilityLabel={`${p.name}${p.number != null ? `, dorsal ${p.number}` : ''}`}>
      <View style={{ width: size, height: size * 0.96 }}>
        <Shirt fill={fill} trim={neck} size={size} />
        <View style={styles.numBox} pointerEvents="none">
          <Txt style={styles.num} numberOfLines={1} adjustsFontSizeToFit>
            {p.number ?? ''}
          </Txt>
        </View>
        {badges.length ? (
          <View style={styles.badges}>
            {badges.slice(0, 3).map((k, i) => (
              <View key={i} style={styles.badge}>
                <EventIcon kind={k} size={10} />
              </View>
            ))}
          </View>
        ) : null}
        {subbedIn ? (
          <View style={[styles.badge, styles.subIn]}>
            <EventIcon kind="sub_in" size={10} />
          </View>
        ) : null}
        {p.captain ? (
          <View style={styles.captain}>
            <Txt style={styles.captainTxt}>C</Txt>
          </View>
        ) : null}
      </View>
      <View style={styles.tag}>
        <Txt numberOfLines={1} style={styles.tagTxt}>
          {String(p.shortName || p.name || '').toUpperCase()}
        </Txt>
      </View>
    </PressableScale>
  );
});

function Pitch({ starters, formation, marks, teamColor, teamTrim = '#FFFFFF', onPlayer }) {
  const { radius } = useDesign();
  const { width } = useWindowDimensions();
  const w = Math.min(width - 32, 480);
  const h = w * 1.3;
  const placed = useMemo(() => layoutStarters(starters, formation), [starters, formation]);

  return (
    <View style={[styles.pitch, { width: w, height: h, borderRadius: radius.lg }]}>
      <Field w={w} h={h} />
      {placed.map((p) => (
        <View key={p.id} style={{ position: 'absolute', left: p.px * w - 41, top: (1 - p.py) * h - 32 }}>
          <Player p={p} marks={marks[p.id]} color={teamColor} trim={teamTrim} onPress={onPlayer} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pitch: { alignSelf: 'center', overflow: 'hidden', backgroundColor: '#E3E8F0' },
  wrap: { alignItems: 'center', width: 82 },
  numBox: { position: 'absolute', left: 14, right: 14, top: 17, bottom: 6, alignItems: 'center', justifyContent: 'center' },
  num: { color: '#fff', fontFamily: 'InterDisplay-Black', fontSize: 19, lineHeight: 22, letterSpacing: -0.4, textShadowColor: 'rgba(0,0,0,0.25)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 1 },
  tag: { marginTop: -2, backgroundColor: TAG, borderRadius: 2, paddingHorizontal: 5, paddingVertical: 1.5, maxWidth: 82, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 1.5, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
  tagTxt: { color: '#0A1440', fontFamily: 'InterDisplay-Black', fontSize: 9.5, letterSpacing: 0.4 },
  badges: { position: 'absolute', right: -4, top: -3, flexDirection: 'row', gap: 1 },
  badge: { backgroundColor: '#fff', borderRadius: 8, padding: 2, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
  subIn: { position: 'absolute', left: -4, top: -3 },
  captain: { position: 'absolute', right: -6, bottom: 4, width: 15, height: 15, borderRadius: 3, backgroundColor: '#0A1440', alignItems: 'center', justifyContent: 'center' },
  captainTxt: { color: '#fff', fontFamily: 'InterDisplay-Black', fontSize: 9, lineHeight: 11 },
});

export default memo(Pitch);
