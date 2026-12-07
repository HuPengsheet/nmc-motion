import { CSSProperties, ReactNode } from 'react';
import { SharedElement } from './SharedElements';
import { spring } from 'remotion';
import { COLORS, FONT_STACK, alpha } from '../theme';

/**
 * 参考「阿王加二」动效语言的实体质感原语与弹性参数。
 * 严格只使用 theme.ts 中的 4 种基础色 + alpha() 投影，绝不引入多余色值。
 */

export const SPRING_POP = { damping: 13, stiffness: 190, mass: 0.85 } as const;
export const SPRING_SNAP = { damping: 16, stiffness: 220, mass: 0.8 } as const;
export const SPRING_GENTLE = { damping: 18, stiffness: 120, mass: 1.0 } as const;

export const popSpring = (
  frame: number,
  delay: number,
  fps = 30,
  config: { damping: number; stiffness: number; mass: number } = SPRING_POP,
) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config,
  });

export const SHADOW_CARD = `0 20px 48px ${alpha(COLORS.ink, 0.1)}, 0 4px 12px ${alpha(COLORS.ink, 0.06)}`;
export const SHADOW_TILE = `0 18px 38px ${alpha(COLORS.ink, 0.16)}, 0 3px 10px ${alpha(COLORS.ink, 0.08)}`;
export const SHADOW_STICKER = `0 10px 24px ${alpha(COLORS.ink, 0.14)}, 0 2px 6px ${alpha(COLORS.ink, 0.08)}`;

type AppTileProps = {
  size?: number;
  variant?: 'ink' | 'accent' | 'paper';
  badge?: string;
  rotateDeg?: number;
  scaleValue?: number;
  opacity?: number;
  sharedId?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * 标志性「元素方块徽章」：厚白贴纸描边 + 柔影 + 圆角实体色块。
 */
export const AppTile = ({
  size = 160,
  variant = 'ink',
  badge,
  rotateDeg = 0,
  scaleValue = 1,
  opacity = 1,
  sharedId,
  style,
  children,
}: AppTileProps) => {
  const bg =
    variant === 'accent'
      ? COLORS.accent
      : variant === 'paper'
        ? COLORS.paper
        : COLORS.ink;
  const fg = variant === 'paper' ? COLORS.ink : COLORS.paper;
  const radius = Math.round(size * 0.22);
  const borderW = Math.max(6, Math.round(size * 0.06));

  return (
    <SharedElement id={sharedId}
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: bg,
        color: fg,
        border: `${borderW}px solid ${COLORS.paper}`,
        boxShadow: SHADOW_TILE,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_STACK,
        fontWeight: 800,
        rotate: `${rotateDeg}deg`,
        scale: `${scaleValue}`,
        opacity,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {badge ? (
        <span
          style={{
            position: 'absolute',
            left: Math.round(size * 0.11),
            top: Math.round(size * 0.09),
            fontSize: Math.max(14, Math.round(size * 0.11)),
            fontWeight: 700,
            color: alpha(fg, 0.56),
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}
        >
          {badge}
        </span>
      ) : null}
      {children}
    </SharedElement>
  );
};

type StickerTagProps = {
  variant?: 'accent' | 'paper' | 'ink';
  rotateDeg?: number;
  scaleValue?: number;
  opacity?: number;
  fontSize?: number;
  sharedId?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * 微倾角实体贴纸标签：厚白外框 + 柔影，像贴在桌面上的真实贴纸。
 */
export const StickerTag = ({
  variant = 'accent',
  rotateDeg = -2.5,
  scaleValue = 1,
  opacity = 1,
  fontSize = 26,
  sharedId,
  style,
  children,
}: StickerTagProps) => {
  const bg =
    variant === 'accent'
      ? COLORS.accent
      : variant === 'ink'
        ? COLORS.ink
        : COLORS.paper;
  const fg = variant === 'paper' ? COLORS.ink : COLORS.paper;

  return (
    <SharedElement id={sharedId}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${Math.round(fontSize * 0.36)}px ${Math.round(fontSize * 0.72)}px`,
        borderRadius: Math.round(fontSize * 0.45),
        backgroundColor: bg,
        color: fg,
        border: `5px solid ${COLORS.paper}`,
        boxShadow: SHADOW_STICKER,
        fontFamily: FONT_STACK,
        fontSize,
        fontWeight: 800,
        letterSpacing: '-0.02em',
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        rotate: `${rotateDeg}deg`,
        scale: `${scaleValue}`,
        opacity,
        ...style,
      }}
    >
      {children}
    </SharedElement>
  );
};

type TactileCardProps = {
  variant?: 'paper' | 'ink';
  radius?: number;
  rotateDeg?: number;
  scaleValue?: number;
  opacity?: number;
  sharedId?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * 实体桌面卡片容器：纯白或深蓝圆角卡 + 柔影，可带俏皮微倾角。
 */
export const TactileCard = ({
  variant = 'paper',
  radius = 28,
  rotateDeg = 0,
  scaleValue = 1,
  opacity = 1,
  sharedId,
  style,
  children,
}: TactileCardProps) => (
  <SharedElement id={sharedId}
    style={{
      borderRadius: radius,
      backgroundColor: variant === 'ink' ? COLORS.ink : COLORS.paper,
      color: variant === 'ink' ? COLORS.paper : COLORS.ink,
      border:
        variant === 'ink'
          ? `6px solid ${COLORS.paper}`
          : `1px solid ${alpha(COLORS.ink, 0.08)}`,
      boxShadow: SHADOW_CARD,
      fontFamily: FONT_STACK,
      rotate: `${rotateDeg}deg`,
      scale: `${scaleValue}`,
      opacity,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </SharedElement>
);
