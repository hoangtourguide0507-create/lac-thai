import React from 'react';
import { OpeningPeriod } from '../../domain/models';

export interface OpeningHoursProps {
  schedule: OpeningPeriod[];
  className?: string;
}

/**
 * Compact weekly schedule: day range on the left, service hours on the right,
 * one service per line so split lunch/dinner hours stay readable.
 */
export const OpeningHours: React.FC<OpeningHoursProps> = ({ schedule, className }) => (
  <dl
    className={['grid grid-cols-1 gap-x-5 gap-y-1 min-[400px]:grid-cols-[auto_minmax(0,1fr)] min-[400px]:gap-y-2', className]
      .filter(Boolean)
      .join(' ')}
  >
    {schedule.map((period) => (
      <React.Fragment key={period.days}>
        <dt className="whitespace-nowrap opacity-60">{period.days}</dt>
        <dd className="mb-2 tabular-nums min-[400px]:mb-0">
          {period.slots.map((slot) => (
            <span key={slot} className="block whitespace-nowrap">
              {slot}
            </span>
          ))}
        </dd>
      </React.Fragment>
    ))}
  </dl>
);
