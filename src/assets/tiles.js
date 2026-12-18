const petals=['#ffae00','#ff6654','#f04a9d','#8366ea','#239fff','#17cdb1','#83cd28','#f8dd00'];
const art={
  browser:`<circle cx="32" cy="32" r="25" fill="#fff"/><circle cx="32" cy="32" r="22" fill="#149bff"/><circle cx="32" cy="32" r="18.8" stroke="white" stroke-width="3" stroke-dasharray="1 3.216" fill="none"/><path d="M49 15 36 36 28 28Z" fill="#ff4039"/><path d="M15 49 36 36 28 28Z" fill="white"/>`,
  messages:`<path fill="white" d="M32 9C17.2 9 6 18.1 6 30c0 7 4 13.1 10.5 17L13 56l12-5.8c2.1.5 4.6.8 7 .8 14.8 0 26-9.1 26-21S46.8 9 32 9Z"/>
    <g fill="#23bc5d"><circle cx="20.5" cy="30" r="2.7"/><circle cx="32" cy="30" r="2.7"/><circle cx="43.5" cy="30" r="2.7"/></g>`,
  camera:`<path d="M7 26 28 9a6 6 0 0 1 8 0l21 17v4.5H7Z" fill="#b8f5ff"/>
    <path d="m10 29 22-17 22 17v18q0 7-7 7H17q-7 0-7-7Z" fill="white"/>
    <circle cx="32" cy="35.5" r="14" fill="#c0e7ff"/><circle cx="32" cy="35.5" r="12" fill="#136bb9"/>
    <circle cx="32" cy="35.5" r="8.7" fill="#102e62"/><circle cx="32" cy="35.5" r="5" fill="#144789"/>
    <circle cx="35.5" cy="32" r="3.3" fill="white"/><circle cx="28.3" cy="38.7" r="1.65" fill="#5edbff"/>
    <circle cx="50" cy="13.5" r="4.3" fill="#7dffe4" stroke="#fff" stroke-width="1.6"/>`,
  photos:petals.map((color,i)=>`<rect x="23.2" y="4" width="17.6" height="26.7" rx="8.8" fill="${color}" fill-opacity=".82" transform="rotate(${i*45} 32 32)"/>`).join(''),
  ride:`<path d="M31 8q4-2 5 2l13 43q.6 4-3.5 2L32 46l-14 9q-4 2-3-2Z" fill="white" transform="rotate(35 32 32)"/>
    <path d="M34.3 8.5 32 46l-14 9q-4 2-3-2L30 10q1-3 4.3-1.5Z" fill="#ffebc1" transform="rotate(35 32 32)"/>`,
  codez:`<path fill="#ffffff" d="M12 15h34L24 40H11l15-17H12z"/>
    <path fill="#70eddc" d="M51 50H17l22-25h13L37 42h14z"/>
    <path fill="#b7cbff" d="M50 4q1.5 8 10 9-8.5 1-10 9-1.5-8-10-9 8.5-1 10-9Z"/>`,
  settings:`<circle cx="32" cy="32" r="26" fill="#4c545d" stroke="#eff3f6" stroke-width="1.2"/>
    <circle cx="32" cy="32" r="23" fill="none" stroke="#c5cbd0" stroke-width="4" stroke-dasharray="1.55 2.06"/>
    <g fill="#e9edef">${Array.from({length:12},(_,n)=>`<path d="M28.6 18 30 10h4l1.4 8Z" transform="rotate(${30*n} 32 32)"/>`).join('')}</g>
    <circle cx="32" cy="32" r="17" fill="#e9edef"/><circle cx="32" cy="32" r="12.3" fill="#737f89"/>
    <circle cx="32" cy="32" r="10" fill="#36414c" stroke="#bbc2c9" stroke-width="1.2"/>
    <path d="M25 33a7 7 0 0 1 13-4" fill="none" stroke="#69727b" stroke-width="1.4" stroke-linecap="round"/>`,
  form:`<path d="M9 50V25L32 10l23 15v25H37V35H27v15z" fill="white"/><path d="M27 26h10" stroke="#3d61bc" stroke-width="3"/>`,
  ticket:`<g transform="rotate(-15 32 32)"><path d="M8 17q0-3 3-3h42q3 0 3 3v9a6 6 0 0 0 0 12v9q0 3-3 3H11q-3 0-3-3v-9a6 6 0 0 0 0-12Z" fill="#fff4e5"/>
    <path stroke="#f65854" stroke-width="2.3" stroke-dasharray="3 3" d="M42 16v32"/><path fill="#f65854" d="m26 21 3 7 8 1-6 5 1 8-6-4-7 4 2-8-6-5 8-1z"/></g>`
};

export const apps={
  browser:['浏览器','#fff','#d8e1ec'],
  messages:['消息','#67e87b','#08ae4e'],
  camera:['看家','#36ccf6','#126bea'],
  photos:['照片','#fff','#f6f8fb'],
  ride:['出行','#ffb133','#fa5a18'],
  codez:['CodeZ','#414772','#10112a'],
  settings:['设置','#e6eaee','#97a0ad'],
  form:['公寓服务','#448ff1','#173daf'],
  ticket:['观演通','#ff834e','#ea244b']
};
export const tile=id=>`<i class="app-icon" style="background:linear-gradient(165deg,${apps[id][1]},${apps[id][2]})"><svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">${art[id]}</svg></i>`;
