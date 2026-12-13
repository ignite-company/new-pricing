const paths = {
  tag:'M3 3h9l10 10-9 9L3 12Z M8 8h.1',
  reset:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
  collapse:'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  edit:'M4 20l1-5L17 3l4 4L9 19Z M14 6l4 4',
  calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2M8 7h8M8 12h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1m4 0h.1',
  spark:'M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3M19 2v6m-3-3h6',
  trend:'M2 18l7-7 4 4 9-10M15 5h7v7',
  left:'M21 12H3m7-7-7 7 7 7',right:'M3 12h18m-7-7 7 7-7 7',
  info:'M12 22a10 10 0 1 1 .01 0M12 11v5m0-9v.3',
  check:'M4 12l5 5L20 6',
  link:'M10 14a5 5 0 0 1 0-7l3-3a5 5 0 0 1 7 7l-2 2M14 10a5 5 0 0 1 0 7l-3 3a5 5 0 0 1-7-7l2-2'
};
export const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;

// Two crossing ribbons, drawn in the panel's own coordinate system.
export function ribbon() {
  let lines = '';
  for(let i=0;i<70;i++){
    const t=i/69;
    lines+=`<path opacity="${.9-.72*t}" d="M-10 ${100+t*90} C160 ${-8+t*260} 240 ${260-t*110} 410 ${90+t*12} S590 ${20+t*280} 680 ${60+t*180}"/>`;
    lines+=`<path opacity="${.45-.38*t}" d="M-10 ${180+t*70} Q160 ${10+t*90} 340 ${139+t*36} T660 ${10+t*150}"/>`;
  }
  return `<svg class="wave" aria-hidden="true" viewBox="0 0 600 220" preserveAspectRatio="none" fill="none" stroke="#ff2935" stroke-width=".85">${lines}</svg>`;
}
