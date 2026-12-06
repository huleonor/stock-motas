import type { SVGProps } from 'react';
import { RiLayoutGridLine, RiMotorbikeLine } from '@remixicon/react';

// Ícones das categorias de equipamento, desenhados à mão no traço dos Remix (24px, linha 1.8).
type P = SVGProps<SVGSVGElement> & { size?: number | string };
const base = ({ size, className, ...p }: P) => ({
  width: size ?? 24, height: size ?? 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, className, 'aria-hidden': true, ...p,
});

export const IconeCapacete = (p: P) => (
  <svg {...base(p)}>
    <path d="M3.5 15.5C3.5 9.4 7.9 5 13.4 5c4.3 0 7.1 3.2 7.1 7.3v4.6a1.6 1.6 0 0 1-1.6 1.6H7.1c-2 0-3.6-1.4-3.6-3Z" />
    <path d="M11.6 10.4h8.8v4.2h-7.1a1.7 1.7 0 0 1-1.7-1.7v-2.5Z" />
  </svg>
);

export const IconeCasaco = (p: P) => (
  <svg {...base(p)}>
    <path d="M8.5 3.8 12 6.6l3.5-2.8 4.3 2.1 1.2 13H17.4v1.6H6.6v-1.6H3l1.2-13 4.3-2.1Z" />
    <path d="M12 6.6v14.1M6.6 9.5v9.6M17.4 9.5v9.6" />
  </svg>
);

export const IconeLuva = (p: P) => (
  <svg {...base(p)}>
    <path d="M7.4 20.5v-3.6L4.6 12.5a1.4 1.4 0 0 1 2.3-1.6l1.6 1.9V6a1.3 1.3 0 0 1 2.6 0v5" />
    <path d="M11.1 11V4.8a1.3 1.3 0 0 1 2.6 0V11M13.7 11V5.8a1.3 1.3 0 0 1 2.6 0V11.4M16.3 11.4V8.2a1.3 1.3 0 0 1 2.6 0v5.9c0 2.6-1.1 4.1-2.4 5.2v1.2" />
    <path d="M7.4 20.5h9.1" />
  </svg>
);

export const IconeBota = (p: P) => (
  <svg {...base(p)}>
    <path d="M7.5 3.5h6.2v8.2l4.9 2a2.3 2.3 0 0 1 1.4 2.1v2.7H5.8l-.3-3.4 2-2.2V3.5Z" />
    <path d="M5.8 20.5H20M7.5 7.5h6.2" />
  </svg>
);

export const ICONE_CATEGORIA: Record<string, (p: P) => React.ReactElement> = {
  Tudo: (p) => <RiLayoutGridLine aria-hidden size={p.size} className={p.className} />,
  Motas: (p) => <RiMotorbikeLine aria-hidden size={p.size} className={p.className} />,
  Capacetes: IconeCapacete,
  Casacos: IconeCasaco,
  Luvas: IconeLuva,
  Botas: IconeBota,
};
