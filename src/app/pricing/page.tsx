'use client';

import React from 'react';
import { PricingSection } from '@/components/landing/PricingSection';
import { FaqAccordion } from '@/components/landing/FaqAccordion';

export default function PricingPage() {
  return (
    <div className="flex flex-col">
      <PricingSection id="plans" />
      <FaqAccordion />
    </div>
  );
}