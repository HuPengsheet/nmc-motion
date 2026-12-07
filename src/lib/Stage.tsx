import { ReactNode } from 'react';
import { Camera } from './camera';
import { COLORS, alpha } from '../theme';

/** 画布比画框大一圈，横滚时不会露边。 */
const PAD = 240;
const RIG_W = 1920 + PAD * 2;
const RIG_H = 1080 + PAD * 2;
const CX = RIG_W / 2;
const CY = RIG_H / 2;

/** 画布的网格间距（世界像素）。 */
const DEFAULT_GRID = 96;

export type StageProps = {
  camera: Camera;
  roll?: number;
  opacity?: number;
  grid?: number;
  gridAlpha?: number;
  children: ReactNode;
};

/**
 * 无限画布舞台：所有模板共享的相机容器与无限点阵背景。
 * 内容在世界坐标中排布，相机通过 translate / scale / rotate 运动。
 */
export const Stage = ({
  camera,
  roll = 0,
  opacity = 1,
  grid = DEFAULT_GRID,
  gridAlpha = 0.15,
  children,
}: StageProps) => {
  const dotRadius = Math.min(1.7, Math.max(0.85, camera.zoom * 1.3));
  const offsetX = CX - camera.x * camera.zoom;
  const offsetY = CY - camera.y * camera.zoom;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        backgroundColor: COLORS.canvas,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -PAD,
          top: -PAD,
          width: RIG_W,
          height: RIG_H,
          transformOrigin: '50% 50%',
          rotate: `${roll}deg`,
          opacity,
        }}
      >
        {/* 画布网格：跟随相机无限平移，提示"这是一张能一直走的面" */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(circle, ${alpha(
              COLORS.ink,
              gridAlpha,
            )} ${dotRadius}px, transparent ${dotRadius}px)`,
            backgroundSize: `${grid * camera.zoom}px ${grid * camera.zoom}px`,
            backgroundPosition: `${offsetX}px ${offsetY}px`,
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            transformOrigin: '0 0',
            translate: `${offsetX}px ${offsetY}px`,
            scale: `${camera.zoom}`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
