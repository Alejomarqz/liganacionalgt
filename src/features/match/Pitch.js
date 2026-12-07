// src/features/match/Pitch.js
// Cancha de alineaciones · estilo "La Diagonal" (v3.1)
// - Cancha nocturna: verde profundo con franjas en diagonal y luz de estadio al centro.
// - Líneas finas y suaves (nada de trazos gruesos).
// - Cada jugador: ficha con foto (o dorsal grande) en el color del club, dorsal en chip
//   inclinado y nombre limpio debajo. El portero va en dorado para distinguirlo.
// - Goles, tarjetas y cambios como insignias pequeñas.
// Usa fieldX/fieldY si el Núcleo los manda (0–100); si no, reparte por la formación.
import React, { memo, useMemo } from 'react';
import { Image, View, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Rect, Line, Circle, Path, Defs, RadialGradient, LinearGradient as SvgLinear, Stop, ClipPath, G } from 'react-native-svg';
import { useDesign } from '../../design/useDesign';
import { CHIP_SKEW } from '../../design/tokens';
import { Txt, PressableScale } from '../../ui';
import EventIcon from './EventIcon';
import { positionGroup } from '../../api/profiles';

const GROUP_RANK = { gk: 0, df: 1, mf: 2, fw: 3, other: 2 };
const GK_COLOR = '#E0A400';

export function layoutStarters(starters, formation) {
  if (!starters?.length) return [];
  if (starters.every((p) => p.x !== null && p.y !== null)) {
    return starters.map((p) => ({ ...p, px: p.x / 100, py: p.y / 100 }));
  }
  const lines = [1, ...String(formation || '4-4-2').split('-').map((v) => parseInt(v, 10)).filter((v) => v > 0)];
  const total = lines.reduce((a, b) => a + b, 0);
  const sorted = [...starters].sort((a, b) => GROUP_RANK[positionGroup(a.position)] - GROUP_RANK[positionGroup(b.position)]);
  const fixedLines = total === sorted.length ? lines : [1, ...chunkEven(sorted.length - 1)];
  const out = [];
  let idx = 0;
  fixedLines.forEach((count, li) => {
    // py: 0 = arco propio (abajo) → 1 = ataque (arriba)
    const py = fixedLines.length === 1 ? 0.5 : 0.075 + (li / (fixedLines.length - 1)) * 0.8;
    for (let k = 0; k < count && idx < sorted.length; k += 1, idx += 1) {
      // reparto con un poco más de aire en los costados cuando la línea es larga
      const px = count === 1 ? 0.5 : 0.11 + (k / (count - 1)) * 0.78;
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

// Texto blanco o tinta según el color de fondo
function onColor(hex) {
  const h = String(hex || '').replace('#', '');
  if (h.length !== 6) return '#fff';
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6 ? '#0A1440' : '#fff';
}

const Field = memo(function Field({ w, h }) {
  const line = 'rgba(255,255,255,0.16)';
  const sw = 1.2;
  const pad = 10;
  const iw = w - pad * 2;
  const ih = h - pad * 2;
  const boxW = iw * 0.56;
  const boxH = ih * 0.14;
  const smallW = iw * 0.26;
  const smallH = ih * 0.05;
  const stripe = 34;
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
      <Defs>
        <SvgLinear id="grass" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0E3B2A" />
          <Stop offset="0.5" stopColor="#11452F" />
          <Stop offset="1" stopColor="#0B3023" />
        </SvgLinear>
        <RadialGradient id="light" cx="50%" cy="45%" rx="65%" ry="50%">
          <Stop offset="0" stopColor="#3FE08A" stopOpacity="0.16" />
          <Stop offset="1" stopColor="#3FE08A" stopOpacity="0" />
        </RadialGradient>
        <SvgLinear id="vignette" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#04160F" stopOpacity="0.55" />
          <Stop offset="0.18" stopColor="#04160F" stopOpacity="0" />
          <Stop offset="0.82" stopColor="#04160F" stopOpacity="0" />
          <Stop offset="1" stopColor="#04160F" stopOpacity="0.55" />
        </SvgLinear>
        <ClipPath id="clip">
          <Rect x={0} y={0} width={w} height={h} rx={18} />
        </ClipPath>
      </Defs>
      <G clipPath="url(#clip)">
        <Rect x={0} y={0} width={w} height={h} fill="url(#grass)" />
        {/* franjas de corte en diagonal (identidad La Diagonal) */}
        <G transform={`rotate(-20 ${w / 2} ${h / 2})`}>
          {Array.from({ length: Math.ceil((h * 1.8) / stripe) }).map((_, i) => (
            <Rect key={i} x={-w} y={-h * 0.4 + i * stripe * 2} width={w * 3} height={stripe} fill="rgba(255,255,255,0.028)" />
          ))}
        </G>
        <Rect x={0} y={0} width={w} height={h} fill="url(#light)" />
        <Rect x={0} y={0} width={w} height={h} fill="url(#vignette)" />
        {/* líneas */}
        <Rect x={pad} y={pad} width={iw} height={ih} stroke={line} strokeWidth={sw} fill="none" rx={4} />
        <Line x1={pad} y1={h / 2} x2={w - pad} y2={h / 2} stroke={line} strokeWidth={sw} />
        <Circle cx={w / 2} cy={h / 2} r={iw * 0.15} stroke={line} strokeWidth={sw} fill="none" />
        <Circle cx={w / 2} cy={h / 2} r={2.2} fill="rgba(255,255,255,0.35)" />
        <Rect x={(w - boxW) / 2} y={pad} width={boxW} height={boxH} stroke={line} strokeWidth={sw} fill="none" />
        <Rect x={(w - smallW) / 2} y={pad} width={smallW} height={smallH} stroke={line} strokeWidth={sw} fill="none" />
        <Rect x={(w - boxW) / 2} y={h - pad - boxH} width={boxW} height={boxH} stroke={line} strokeWidth={sw} fill="none" />
        <Rect x={(w - smallW) / 2} y={h - pad - smallH} width={smallW} height={smallH} stroke={line} strokeWidth={sw} fill="none" />
        <Path d={`M ${w / 2 - iw * 0.09} ${pad + boxH} A ${iw * 0.11} ${iw * 0.11} 0 0 0 ${w / 2 + iw * 0.09} ${pad + boxH}`} stroke={line} strokeWidth={sw} fill="none" />
        <Path d={`M ${w / 2 - iw * 0.09} ${h - pad - boxH} A ${iw * 0.11} ${iw * 0.11} 0 0 1 ${w / 2 + iw * 0.09} ${h - pad - boxH}`} stroke={line} strokeWidth={sw} fill="none" />
      </G>
    </Svg>
  );
});

const PlayerChip = memo(function PlayerChip({ p, marks, color, onPress }) {
  const [failed, setFailed] = React.useState(false);
  const size = 44;
  const fill = p.isGk ? GK_COLOR : color;
  const ink = onColor(fill);
  const badges = (marks || []).filter((k) => k !== 'sub_in');
  const subbedIn = (marks || []).includes('sub_in');
  const photo = p.photo && !failed;
  return (
    <PressableScale onPress={() => onPress?.(p)} style={styles.chipWrap} accessibilityLabel={`${p.name}${p.number != null ? `, dorsal ${p.number}` : ''}`}>
      <View style={{ width: size, height: size }}>
        {/* aro con el color del club */}
        <View style={[styles.ring, { width: size, height: size, borderRadius: size / 2, borderColor: fill, backgroundColor: photo ? '#0A1C14' : fill }]}>
          {photo ? (
            <Image source={{ uri: p.photo }} onError={() => setFailed(true)} style={{ width: size - 5, height: size - 5, borderRadius: (size - 5) / 2 }} />
          ) : (
            <Txt color={ink} style={styles.bigNum}>
              {p.number ?? ''}
            </Txt>
          )}
        </View>
        {/* dorsal en chip inclinado (solo con foto) */}
        {photo && p.number != null ? (
          <View style={[styles.numChip, { backgroundColor: fill }]}>
            <Txt color={ink} style={styles.numChipTxt}>
              {p.number}
            </Txt>
          </View>
        ) : null}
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
      </View>
      <Txt numberOfLines={1} style={styles.name}>
        {p.shortName}
      </Txt>
    </PressableScale>
  );
});

function Pitch({ starters, formation, marks, teamColor, onPlayer }) {
  const { radius } = useDesign();
  const { width } = useWindowDimensions();
  const w = Math.min(width - 32, 480);
  const h = w * 1.36;
  const placed = useMemo(() => layoutStarters(starters, formation), [starters, formation]);

  return (
    <View style={[styles.pitch, { width: w, height: h, borderRadius: radius.lg }]}>
      <Field w={w} h={h} />
      {placed.map((p) => (
        <View key={p.id} style={{ position: 'absolute', left: p.px * w - 39, top: (1 - p.py) * h - 30 }}>
          <PlayerChip p={p} marks={marks[p.id]} color={teamColor} onPress={onPlayer} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pitch: { alignSelf: 'center', overflow: 'hidden', backgroundColor: '#0E3B2A', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  chipWrap: { alignItems: 'center', width: 78 },
  ring: { borderWidth: 2.5, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  bigNum: { fontFamily: 'InterDisplay-Black', fontSize: 17, lineHeight: 20, letterSpacing: -0.4 },
  numChip: { position: 'absolute', right: -7, bottom: -3, minWidth: 20, height: 16, paddingHorizontal: 4, borderRadius: 4, alignItems: 'center', justifyContent: 'center', transform: [{ skewX: CHIP_SKEW }], borderWidth: 1, borderColor: 'rgba(255,255,255,0.65)' },
  numChipTxt: { fontFamily: 'InterDisplay-ExtraBold', fontSize: 10, lineHeight: 12, transform: [{ skewX: '14deg' }] },
  name: { marginTop: 5, maxWidth: 78, color: '#fff', fontFamily: 'Inter-SemiBold', fontSize: 11, letterSpacing: 0.1, textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  badges: { position: 'absolute', right: -8, top: -6, flexDirection: 'row', gap: 1 },
  badge: { backgroundColor: '#fff', borderRadius: 8, padding: 2, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
  subIn: { position: 'absolute', left: -8, top: -6 },
});

export default memo(Pitch);
