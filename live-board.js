/* DART 5 – Dartscheibe (gemeinsam für Haupt-App und 2. Handy) */
/* Dartscheibe: Zeichnen (SVG) und Treffer bestimmen. Koordinaten: Mitte 0/0, x nach rechts, y nach oben, 1 = Außenkante Doppelring (170 mm) */
const LB=(()=>{const ORD=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5],R={bi:6.35/170,bo:15.9/170,ti:99/170,to:107/170,di:162/170,dd:1};
  function hit(x,y){const r=Math.hypot(x,y);if(r>R.dd)return{seg:'Daneben',v:0,m:0,n:0};if(r<=R.bi)return{seg:'Bull',v:50,m:2,n:25};if(r<=R.bo)return{seg:'25',v:25,m:1,n:25};
    const a=((Math.atan2(x,y)*180/Math.PI)+369)%360,n=ORD[Math.floor(a/18)],m=r>=R.di?2:(r>=R.ti&&r<=R.to)?3:1;return{seg:(m===3?'T':m===2?'D':'')+n,v:n*m,m,n};}
  const pt=(r,a)=>{const t=a*Math.PI/180;return [(Math.sin(t)*r).toFixed(4),(-Math.cos(t)*r).toFixed(4)];};
  const sec=(r1,r2,a1,a2,f)=>{const[p1x,p1y]=pt(r2,a1),[p2x,p2y]=pt(r2,a2),[p3x,p3y]=pt(r1,a2),[p4x,p4y]=pt(r1,a1);return `<path d="M${p1x} ${p1y}A${r2} ${r2} 0 0 1 ${p2x} ${p2y}L${p3x} ${p3y}A${r1} ${r1} 0 0 0 ${p4x} ${p4y}Z" fill="${f}"/>`;};
  function svg(o={}){let s='';const dk='#1b1b1e',lt='#efe3c4',rd='#d33a3a',gr='#1f8a4c';
    s+=`<circle r="1.28" fill="#111"/>`;
    ORD.forEach((n,i)=>{const a1=i*18-9,a2=i*18+9,ev=i%2===0;s+=sec(R.di,R.dd,a1,a2,ev?rd:gr)+sec(R.to,R.di,a1,a2,ev?dk:lt)+sec(R.ti,R.to,a1,a2,ev?rd:gr)+sec(R.bo,R.ti,a1,a2,ev?dk:lt);
      const[tx,ty]=pt(1.14,i*18);s+=`<text x="${tx}" y="${ty}" font-size=".13" font-weight="800" fill="#fff" text-anchor="middle" dominant-baseline="central" font-family="Barlow,Inter,sans-serif">${n}</text>`;});
    s+=`<circle r="${R.bo}" fill="${gr}"/><circle r="${R.bi}" fill="${rd}"/>`;
    s+=[R.dd,R.di,R.to,R.ti,R.bo,R.bi].map(r=>`<circle r="${r}" fill="none" stroke="#9a9aa3" stroke-width=".006"/>`).join('');
    s+=ORD.map((_,i)=>{const[a,b]=pt(R.bo,i*18-9),[c,d]=pt(R.dd,i*18-9);return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#9a9aa3" stroke-width=".006"/>`;}).join('');
    (o.darts||[]).forEach((d,i)=>{if(d.m===0&&d.x==null)return;const x=(d.x||0).toFixed(4),y=(-(d.y||0)).toFixed(4),sel=o.sel===i;
      s+=`<g class="lbd${sel?' sel':''}" style="--i:${i}"><circle cx="${x}" cy="${y}" r=".07" fill="none" stroke="${sel?'#ffd34d':'#fff'}" stroke-width=".018" class="lbr"/><circle cx="${x}" cy="${y}" r=".045" fill="${sel?'#ffd34d':'#b48cff'}" stroke="#fff" stroke-width=".012"/><text x="${x}" y="${(+y-.1).toFixed(4)}" font-size=".1" font-weight="800" fill="#fff" text-anchor="middle" font-family="Barlow,Inter,sans-serif" stroke="#000" stroke-width=".02" paint-order="stroke">${i+1}</text></g>`;});
    return `<svg ${o.id?`id="${o.id}"`:''} class="${o.cls||''}" viewBox="-1.3 -1.3 2.6 2.6" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;}
  function toBoard(el,cx,cy){const m=el.getScreenCTM();if(!m)return null;const p=new DOMPoint(cx,cy).matrixTransform(m.inverse());return{x:p.x,y:-p.y};}
  return {hit,svg,toBoard,ORD,R};})();
