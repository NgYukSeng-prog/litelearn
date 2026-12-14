'use client';

import type React from 'react';
import type { SimulatorProps } from '@/curriculum/types';
import { TokenizerBudgeterSim } from './module1/TokenizerBudgeterSim';
import { TemperatureLabSim } from './module1/TemperatureLabSim';
import { PromptGuardrailSim } from './module1/PromptGuardrailSim';
import { HttpInspectorSim } from './module2/HttpInspectorSim';
import { PriceTamperSim } from './module2/PriceTamperSim';
import { JsonContractSim } from './module2/JsonContractSim';
import { SqlExplorerSim } from './module3/SqlExplorerSim';
import { VectorSpaceSim } from './module3/VectorSpaceSim';
import { RagPipelineSim } from './module3/RagPipelineSim';
import { McpHandshakeSim } from './module4/McpHandshakeSim';
import { McpApprovalSim } from './module4/McpApprovalSim';
import { AgentLoopSim } from './module4/AgentLoopSim';
import { JwtRlsSim } from './module5/JwtRlsSim';
import { OpsTrafficSim } from './module5/OpsTrafficSim';
import { SecretAuditSim } from './module5/SecretAuditSim';
import { ModelRoutingSim } from './module6/ModelRoutingSim';
import { UnitEconomicsSim } from './module6/UnitEconomicsSim';
import { CapstoneComposerSim } from './module6/CapstoneComposerSim';

export const SIMULATOR_REGISTRY: Record<
  string,
  React.ComponentType<SimulatorProps>
> = {
  'tokenizer-budgeter': TokenizerBudgeterSim,
  'temperature-lab': TemperatureLabSim,
  'prompt-guardrail': PromptGuardrailSim,
  'http-inspector': HttpInspectorSim,
  'price-tamper': PriceTamperSim,
  'json-contract': JsonContractSim,
  'sql-explorer': SqlExplorerSim,
  'vector-space': VectorSpaceSim,
  'rag-pipeline': RagPipelineSim,
  'mcp-handshake': McpHandshakeSim,
  'mcp-approval': McpApprovalSim,
  'agent-loop': AgentLoopSim,
  'jwt-rls': JwtRlsSim,
  'ops-traffic': OpsTrafficSim,
  'secret-audit': SecretAuditSim,
  'model-routing': ModelRoutingSim,
  'unit-economics': UnitEconomicsSim,
  'capstone-composer': CapstoneComposerSim,
};

export function resolveSimulatorComponent(
  simulatorId: string
): React.ComponentType<SimulatorProps> {
  const Component = SIMULATOR_REGISTRY[simulatorId];
  if (!Component) {
    throw new Error(`Missing simulator component for simulatorId="${simulatorId}"`);
  }
  return Component;
}