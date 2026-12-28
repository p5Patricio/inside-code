import { describe, expect, it } from 'vitest';
import { GAP, PIECES, TRAY_FRONT, planLane, sampleLane, sampleStatus, type LanePlan, shownForm } from './race';

const gateTimes = (plan: LanePlan) => plan.gateVisits.map((v) => v.until - v.from);

describe('planLane', () => {
  it('native: every piece is already machine code before the first one runs', () => {
    const plan = planLane('native', 'first');
    const runStart = plan.runStart;
    for (const piece of sampleLane(plan, runStart)) {
      expect(piece.form).toBe(1);
      expect(piece.x).toBeLessThanOrEqual(TRAY_FRONT);
    }
    expect(plan.gateVisits).toHaveLength(0);
  });

  it('interpreted: later pieces are still source code when the first one has arrived', () => {
    const plan = planLane('interpreted', 'first');
    expect(plan.buildEnd).toBe(0);
    const pieces = sampleLane(plan, plan.arrivals[0]!);
    expect(pieces[0]!.form).toBe(1);
    expect(pieces[PIECES - 1]!.form).toBe(0);
  });

  it('jit: repeated work gets translated faster than the first lines', () => {
    const times = gateTimes(planLane('jit', 'first'));
    expect(times.at(-1)!).toBeLessThan(times[0]! / 3);
  });

  it('transpiled: loses its types at build time and then runs exactly like javascript', () => {
    const ts = planLane('transpiled', 'first');
    expect(sampleLane(ts, 0).every((p) => p.shell === 1)).toBe(true);
    expect(sampleLane(ts, ts.runStart).every((p) => p.shell === 0 && p.form === 0)).toBe(true);
    const tsTimes = gateTimes(ts);
    gateTimes(planLane('jit', 'first')).forEach((time, i) => expect(tsTimes[i]).toBeCloseTo(time));
  });

  it('bytecode: builds to a half shape and becomes machine code at the virtual machine', () => {
    const plan = planLane('bytecode', 'first');
    expect(sampleLane(plan, plan.runStart).every((p) => p.form === 0.5)).toBe(true);
    expect(sampleLane(plan, plan.finish).every((p) => p.form === 1)).toBe(true);
  });

  it('second run skips the build, and changes nothing without one', () => {
    for (const strategy of ['native', 'bytecode', 'transpiled'] as const) {
      expect(planLane(strategy, 'again').finish).toBeLessThan(planLane(strategy, 'first').finish);
    }
    expect(planLane('interpreted', 'again').finish).toBe(planLane('interpreted', 'first').finish);
  });

  it('second run: native finishes before every other strategy', () => {
    const native = planLane('native', 'again').finish;
    for (const strategy of ['interpreted', 'jit', 'transpiled', 'bytecode'] as const) {
      expect(native).toBeLessThan(planLane(strategy, 'again').finish);
    }
  });

  it('pieces never go backwards nor overlap on the lane', () => {
    for (const strategy of ['interpreted', 'jit', 'transpiled', 'bytecode', 'native'] as const) {
      for (const mode of ['first', 'again'] as const) {
        const plan = planLane(strategy, mode);
        let previous = sampleLane(plan, 0);
        for (let t = 0; t <= plan.finish; t += 0.02) {
          const now = sampleLane(plan, t);
          now.forEach((piece, i) => {
            expect(piece.x).toBeGreaterThanOrEqual(previous[i]!.x - 1e-9);
            const ahead = now[i - 1];
            if (ahead && ahead.drop === 0) {
              expect(ahead.x - piece.x, `${strategy}/${mode} t=${t.toFixed(2)} piece ${i}`).toBeGreaterThan(GAP * 0.84);
            }
          });
          previous = now;
        }
      }
    }
  });
});

describe('sampleStatus', () => {
  it('reports waiting, building, running and done with the arrived count', () => {
    const plan = planLane('native', 'first');
    expect(sampleStatus(plan, -1)).toEqual({ phase: 'waiting', arrived: 0 });
    expect(sampleStatus(plan, plan.buildEnd / 2).phase).toBe('building');
    expect(sampleStatus(plan, plan.runStart + 0.01).phase).toBe('running');
    expect(sampleStatus(plan, plan.finish)).toEqual({ phase: 'done', arrived: PIECES });
  });
});

describe('shownForm', () => {
  it('shows intermediate code only for languages that compile to bytecode', () => {
    expect(shownForm(0.5, 'bytecode')).toBe(0.5);
    for (const strategy of ['native', 'jit', 'interpreted', 'transpiled'] as const) {
      for (const form of [0, 0.3, 0.5, 0.7, 1]) expect(shownForm(form, strategy)).not.toBe(0.5);
    }
  });
});
