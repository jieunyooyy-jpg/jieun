const p = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
export const ChevronLeft = () => <svg {...p}><path d="M15 6l-6 6 6 6" /></svg>;
export const ChevronRight = () => <svg {...p}><path d="M9 6l6 6-6 6" /></svg>;
export const Plus = ({ size = 20 }: { size?: number }) => <svg {...p} width={size} height={size} strokeWidth={2.2}><path d="M12 5v14M5 12h14" /></svg>;
export const CalendarIcon = () => <svg {...p} width={24} height={24}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>;
export const ListIcon = () => <svg {...p} width={24} height={24}><path d="M9 6h11M9 12h11M9 18h11" /><path d="M3.5 6l1.5 1.5L7 5M3.5 12l1.5 1.5L7 11M3.5 18l1.5 1.5L7 17" /></svg>;
export const RepeatIcon = () => <svg {...p} width={11} height={11} strokeWidth={2.5}><path d="M17 2l4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" /></svg>;
export const Close = () => <svg {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>;
export const Pencil = () => <svg {...p} width={16} height={16}><path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-4-4L4 16v4z" /></svg>;
