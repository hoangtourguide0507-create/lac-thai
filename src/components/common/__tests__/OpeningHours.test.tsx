import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OpeningHours } from '../OpeningHours';
import { BRANCHES } from '../../../data/branches.data';

describe('OpeningHours — compact weekly schedule per branch (TDD)', () => {
  it('shows split weekday services and all-day weekend hours for Mạc Thị Bưởi', () => {
    const branch = BRANCHES.find((b) => b.id === 'mac-thi-buoi')!;
    render(<OpeningHours schedule={branch.openingSchedule} />);

    expect(screen.getByText('Thứ 2 – Thứ 6')).toBeInTheDocument();
    expect(screen.getByText('11:00 – 14:00')).toBeInTheDocument();
    expect(screen.getByText('17:00 – 22:00')).toBeInTheDocument();
    expect(screen.getByText('Thứ 7, Chủ nhật')).toBeInTheDocument();
    expect(screen.getByText('11:00 – 22:00')).toBeInTheDocument();
  });

  it('shows Xuân Thủy weekday dinner from 16:30 and all-day Friday to Sunday', () => {
    const branch = BRANCHES.find((b) => b.id === 'xuan-thuy')!;
    render(<OpeningHours schedule={branch.openingSchedule} className="text-sm" />);

    expect(screen.getByText('Thứ 2 – Thứ 5')).toBeInTheDocument();
    expect(screen.getByText('16:30 – 22:00')).toBeInTheDocument();
    expect(screen.getByText('Thứ 6 – Chủ nhật')).toBeInTheDocument();
    expect(screen.getByText('10:00 – 22:00')).toBeInTheDocument();
  });
});
