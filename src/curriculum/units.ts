import { CURRICULUM_ROADMAP, getAllRoadmapUnits } from './roadmap';
import { MODULES_1_TO_2_UNITS } from './modules1to2';
import { MODULE_2_UNITS } from './module2';
import { MODULE_3_UNITS } from './module3';
import { MODULE_4_UNITS } from './module4';
import { MODULE_5_UNITS } from './module5';
import { MODULE_6_UNITS } from './module6';
import type { LessonUnit } from './types';

export const FULL_IMPLEMENTED_UNITS: LessonUnit[] = [
  ...MODULES_1_TO_2_UNITS,
  ...MODULE_2_UNITS,
  ...MODULE_3_UNITS,
  ...MODULE_4_UNITS,
  ...MODULE_5_UNITS,
  ...MODULE_6_UNITS,
];

const FULL_UNITS_BY_CODE = new Map<string, LessonUnit>(
  FULL_IMPLEMENTED_UNITS.map((u) => [u.code, u])
);

export function getLessonUnitBySlugs(
  moduleSlug: string,
  unitSlug: string
): LessonUnit | null {
  const roadmapUnit = getAllRoadmapUnits().find(
    (u) => u.moduleSlug === moduleSlug && u.slug === unitSlug
  );
  if (!roadmapUnit) return null;
  return FULL_UNITS_BY_CODE.get(roadmapUnit.code) ?? null;
}

export function getAdjacentUnits(moduleSlug: string, unitSlug: string): {
  prev: { moduleSlug: string; slug: string; code: string } | null;
  next: { moduleSlug: string; slug: string; code: string } | null;
} {
  const all = getAllRoadmapUnits();
  const idx = all.findIndex(
    (u) => u.moduleSlug === moduleSlug && u.slug === unitSlug
  );
  if (idx === -1) return { prev: null, next: null };
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx < all.length - 1 ? all[idx + 1] : null;
  return {
    prev: prev ? { moduleSlug: prev.moduleSlug, slug: prev.slug, code: prev.code } : null,
    next: next ? { moduleSlug: next.moduleSlug, slug: next.slug, code: next.code } : null,
  };
}

export function getModuleBySlug(moduleSlug: string) {
  return CURRICULUM_ROADMAP.find((m) => m.slug === moduleSlug) ?? null;
}