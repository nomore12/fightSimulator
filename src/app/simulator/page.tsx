"use client";

import { useState, useMemo } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { Toggle } from "@/components/ui/Toggle";
import { SelectInput } from "@/components/ui/SelectInput";
import { StatBar } from "@/components/ui/StatBar";

type RerollMode = "none" | "ones" | "full";

const WOUND_TABLE = (s: number, t: number): number => {
  if (s >= t * 2) return 2;
  if (s > t) return 3;
  if (s === t) return 4;
  if (s * 2 <= t) return 6;
  return 5;
};

const rollProb = (needed: number): number => Math.max(0, Math.min(1, (7 - needed) / 6));

const rerollProb = (base: number, mode: RerollMode | string): number => {
  if (mode === "none") return base;
  if (mode === "ones") return base + (1 / 6) * base;
  if (mode === "full") return base + (1 - base) * base;
  return base;
};

interface CalcConfig {
  models: number;
  attacks: number;
  skill: number;
  strength: number;
  ap: number;
  damage: number;
  toughness: number;
  save: number;
  invuln: number;
  wounds: number;
  fnp: number;
  defenderModels: number;
  hitReroll: string;
  woundReroll: string;
  sustainedHits: number;
  lethalHits: boolean;
  devastatingWounds: boolean;
  subtractHits?: number;
  subtractWounds?: number;
  subtractDamage?: number;
}

const calcExpected = (cfg: CalcConfig) => {
  const {
    models,
    attacks,
    skill,
    strength,
    ap,
    damage,
    toughness,
    save,
    invuln,
    wounds,
    fnp,
    defenderModels,
    hitReroll,
    woundReroll,
    sustainedHits,
    lethalHits,
    devastatingWounds,
    subtractHits,
    subtractWounds,
    subtractDamage,
  } = cfg;

  const totalAttacks = models * attacks;

  // Hit (apply -X to hit modifier)
  const modifiedSkill = Math.min(6, Math.max(2, skill + (subtractHits || 0)));
  const baseHitProb = rollProb(modifiedSkill);
  const hitProb = rerollProb(baseHitProb, hitReroll);
  const critProb = 1 / 6; // 6s

  let expectedHits = totalAttacks * hitProb;
  let sustainedExtra = 0;
  let lethalWounds = 0;

  if (sustainedHits > 0) {
    sustainedExtra = totalAttacks * critProb * sustainedHits;
    expectedHits += sustainedExtra;
  }

  if (lethalHits) {
    lethalWounds = totalAttacks * critProb;
    expectedHits -= totalAttacks * critProb;
  }

  // Wound (apply -X to wound modifier)
  const rawWoundNeeded = WOUND_TABLE(strength, toughness);
  const woundNeeded = Math.min(6, Math.max(2, rawWoundNeeded + (subtractWounds || 0)));
  const baseWoundProb = rollProb(woundNeeded);
  const woundProb = rerollProb(baseWoundProb, woundReroll);

  let expectedWounds = expectedHits * woundProb + lethalWounds;
  let devWounds = 0;

  if (devastatingWounds) {
    devWounds = expectedHits * (1 / 6);
    expectedWounds = expectedHits * (woundProb - 1 / 6) + lethalWounds + devWounds;
  }

  // Save
  const effectiveSave = Math.min(save + ap, 7);
  const actualSave = invuln > 0 ? Math.min(effectiveSave, invuln) : effectiveSave;
  const saveProb = rollProb(actualSave);
  const failSaveProb = 1 - saveProb;

  const unsaved = (expectedWounds - devWounds) * failSaveProb + devWounds;

  // FNP
  const fnpProb = fnp > 0 ? rollProb(fnp) : 0;
  const throughFnp = fnp > 0 ? 1 - fnpProb : 1;

  const effectiveDamage = Math.max(1, damage - (subtractDamage || 0));
  const expectedDamage = unsaved * effectiveDamage * throughFnp;

  // Models killed: damage does NOT spill over between models.
  // Each unsaved wound applies effectiveDamage to one model.
  // With FNP, expected damage per unsaved wound = effectiveDamage * throughFnp.
  const dmgPerUnsaved = effectiveDamage * throughFnp;
  const unsavedToKill = dmgPerUnsaved >= wounds ? 1 : Math.ceil(wounds / dmgPerUnsaved);
  const modelsKilled = Math.min(Math.floor(unsaved / unsavedToKill), defenderModels);

  return {
    totalAttacks,
    expectedHits: expectedHits + lethalWounds,
    hitProb,
    modifiedSkill,
    woundNeeded,
    woundProb,
    expectedWounds,
    actualSave,
    failSaveProb,
    unsaved,
    expectedDamage,
    effectiveDamage,
    modelsKilled,
    unsavedToKill,
    sustainedExtra,
    lethalWounds,
    devWounds,
  };
};

export default function WH40KCalc() {
  const [attacker, setAttacker] = useState({
    models: 5,
    attacks: 2,
    skill: 3,
    strength: 4,
    ap: 1,
    damage: 1,
  });
  const [defender, setDefender] = useState({
    toughness: 4,
    save: 3,
    invuln: 0,
    wounds: 2,
    fnp: 0,
    models: 5,
  });
  const [special, setSpecial] = useState({
    hitReroll: "none",
    woundReroll: "none",
    sustainedHits: 0,
    lethalHits: false,
    devastatingWounds: false,
  });
  const [defendOpts, setDefendOpts] = useState({
    subtractHits: 0,
    subtractWounds: 0,
    subtractDamage: 0,
  });

  const result = useMemo(
    () =>
      calcExpected({
        ...attacker,
        ...defender,
        defenderModels: defender.models,
        ...special,
        ...defendOpts,
      }),
    [attacker, defender, special, defendOpts]
  );

  const updateA = (k: string, v: number) => setAttacker((p) => ({ ...p, [k]: v }));
  const updateD = (k: string, v: number) => setDefender((p) => ({ ...p, [k]: v }));
  const updateS = (k: string, v: string | number | boolean) =>
    setSpecial((p) => ({ ...p, [k]: v }));
  const updateDO = (k: string, v: number) => setDefendOpts((p) => ({ ...p, [k]: v }));

  return (
    <div className="min-h-screen bg-[linear-gradient(160deg,#0d0d1a_0%,#151528_40%,#1a1a30_100%)] px-4 py-6 font-['Chakra_Petch',sans-serif] text-[#e0e0ec]">
      <link
        href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@300;400;600;700&family=Orbitron:wght@700;900&display=swap"
        rel="stylesheet"
      />

      {/* Header */}
      <div className="mb-7 text-center">
        <div className="mb-1.5 text-[10px] tracking-[6px] text-[#4a4a6a] uppercase">
          WARHAMMER 40,000
        </div>
        <h1 className="m-0 bg-[linear-gradient(135deg,#7aa0dc,#a0c4f0,#7aa0dc)] bg-clip-text font-['Orbitron',sans-serif] text-[22px] font-black tracking-[2px] text-transparent">
          DAMAGE CALCULATOR
        </h1>
        <div className="mx-auto mt-2.5 h-0.5 w-[60px] bg-[linear-gradient(90deg,transparent,#7aa0dc,transparent)]" />
      </div>

      <div className="mx-auto flex max-w-[800px] flex-col gap-5">
        {/* ATTACKER SECTION */}
        <section className="rounded-xl border border-white/5 bg-white/2 p-5">
          <div className="mb-4.5 flex items-center gap-2.5">
            <div className="h-5 w-1 rounded-sm bg-[#c44040]" />
            <h2 className="m-0 text-[13px] font-semibold tracking-[3px] text-[#c44040] uppercase">
              Attacker
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-3.5">
            <NumberInput
              label="Models"
              value={attacker.models}
              onChange={(v) => updateA("models", v)}
              min={1}
              max={30}
            />
            <NumberInput
              label="Attacks"
              value={attacker.attacks}
              onChange={(v) => updateA("attacks", v)}
              min={1}
              max={20}
            />
            <NumberInput
              label="WS/BS"
              value={attacker.skill}
              onChange={(v) => updateA("skill", v)}
              min={2}
              max={6}
              suffix="+"
            />
            <NumberInput
              label="Strength"
              value={attacker.strength}
              onChange={(v) => updateA("strength", v)}
              min={1}
              max={20}
            />
            <NumberInput
              label="AP"
              value={attacker.ap}
              onChange={(v) => updateA("ap", v)}
              min={0}
              max={6}
            />
            <NumberInput
              label="Damage"
              value={attacker.damage}
              onChange={(v) => updateA("damage", v)}
              min={1}
              max={12}
            />
          </div>
        </section>

        {/* ATTACK OPTIONS */}
        <section className="rounded-xl border border-white/5 bg-white/2 p-5">
          <div className="mb-4.5 flex items-center gap-2.5">
            <div className="h-5 w-1 rounded-sm bg-[#a06020]" />
            <h2 className="m-0 text-[13px] font-semibold tracking-[3px] text-[#a06020] uppercase">
              Attack Options
            </h2>
          </div>

          <div className="mb-3.5 grid grid-cols-2 gap-3.5">
            <SelectInput
              label="Hit Re-rolls"
              value={special.hitReroll}
              onChange={(v) => updateS("hitReroll", v)}
              options={[
                { value: "none", label: "None" },
                { value: "ones", label: "Re-roll 1s" },
                { value: "full", label: "Full Re-roll" },
              ]}
            />
            <SelectInput
              label="Wound Re-rolls"
              value={special.woundReroll}
              onChange={(v) => updateS("woundReroll", v)}
              options={[
                { value: "none", label: "None" },
                { value: "ones", label: "Re-roll 1s" },
                { value: "full", label: "Full Re-roll" },
              ]}
            />
          </div>

          <div className="mb-3.5">
            <SelectInput
              label="Sustained Hits"
              value={special.sustainedHits}
              onChange={(v) => updateS("sustainedHits", Number(v))}
              options={[
                { value: 0, label: "None" },
                { value: 1, label: "Sustained Hits 1" },
                { value: 2, label: "Sustained Hits 2" },
                { value: 3, label: "Sustained Hits 3" },
              ]}
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Toggle
              label="Lethal Hits"
              value={special.lethalHits}
              onChange={(v) => updateS("lethalHits", v)}
            />
            <Toggle
              label="Devastating Wounds"
              value={special.devastatingWounds}
              onChange={(v) => updateS("devastatingWounds", v)}
            />
          </div>
        </section>

        {/* DEFENDER SECTION */}
        <section className="rounded-xl border border-white/5 bg-white/2 p-5">
          <div className="mb-4.5 flex items-center gap-2.5">
            <div className="h-5 w-1 rounded-sm bg-[#4080c0]" />
            <h2 className="m-0 text-[13px] font-semibold tracking-[3px] text-[#4080c0] uppercase">
              Defender
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-3.5">
            <NumberInput
              label="Models"
              value={defender.models}
              onChange={(v) => updateD("models", v)}
              min={1}
              max={30}
            />
            <NumberInput
              label="Toughness"
              value={defender.toughness}
              onChange={(v) => updateD("toughness", v)}
              min={1}
              max={16}
            />
            <NumberInput
              label="Save"
              value={defender.save}
              onChange={(v) => updateD("save", v)}
              min={2}
              max={7}
              suffix="+"
            />
            <NumberInput
              label="Invuln"
              value={defender.invuln}
              onChange={(v) => updateD("invuln", v)}
              min={0}
              max={6}
              suffix="+"
            />
            <NumberInput
              label="Wounds"
              value={defender.wounds}
              onChange={(v) => updateD("wounds", v)}
              min={1}
              max={30}
            />
            <NumberInput
              label="FEEL NO PAIN"
              value={defender.fnp}
              onChange={(v) => updateD("fnp", v)}
              min={0}
              max={6}
              suffix="+"
            />
          </div>
          <div className="mt-2 text-[10px] text-[#5a5a6a]">Invuln/FNP: 0 = 없음</div>
        </section>

        {/* DEFEND OPTIONS */}
        <section className="rounded-xl border border-white/5 bg-white/2 p-5">
          <div className="mb-4.5 flex items-center gap-2.5">
            <div className="h-5 w-1 rounded-sm bg-[#3a7a6a]" />
            <h2 className="m-0 text-[13px] font-semibold tracking-[3px] text-[#3a7a6a] uppercase">
              Defend Options
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-3.5">
            <NumberInput
              label="−  to Hit"
              value={defendOpts.subtractHits}
              onChange={(v) => updateDO("subtractHits", v)}
              min={0}
              max={3}
            />
            <NumberInput
              label="−  to Wound"
              value={defendOpts.subtractWounds}
              onChange={(v) => updateDO("subtractWounds", v)}
              min={0}
              max={3}
            />
            <NumberInput
              label="−  Damage"
              value={defendOpts.subtractDamage}
              onChange={(v) => updateDO("subtractDamage", v)}
              min={0}
              max={6}
            />
          </div>
          <div className="mt-2 text-[10px] text-[#5a5a6a]">
            예: Stealth(-1 to Hit), 하드닝(-1 to Wound), 데미지 경감(-1 Damage)
          </div>
        </section>

        {/* RESULTS */}
        <section className="rounded-xl border border-[rgba(120,160,220,0.15)] bg-[linear-gradient(135deg,rgba(120,160,220,0.06),rgba(120,160,220,0.02))] px-4 py-6">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="h-5 w-1 rounded-sm bg-[linear-gradient(180deg,#7aa0dc,#a0c4f0)]" />
            <h2 className="m-0 text-[13px] font-semibold tracking-[3px] text-[#a0c4f0] uppercase">
              Expected Results
            </h2>
          </div>

          {/* Big numbers */}
          <div className="mb-6 grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-[#c85050]/15 bg-black/20 p-4 text-center">
              <div className="font-['Orbitron',sans-serif] text-[32px] font-black text-[#e06060]">
                {result.expectedDamage.toFixed(1)}
              </div>
              <div className="mt-1 text-[10px] tracking-[2px] text-[#8a6060] uppercase">
                Expected Damage
              </div>
            </div>

            <div className="rounded-lg border border-[#78a0dc]/15 bg-black/20 p-4 text-center">
              <div className="font-['Orbitron',sans-serif] text-[32px] font-black text-[#7aa0dc]">
                {result.modelsKilled}
              </div>
              <div className="mt-1 text-[10px] tracking-[2px] text-[#6a7a9a] uppercase">
                Models Killed
              </div>
            </div>
          </div>

          {/* Kill efficiency note */}
          <div className="mb-4 text-center font-['Chakra_Petch',sans-serif] text-[11px] text-[#6a7a8a]">
            {result.unsavedToKill === 1
              ? `D${result.effectiveDamage} ≥ ${defender.wounds}W → 언세이브 1회당 1모델 처치`
              : `${defender.wounds}W ÷ D${result.effectiveDamage} → 언세이브 ${result.unsavedToKill}회당 1모델 처치 (초과 데미지 소멸)`}
          </div>

          {/* Breakdown */}
          <div className="flex flex-col gap-2.5">
            <StatBar
              label="Attacks"
              value={result.totalAttacks}
              max={result.totalAttacks}
              color="#8a8a9a"
            />
            <StatBar
              label={`Hits (${result.modifiedSkill}+)`}
              value={result.expectedHits}
              max={result.totalAttacks}
              color="#c0a040"
            />
            <StatBar
              label={`Wounds (${result.woundNeeded}+)`}
              value={result.expectedWounds}
              max={result.totalAttacks}
              color="#c07030"
            />
            <StatBar
              label={`Unsaved (${result.actualSave > 6 ? "-" : result.actualSave + "+"})`}
              value={result.unsaved}
              max={result.totalAttacks}
              color="#c04040"
            />
            <StatBar
              label="Damage"
              value={result.expectedDamage}
              max={defender.wounds * defender.models}
              color="#e06060"
            />
          </div>

          {/* Extra info */}
          {(result.sustainedExtra > 0 || result.lethalWounds > 0 || result.devWounds > 0) && (
            <div className="mt-4 flex flex-col gap-1 rounded-lg border border-[#a06020]/10 bg-[#a06020]/10 p-3 text-xs text-[#a08060]">
              {result.sustainedExtra > 0 && (
                <div>⚡ Sustained Hits: +{result.sustainedExtra.toFixed(2)} extra hits</div>
              )}
              {result.lethalWounds > 0 && (
                <div>💀 Lethal Hits: {result.lethalWounds.toFixed(2)} auto-wounds</div>
              )}
              {result.devWounds > 0 && (
                <div>
                  🔥 Devastating Wounds: {result.devWounds.toFixed(2)} mortal wounds (skip save)
                </div>
              )}
            </div>
          )}
        </section>

        {/* Footer */}
        <div className="py-2.5 pb-5 text-center text-[10px] tracking-[2px] text-[#3a3a4a] uppercase">
          In the grim darkness of the far future, there is only math
        </div>
      </div>
    </div>
  );
}
