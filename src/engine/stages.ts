import type { ItemId, StageConfig } from '../types';

/**
 * Three escalating Japanese Variety Show stages for Kaba-taro.
 */
export const STAGES: StageConfig[] = [
  {
    // Stage 1: Rookie Zookeeper Morning — classic feeding & first tiny-seed joke
    stageNumber: 1,
    durationSec: 60,
    targetScore: 1500,
    itemWeights: {
      watermelon: 20,
      cabbage: 13,
      pumpkin: 12,
      onigiri: 12,
      tiny_seed: 18,
      toothbrush: 10,
      wasabi: 9,
      lemon: 9,
      smartphone: 7,
      balloon: 7,
      rock: 6,
      golden_melon: 5,
    },
    fakeOutChance: 0.08,
    tailHazardIntervalSec: 0, // Calm morning — no tail helicopter until Stage 2
    conveyorSpeed: 0,
    dietCravingChance: 0.18,
    hippoMoveAmp: 85,
    hippoMoveSpeed: 1.05,
  },
  {
    // Stage 2: Influencer Invasion — moving kaiten conveyor belt & smartphone traps
    stageNumber: 2,
    durationSec: 65,
    targetScore: 3200,
    itemWeights: {
      watermelon: 19,
      cabbage: 13,
      pumpkin: 11,
      onigiri: 11,
      tiny_seed: 18,
      toothbrush: 10,
      smartphone: 12,
      wasabi: 10,
      lemon: 10,
      balloon: 9,
      rock: 7,
      golden_melon: 5,
    },
    fakeOutChance: 0.16,
    tailHazardIntervalSec: 21,
    conveyorSpeed: 38,
    dietCravingChance: 0.24,
    hippoMoveAmp: 150,
    hippoMoveSpeed: 1.45,
  },
  {
    // Stage 3: National TV Hippo Eating Championship — fast belt, fake-outs & tail hazards
    stageNumber: 3,
    durationSec: 75,
    targetScore: 5500,
    itemWeights: {
      watermelon: 18,
      cabbage: 12,
      pumpkin: 10,
      onigiri: 10,
      tiny_seed: 19,
      toothbrush: 11,
      smartphone: 12,
      wasabi: 11,
      lemon: 10,
      balloon: 10,
      rock: 8,
      golden_melon: 6,
    },
    fakeOutChance: 0.24,
    tailHazardIntervalSec: 15,
    conveyorSpeed: 64,
    dietCravingChance: 0.28,
    hippoMoveAmp: 205,
    hippoMoveSpeed: 1.85,
  },
  {
    // Stage 4 (SP): Grand Finale Prime-Time Special — turbo belt, rapid hazards & climax rush
    stageNumber: 4,
    durationSec: 80,
    targetScore: 8500,
    itemWeights: {
      watermelon: 18,
      cabbage: 11,
      pumpkin: 10,
      onigiri: 10,
      tiny_seed: 20,
      toothbrush: 11,
      smartphone: 13,
      wasabi: 12,
      lemon: 11,
      balloon: 11,
      rock: 9,
      golden_melon: 7,
    },
    fakeOutChance: 0.28,
    tailHazardIntervalSec: 12.5,
    conveyorSpeed: 82,
    dietCravingChance: 0.30,
    hippoMoveAmp: 225,
    hippoMoveSpeed: 2.05,
  },
];

export const ENDLESS_STAGE_CONFIG: StageConfig = {
  stageNumber: 1,
  durationSec: 9999,
  targetScore: 999999,
  itemWeights: {
    watermelon: 19,
    cabbage: 13,
    pumpkin: 11,
    onigiri: 11,
    tiny_seed: 18,
    toothbrush: 10,
    smartphone: 11,
    wasabi: 10,
    lemon: 10,
    balloon: 9,
    rock: 7,
    golden_melon: 6,
  },
  fakeOutChance: 0.18,
  tailHazardIntervalSec: 19,
  conveyorSpeed: 48,
  dietCravingChance: 0.25,
  hippoMoveAmp: 95,
  hippoMoveSpeed: 1.15,
};

export function getStageConfig(stageNumber: number): StageConfig {
  const clamped = Math.max(1, Math.min(STAGES.length, Math.floor(stageNumber)));
  return STAGES[clamped - 1];
}

export function getEndlessConfig(elapsedSec: number): StageConfig {
  const ramp = Math.min(1, elapsedSec / 180);
  return {
    ...ENDLESS_STAGE_CONFIG,
    stageNumber: 1 + Math.floor(elapsedSec / 45),
    fakeOutChance: 0.14 + ramp * 0.14,
    tailHazardIntervalSec: Math.max(12, 22 - ramp * 9),
    conveyorSpeed: 36 + ramp * 44,
    dietCravingChance: 0.22 + ramp * 0.08,
    hippoMoveAmp: 95 + ramp * 125,
    hippoMoveSpeed: 1.15 + ramp * 0.95,
  };
}

/**
 * Weighted random item selector that respects stage weights and optionally biases
 * toward a desired craving (e.g. toothbrush when teeth are dirty, tiny_seed on diet).
 */
export function pickWeightedItemId(
  weights: Partial<Record<ItemId, number>>,
  bias?: { itemId: ItemId; multiplier: number },
  exclude?: ReadonlySet<ItemId>,
): ItemId {
  const entries = (Object.entries(weights) as Array<[ItemId, number]>).filter(
    ([id, w]) => w > 0 && (!exclude || !exclude.has(id)),
  );
  if (entries.length === 0) {
    // Fallback if exclusions emptied the pool
    const fallback = (Object.entries(weights) as Array<[ItemId, number]>).filter(([, w]) => w > 0);
    if (fallback.length === 0) return 'watermelon';
    return fallback[Math.floor(Math.random() * fallback.length)][0];
  }

  let total = 0;
  const adjusted: Array<[ItemId, number]> = entries.map(([id, w]) => {
    const mult = bias && bias.itemId === id ? bias.multiplier : 1;
    const val = w * mult;
    total += val;
    return [id, val];
  });

  let roll = Math.random() * total;
  for (const [id, val] of adjusted) {
    roll -= val;
    if (roll <= 0) return id;
  }
  return adjusted[adjusted.length - 1][0];
}
