const paths={
planet:'<circle cx="12" cy="12" r="8"/><path d="M4 12C-5 20 9 17 16 13S25 4 18 7"/>',
play:'<path d="M6 3.5v17L20 12z" fill="currentColor"/>',
stop:'<rect x="5" y="5" width="14" height="14" fill="currentColor" rx="2"/>',
full:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5"/>',
exit:'<path d="M8 3v6H2m20 0h-6V3m0 18v-6h6M2 15h6v6"/>',
spin:'<path d="M8 7C4 7 1.5 9 1.5 12c0 3.5 4.4 6 10.5 6s10.5-2.5 10.5-6c0-2.7-2.6-4.8-6-5M8 4l3 3-3 3"/><path d="M12 14v-3"/>',
mesh:'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 0v10m0 10V12l9-5M3 7l9 5m-9 5 9-5 9 5"/>',
tags:'<circle cx="5" cy="17" r="2.8"/><path d="m7 15 6-7h8M13 12h8"/>',
minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
home:'<path d="M3 4v6h6M3.6 9a9 9 0 1 1 .4 7"/>',
engine:'<path d="M14 3C15 9 8 9 9 14c-2-1-3-3-3-4-5 10 5 14 11 10 5-3 4-10-3-17Z"/><path d="M12 21q-5-3 1-8c0 3 6 5 1 8"/>',
wave:'<path d="M7.8 12.5 4.5 6.9a1.4 1.4 0 0 1 2.4-1.4l3 5.2-3.6-6.2a1.4 1.4 0 0 1 2.4-1.4l3.6 6.2L9.5 4.5a1.4 1.4 0 1 1 2.4-1.4l3.2 5.5-1.6-2.8a1.4 1.4 0 0 1 2.4-1.4l4.3 7.5c3.9 7.4-5.6 13.6-11.2 7.8l-6-6.4c-1.2-1.7.7-3.4 2.3-2.2l2.5 1.4ZM18.7 2q3 1 3 4M2 17q1 4 4 5"/>',
parts:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
zoom:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5m-14-11h7m-3.5-3.5v7"/>',
visor:'<path d="M3 15a9 9 0 1 1 18 0l-3 4H6z"/><rect x="6" y="8" width="12" height="7" rx="3"/>'
}
export function icon(key){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+paths[key]+'</svg>'}
