// Sello cuadrado de unidad (design-system: Sellos y Animaciones; RF-14).
// - Estampado: relleno 朱砂 con el lugar en el color de texto del sello.
// - En curso: borde de sello y una franja en el borde inferior que se llena con el avance.
// - Por venir: borde tenue y discontinuo.
// Contraste: el texto nunca va sobre la franja; en curso usa el color de texto normal, y sobre
// 朱砂 va a 28 px (el design-system exige ≥ 24 px para onSeal en el tema oscuro).
// Al estamparse (animate) cae de 1,2 a 1; con "reducir movimiento" solo aparece con un fundido.
import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { borderWidths, motion, radii } from '../tokens';
import { AppText } from './AppText';

export type SealLook = 'upcoming' | 'in_progress' | 'stamped';

type Props = {
  /** Lugar del sello en hanzi, por ejemplo 胡同. */
  place: string;
  status: SealLook;
  /** 0–1: lo que se dibuja (el primer sello empieza a medio estampar). */
  visual: number;
  /** Rotación en grados, de −4 a 4, para que no se vean todos iguales. */
  tilt?: number;
  /** Reproduce la animación de estampado al aparecer. */
  animate?: boolean;
  size?: number;
};

const STATUS_TEXT: Record<SealLook, string> = { stamped: 'estampado', in_progress: 'en curso', upcoming: 'por venir' };

export function Seal({ place, status, visual, tilt = -4, animate = false, size = 88 }: Props) {
  const { colors, reduceMotion } = useTheme();
  const stampIn = animate && !reduceMotion;
  // Valores animados creados una sola vez (estado perezoso: no se leen refs durante el render).
  const [scale] = useState(() => new Animated.Value(stampIn ? 1.2 : 1));
  const [opacity] = useState(() => new Animated.Value(animate ? 0 : 1));

  useEffect(() => {
    if (!animate) return;
    const duration = reduceMotion ? motion.fade : motion.sealStamp;
    Animated.parallel([
      Animated.timing(scale, { toValue: 1, duration, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration, useNativeDriver: true }),
    ]).start();
  }, [animate, reduceMotion, scale, opacity]);

  const fill = Math.min(1, Math.max(0, visual));
  const percent = Math.round(fill * 100);
  const stamped = status === 'stamped';
  const label = `Sello de ${place}: ${STATUS_TEXT[status]}${status === 'in_progress' ? `, ${percent} %` : ''}`;
  const angle = Math.min(4, Math.max(-4, tilt));

  return (
    <Animated.View
      testID="seal"
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{ width: size, height: size, opacity, transform: [{ scale }, { rotate: `${angle}deg` }] }}
    >
      <View
        style={{
          flex: 1,
          borderRadius: radii.sm,
          borderWidth: borderWidths.strong,
          borderColor: status === 'upcoming' ? colors.borderStrong : colors.seal,
          borderStyle: status === 'upcoming' ? 'dashed' : 'solid',
          backgroundColor: stamped ? colors.seal : 'transparent',
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AppText variant="display" lang="zh-CN" color={stamped ? 'onSeal' : status === 'upcoming' ? 'textSecondary' : 'text'}>
          {place}
        </AppText>
        {!stamped && fill > 0 ? (
          <View
            testID="seal-fill"
            style={{ position: 'absolute', left: 0, bottom: 0, height: 6, width: `${percent}%`, backgroundColor: colors.seal }}
          />
        ) : null}
      </View>
    </Animated.View>
  );
}
