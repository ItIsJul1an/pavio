export type TimeWindowId = 'all_day' | 'commute' | 'morning' | 'evening'

export interface TimeWindowOption {
    id: TimeWindowId
    label: string
    // hour ranges, used later to match against closure time windows
    ranges: { startHour: number; endHour: number }[]
}

export const TIME_WINDOW_OPTIONS: TimeWindowOption[] = [
    { id: 'all_day', label: 'Ganztägig', ranges: [{ startHour: 0, endHour: 24 }] },
    {
        id: 'commute',
        label: 'Morgens & Abends (Pendeln)',
        ranges: [{ startHour: 6, endHour: 9 }, { startHour: 16, endHour: 19 }],
    },
    { id: 'morning', label: 'Nur Morgens', ranges: [{ startHour: 6, endHour: 9 }] },
    { id: 'evening', label: 'Nur Abends', ranges: [{ startHour: 16, endHour: 19 }] },
]