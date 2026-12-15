import type { LocalizedText } from '@/i18n/types';

export type AvatarAnimationStyle =
  | 'none'
  | 'pulse'
  | 'orbit'
  | 'float'
  | 'shimmer'
  | 'bot';

export const AVATAR_ANIMATION_STORAGE_KEY = 'litelearn_avatar_animation';

export interface AvatarAnimationOption {
  id: AvatarAnimationStyle;
  name: LocalizedText;
  description: LocalizedText;
}

export const AVATAR_ANIMATION_OPTIONS: AvatarAnimationOption[] = [
  {
    id: 'none',
    name: { en: 'Classic Static', zh: '经典静态' },
    description: {
      en: 'Crisp clean avatar ring with no motion.',
      zh: '简洁利落的静态头像边框。',
    },
  },
  {
    id: 'pulse',
    name: { en: 'Studio Glow', zh: '光环呼吸' },
    description: {
      en: 'Gentle indigo & emerald aura pulse.',
      zh: '柔和的靛蓝与翡翠呼吸光晕。',
    },
  },
  {
    id: 'orbit',
    name: { en: 'Golden Spark', zh: '星芒环绕' },
    description: {
      en: 'Orbiting 4-point golden spark star.',
      zh: '金色四角星围绕头像边缘旋转。',
    },
  },
  {
    id: 'float',
    name: { en: 'Gentle Levitate', zh: '轻盈悬浮' },
    description: {
      en: 'Smooth subtle floating levitation.',
      zh: '舒缓轻盈的上下悬浮动效。',
    },
  },
  {
    id: 'shimmer',
    name: { en: 'Prism Ring', zh: '霓虹流光' },
    description: {
      en: 'Rotating indigo, emerald & amber ring.',
      zh: '靛蓝、翡翠与琥珀三色旋转流光圈。',
    },
  },
  {
    id: 'bot',
    name: { en: 'AI Bot Frame', zh: 'AI 伙伴徽章' },
    description: {
      en: 'Playful mini LiteLearn AI Bot badge.',
      zh: '可爱的 LiteLearn AI 小机器人徽章。',
    },
  },
];

export function isAvatarAnimationStyle(
  value: unknown
): value is AvatarAnimationStyle {
  return (
    value === 'none' ||
    value === 'pulse' ||
    value === 'orbit' ||
    value === 'float' ||
    value === 'shimmer' ||
    value === 'bot'
  );
}

export function normalizeAvatarAnimation(value: unknown): AvatarAnimationStyle {
  return isAvatarAnimationStyle(value) ? value : 'none';
}