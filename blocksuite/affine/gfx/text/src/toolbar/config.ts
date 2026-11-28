import { EdgelessCRUDIdentifier } from '@blocksuite/affine-block-surface';
import {
  TextElementModel,
  WORD_ART_STYLES,
  type WordArtStyle,
} from '@blocksuite/affine-model';
import {
  type ToolbarModuleConfig,
  ToolbarModuleExtension,
} from '@blocksuite/affine-shared/services';
import { getMostCommonValue } from '@blocksuite/affine-shared/utils';
import {
  type MenuItem,
  renderMenu,
} from '@blocksuite/affine-widget-edgeless-toolbar';
import { Bound } from '@blocksuite/global/gfx';
import { BlockFlavourIdentifier } from '@blocksuite/std';
import { html } from 'lit';

import { normalizeTextBound } from '../element-renderer/utils';
import { WORD_ART_PREVIEW_CSS } from '../element-renderer/word-art';
import { createTextActions } from './actions';

const WORD_ART_NAMES: Record<WordArtStyle, string> = {
  none: 'No effect',
  sticker: 'Sticker',
  comic: 'Comic',
  '3d': '3D',
  neon: 'Neon',
  rainbow: 'Rainbow',
};

const WORD_ART_LIST = WORD_ART_STYLES.map(value => ({
  key: WORD_ART_NAMES[value],
  value,
  icon: html`<span
    style="font: 700 18px/1 Poppins, sans-serif; ${WORD_ART_PREVIEW_CSS[value]}"
    >A</span
  >`,
})) satisfies MenuItem<WordArtStyle>[];

/** WordArt menu for any text-like model; `read` gets the model's current style. */
export function createWordArtAction<
  K extends abstract new (...args: any) => any,
>(klass: K, read: (model: InstanceType<K>) => WordArtStyle | undefined) {
  return {
    id: 'f.word-art',
    content(ctx) {
      const models = ctx.getSurfaceModelsByType(klass);
      if (!models.length) return null;

      const current =
        getMostCommonValue(
          models.map(m => ({ wordArt: read(m) ?? 'none' })),
          'wordArt'
        ) ?? 'none';

      return renderMenu({
        label: 'WordArt',
        items: WORD_ART_LIST,
        currentValue: current,
        onPick: (wordArt: WordArtStyle) => {
          const crud = ctx.std.get(EdgelessCRUDIdentifier);
          models.forEach(model => crud.updateElement(model.id, { wordArt }));
        },
      });
    },
  } as const satisfies ToolbarModuleConfig['actions'][number];
}

const wordArtAction = createWordArtAction(TextElementModel, m => m.wordArt);

export const textToolbarConfig = {
  actions: [
    ...createTextActions(TextElementModel, 'text', (ctx, model, props) => {
      // No need to adjust element bounds
      if (props['textAlign']) {
        ctx.std.get(EdgelessCRUDIdentifier).updateElement(model.id, props);
        return;
      }

      const { text: yText, hasMaxWidth } = model;
      const textStyle = {
        fontFamily: model.fontFamily,
        fontStyle: model.fontStyle,
        fontSize: model.fontSize,
        fontWeight: model.fontWeight,
        ...props,
      };

      const { fontFamily, fontStyle, fontSize, fontWeight } = textStyle;

      const bounds = normalizeTextBound(
        {
          yText,
          fontFamily,
          fontStyle,
          fontSize,
          fontWeight,
          hasMaxWidth,
        },
        Bound.fromXYWH(model.deserializedXYWH)
      );

      ctx.std.get(EdgelessCRUDIdentifier).updateElement(model.id, {
        ...textStyle,
        xywh: bounds.serialize(),
      });
    }),
    wordArtAction,
  ],

  when: ctx => ctx.getSurfaceModelsByType(TextElementModel).length > 0,
} as const satisfies ToolbarModuleConfig;

export const textToolbarExtension = ToolbarModuleExtension({
  id: BlockFlavourIdentifier('affine:surface:text'),
  config: textToolbarConfig,
});
