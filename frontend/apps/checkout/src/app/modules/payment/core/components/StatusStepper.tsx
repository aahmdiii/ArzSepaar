import React, { FC } from 'react';
import { Dict } from '@checkout/app/modules/payment/core/i18n';
import { IconCheckSmall } from '@checkout/app/modules/payment/core/icons';

export type StepGroup = 'pending' | 'confirming' | 'success' | 'expired';

type CellClass = 'done' | 'act' | 'mut' | 'err' | 'warn';
interface Cell {
  cls: CellClass;
  sub?: string;
}

interface Props {
  t: Dict;
  group: StepGroup;
  /** Text interpolation for step titles/subs (e.g. `{std}` in step 3). */
  tr: (s: string) => string;
}

const StatusStepper: FC<Props> = ({ t, group, tr }) => {
  const map: Cell[] =
    group === 'pending'
      ? [{ cls: 'act' }, { cls: 'mut' }, { cls: 'mut' }, { cls: 'mut' }]
      : group === 'confirming'
        ? [{ cls: 'done' }, { cls: 'done' }, { cls: 'act' }, { cls: 'mut' }]
        : group === 'success'
          ? [{ cls: 'done' }, { cls: 'done' }, { cls: 'done' }, { cls: 'done' }]
          : [{ cls: 'err', sub: t.step_exp }, { cls: 'mut' }, { cls: 'mut' }, { cls: 'mut' }];

  return (
    <div className="zp-steps">
      {t.steps.map((st, i) => {
        const c = map[i] || { cls: 'mut' };
        const sub = c.sub ?? st[1];
        return (
          <div key={i} className={`zp-step ${c.cls}`}>
            <div className="zp-dot">
              {c.cls === 'done' ? (
                <IconCheckSmall />
              ) : c.cls === 'err' || c.cls === 'warn' ? (
                <b style={{ fontSize: 11, lineHeight: 1 }}>!</b>
              ) : null}
            </div>
            <div>
              <div className="zp-step-t">{tr(st[0])}</div>
              <div className="zp-step-s">{tr(sub)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatusStepper;
