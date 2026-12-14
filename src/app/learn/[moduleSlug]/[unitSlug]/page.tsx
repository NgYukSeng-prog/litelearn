import React from 'react';
import { notFound } from 'next/navigation';
import { getAllRoadmapUnits } from '@/curriculum/roadmap';
import { getLessonUnitBySlugs } from '@/curriculum/units';
import { LessonWorkspace } from '@/components/lesson/LessonWorkspace';

export function generateStaticParams() {
  return getAllRoadmapUnits().map((u) => ({
    moduleSlug: u.moduleSlug,
    unitSlug: u.slug,
  }));
}

export default async function LessonUnitPage({
  params,
}: {
  params: Promise<{ moduleSlug: string; unitSlug: string }>;
}) {
  const { moduleSlug, unitSlug } = await params;
  const unit = getLessonUnitBySlugs(moduleSlug, unitSlug);
  if (!unit) {
    notFound();
  }
  return <LessonWorkspace unit={unit} />;
}