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
