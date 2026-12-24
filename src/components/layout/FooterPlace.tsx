import React, { useId } from 'react';
import { Plus } from 'lucide-react';
import { OpeningPeriod } from '../../domain/models';
import { OpeningHours } from '../common/OpeningHours';

export interface FooterPlaceProps {
  name: string;
  address: string;
  hotline: string;
  hotlineTel: string;
  openingSchedule: OpeningPeriod[];
  /** Phones only: whether the details are showing. */
  isOpen: boolean;
  onToggle: () => void;
  /** Links under the hours. */
  children: React.ReactNode;
}

/**
 * One restaurant or bar in the footer. On phones it is a single row that opens on
 * tap, so four places do not make the footer endless; wider screens show it all.
 */
export const FooterPlace: React.FC<FooterPlaceProps> = ({
  name,
  address,
  hotline,
  hotlineTel,
  openingSchedule,
  isOpen,
  onToggle,
  children,
}) => {
  const panelId = useId();
  return (
    <div className="text-[13px] leading-[1.75] max-md:border-b max-md:border-[#F3EDE2]/10">
      <h3 className="eyebrow">
        <span className="hidden leading-relaxed md:block md:tracking-[0.2em]">{name}</span>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 py-5 text-left uppercase tracking-[0.24em] md:hidden"
        >
          {name}
          <Plus
            aria-hidden="true"
            strokeWidth={1.25}
            className={`h-5 w-5 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
          />
        </button>
      </h3>
      <div id={panelId} className={isOpen ? 'max-md:pb-8' : 'max-md:hidden'}>
        <p className="text-[#F3EDE2]/80 md:mt-5">{address}</p>
        <p className="mt-2">
          <a href={`tel:${hotlineTel}`} className="text-[#F3EDE2] hover:text-[#C9A96E]">
            {hotline}
          </a>
        </p>
        <OpeningHours
          schedule={openingSchedule}
          className="mt-5 max-md:grid-cols-[auto_minmax(0,1fr)] max-md:text-right max-md:[&_dt]:text-left"
        />
        <div className="mt-6 flex flex-wrap gap-6 text-[#F3EDE2] max-md:justify-between">{children}</div>
      </div>
    </div>
  );
};
