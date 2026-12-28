import type { Tradeoffs as Data } from '@/domain/tradeoffs';
import { useT } from '@/i18n/react';
import { c } from '@/i18n/text';

/** Advantages and disadvantages of the chosen option, side by side. */
export function Tradeoffs({ gains, costs }: Data) {
  const t = useT();
  return (
    <div className="tradeoffs">
      {([['gain', c('Ventajas', 'Advantages'), gains], ['cost', c('Desventajas', 'Disadvantages'), costs]] as const).map(([kind, title, items]) => (
        <div key={kind} data-kind={kind}>
          <h4>{t(title)}</h4>
          <ul>{items.map((item) => <li key={item.en}>{t(item)}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}
