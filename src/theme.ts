/**
 * 全局配色 / 字体。
 * 规则：冷灰打底，深蓝做结构，橙红抓重点，白色提亮。
 * 任何模板都不要引入这四种之外的颜色，透明度变化用 alpha()。
 */

export const COLORS = {
  canvas: '#EBECEF', // 大面积背景
  ink: '#1A1F2E', // 结构：轴线、图标、正文
  accent: '#F14627', // 重点：关键词、数字、标签
  paper: '#FFFFFF', // 卡片、深色底上的文字
} as const;

export const FONT_STACK =
  "'Inter Variable', 'Noto Sans CJK SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

const toRgb = (hex: string) => {
  const value = hex.replace('#', '');
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
};

/** 把调色板里的颜色按透明度展开，避免出现调色板之外的新颜色。 */
export const alpha = (hex: string, a: number) => {
  const { r, g, b } = toRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

export const VIDEO = { width: 1920, height: 1080, fps: 30 } as const;
