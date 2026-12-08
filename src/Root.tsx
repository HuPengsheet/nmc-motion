import { Ch3BriefShowcase } from "./productions/ch3-brief-showcase/Ch3BriefShowcase";
import { AiEditingFullVideo } from "./productions/ai-editing-full/AiEditingFullVideo";
import { FULL_VIDEO_FRAMES } from "./productions/ai-editing-full/timeline";
import { FeishuAiEditingVideo, feishuAiEditingDefaults, feishuAiEditingSchema } from './productions/feishu-ai-editing/FeishuAiEditingVideo';
import { FEISHU_VIDEO_FRAMES } from './productions/feishu-ai-editing/timeline';
import { Composition, Folder } from 'remotion';
import type { CarrierId } from './lib/manifest';
import { TEMPLATE_REGISTRY } from './registry';
import { VIDEO } from './theme';

const folders: Record<CarrierId, string> = {
  C1_fullscreen: 'C1-全屏讲解板',
  C2_overlay: 'C2-叠加图层',
  C3_pip: 'C3-画中画',
  C4_footage: 'C4-实拍素材',
  C5_device: 'C5-装置',
};

export const RemotionRoot = () => (
  <>
    <Folder name="00-完整成片">
      <Composition id="Ch3BriefShowcase" component={Ch3BriefShowcase} {...VIDEO} durationInFrames={810} />
      <Composition id="AiEditingFullVideo" component={AiEditingFullVideo} {...VIDEO} durationInFrames={FULL_VIDEO_FRAMES}/>
      <Composition id="FeishuAiEditingVideo" component={FeishuAiEditingVideo} schema={feishuAiEditingSchema} defaultProps={feishuAiEditingDefaults} {...VIDEO} durationInFrames={FEISHU_VIDEO_FRAMES} />
    </Folder>
    {Object.entries(folders).map(([carrier, name]) => {
      const entries = TEMPLATE_REGISTRY.filter(({ manifest }) => manifest.carrier === carrier);
      return entries.length > 0 && (
        <Folder key={carrier} name={name}>
          {entries.map(({ manifest, component, schema, defaultProps, durationInFrames }) => (
            <Composition
              key={manifest.id}
              id={manifest.id}
              component={component}
              schema={schema}
              defaultProps={defaultProps}
              {...VIDEO}
              durationInFrames={durationInFrames(defaultProps)}
              calculateMetadata={({ props }) => ({ durationInFrames: durationInFrames(props) })}
            />
          ))}
        </Folder>
      );
    })}
  </>
);
