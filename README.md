# nmc-motion

基于 Remotion 4 的高触感动效模板库（28 套模板 + 完整成片编排系统），面向口播讲解视频与 AI 自动配片管线。全库严格遵守四色实体设计体系（见 [DESIGN_SPEC.md](./DESIGN_SPEC.md)）与正交四维 `(R, C, D, T)` 模板契约。

```text
冷灰 #EBECEF   大面积冷灰点阵铺底（C1 全屏板）
深蓝 #1A1F2E   主体结构、面板、图标与主文字
橙红 #F14627   严格克制的焦点高亮、贴纸与关键指标
白色 #FFFFFF   卡片材质、深底文字与厚白模切贴纸描边
```

---

## 目录结构

```text
src/
├── index.ts                 # Remotion 入口
├── Root.tsx                 # 由 TEMPLATE_REGISTRY 自动按承载形态生成 Folder/Composition
├── registry.ts              # 28 套模板单一真相注册表 + Stage-1 确定性路由器 filterTemplates()
├── theme.ts                 # 唯一配色源 (COLORS / alpha) 与全局字体/分辨率 (1920×1080 @ 30fps)
├── lib/
│   ├── Stage.tsx            # C1 全屏无限点阵画布与相机容器
│   ├── OverlayStage.tsx     # C2/C5 真透明 Alpha 叠加舞台（支持预览态人像/字幕参考框）
│   ├── TransitionDeck.tsx   # 重叠转场编排引擎 (whip-left / push-up / zoom-into-card / card-expand / panel-retract / chapter-shutter)
│   ├── safeZones.ts         # 人脸禁区 / 字幕禁区与 4 个零重叠安全锚区坐标
│   ├── tactile.tsx          # 实体材质原语 (AppTile / StickerTag / TactileCard / 弹性预设)
│   ├── emphasis.tsx         # 可复用强调修饰原语 (useEmphasis / EmphasisBox)
│   ├── camera.ts            # 相机关键帧插值
│   └── manifest.ts          # 四维正交模板契约类型 (Relation / Carrier / Data / Tempo)
├── productions/             # 完整多章成片编排（如 ai-editing-full）
└── templates/<kebab-name>/  # 每个模板独立包含 manifest.ts / schema.ts / timeline.ts / <Name>.tsx
eval/
└── feishu-1130.seed.json    # 真实口播脚本 9 镜头自动配片回归评测集
scripts/
├── lint-design.mjs          # 静态设计闸门（0 硬编码色值 / 0 transform 字符串 / 禁区数学校验）
├── eval-router.ts           # Stage-1 路由命中率回归测试
├── export-catalog.ts        # 导出 AI 路由目录 out/catalog.json
├── build-preview.cjs        # 增量渲染全库 720p 预览视频并生成 out/preview/index.html
├── render-mp4.sh            # 1080p MP4 导出（兼容 glibc < 2.35）
└── render-alpha.sh          # 真透明 Alpha 导出（ProRes 4444 .mov / VP9 .webm）
```

---

## 四维正交模板体系 `(R, C, D, T)`

每个模板通过 `manifest.ts` 声明四维元数据，由 `src/registry.ts` 统一注册与路由：

| 承载形态 (`CarrierId`) | 说明 | 当前数量 | 代表模板 |
| :--- | :--- | :---: | :--- |
| **`C1_fullscreen`** | 全屏不透明讲解板（冷灰点阵画布） | 25 | `ParallelSeries` / `ParallelKeycapDock` / `WorkloadHandover` / `MappedCutDemo` / `ChaosToClarity` / `Comparison` / `StepFlow` 等 |
| **`C2_overlay`** | 真透明人像安全区叠加层（零遮挡人脸与字幕） | 1 | `OverlayKeywordCard`（关键词字卡 / 跳动大数 / 侧边清单） |
| **`C4_footage`** | 原始素材 / 时间轴痛点加工 | 1 | `TimelineCutPain`（多轨原始口播波形 + 手动逐刀切痛点） |
| **`C5_device`** | 真透明视频结构装置 | 1 | `ChapterTitleBand`（左上章节角标 / 左下标题条 / 右侧互动 CTA） |

---

## 常用命令

```bash
npm install

# 开发与预览
npm run studio              # 打开 Remotion Studio 实时调试
npm run build:preview       # 增量渲染缺失模板并刷新 out/preview/index.html

# 质量闸门与 AI 路由评测
npm run check               # 一键执行：typecheck + lint:design + eval:router
npm run typecheck           # TypeScript 严格类型检查
npm run lint:design         # 四色约束 / 禁 transform / manifest 完整性 / 安全区无重叠检查
npm run eval:router         # 跑飞书 9 镜头路由命中率（当前 9/9 = 100.0%）
npm run export:catalog      # 生成 AI 配片知识库 out/catalog.json
```

---

## 视频渲染（含真透明通道导出）

本机 glibc < 2.35 时，通过 `--sequence` + 系统 `ffmpeg` 稳定输出：

```bash
# 1. 标准 1080p 30fps MP4
./scripts/render-mp4.sh WorkloadHandover out/WorkloadHandover.mp4

# 2. 真透明通道 ProRes 4444 .mov（可直接拖入剪映 / PR / 达芬奇叠在口播人像上）
./scripts/render-alpha.sh OverlayKeywordCard out/alpha/OverlayKeywordCard-alpha.mov

# 3. 真透明通道 WebM (VP9 Alpha)
./scripts/render-alpha.sh ChapterTitleBand out/alpha/ChapterTitleBand-alpha.webm

# 4. 单帧高清 PNG 验收
npx remotion still MappedCutDemo out/f104.png --frame=104 --image-format=png
```

---

## 新增一个模板的标准流程

1. 在 `src/templates/<kebab-name>/` 下创建：`manifest.ts`、`schema.ts`、`timeline.ts`、`<PascalName>.tsx`。
2. 全屏板使用 `Stage`，透明叠加/装置使用 `OverlayStage` 并严格约束在 `SAFE_ZONES` 内（默认 `previewBackdrop: false`）。
3. 仅使用 `src/theme.ts` 的 `COLORS` 与 `alpha()`，仅使用独立 `translate` / `scale` / `rotate` 属性。
4. 在 `src/registry.ts` 注册一条 `RegistryEntry`（`Root.tsx` 会自动同步，无需手工修改）。
5. 运行 `npm run check` 与 `npm run export:catalog`，并做 4 帧实拍视觉验收。
