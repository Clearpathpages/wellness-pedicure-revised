// Joins pages/*.html (layout) with content/*.json (what the owner edits at /admin) into dist/.
// {{file.field}} = text from content/file.json. {{{block.name}}} = a repeating part built below.
import {readFileSync as read,writeFileSync as write,rmSync,cpSync,readdirSync,existsSync} from 'node:fs';
import sharp from 'sharp';

const load=n=>JSON.parse(read(`content/${n}.json`,'utf8'));
const home=load('home'),services=load('services'),hours=load('hours'),careers=load('careers');

const esc=s=>String(s??'').trim().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// Only these kinds of link are allowed in the owner's text: [words](address)
const SAFE=/^(https?:\/\/|mailto:|tel:|sms:|#|\/(?!\/)|[\w-]+\.html)/i;
const NOWRAP=/Se habla español|expert-guided/g;
const text=s=>esc(s)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,t,u)=>SAFE.test(u)?`<a href="${u}">${t}</a>`:t)
  .replace(/\s*\n\s*/g,' ')
  .replace(NOWRAP,'<span style="white-space:nowrap">$&</span>');
const paras=s=>String(s??'').split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean).map(text);
const li=a=>(a||[]).map(x=>`<li>${text(x)}</li>`).join('');
const js=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028|\u2029/g,' ');
const file=p=>'static'+p;
const need=(p,where)=>{if(!p||!existsSync(file(p)))throw new Error(`Missing photo "${p}" in ${where}`);return esc(p)};
const large=p=>{const l=p.replace(/(\.\w+)$/,'-large$1');return existsSync(file(l))?l:p};

// Services: keep each one's address on the booking page unique, and stable for existing services.
const SQUARE='https://book.squareup.com/appointments/kpx4hksbxa2urm/location/NHGDH1QB0M5Q4/services';
const used=new Set();
const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'service';
const groups=services.groups.map(g=>({title:text(g.title),services:(g.services||[]).map(s=>{
  const base=s.id||slug(s.name);let id=base;for(let n=2;used.has(id);n++)id=`${base}-${n}`;used.add(id);
  const sq=(s.square_id||'').trim().split(/[?#]/)[0].split('/').filter(Boolean).pop()||'';
  return {id,name:text(s.name),price:text(s.price),time:text(s.time),sum:text(s.summary),more:paras(s.details),notes:paras(s.notes),
    square:/^[A-Z0-9]{16,}$/.test(sq)?`${SQUARE}/${sq}`:SQUARE};
})})).filter(g=>g.services.length);

// "Mon, Wed, Fri: 10 to 5" from the day-by-day list
const byHours=new Map();
for(const h of hours.hours){const k=text(h.hours);byHours.set(k,[...(byHours.get(k)||[]),h.day.slice(0,3)])}

const nth=['','second ','third ','fourth '];
const baFig=async(p,alt,label,i)=>{
  const m=await sharp(file(need(p,'before and after'))).metadata();const swap=m.orientation>=5;
  return `<figure><button class="ba-shot" type="button" aria-label="Enlarge the ${nth[i]??''}${label.toLowerCase()} photo"><img loading="lazy" src="${esc(p)}" width="${swap?m.height:m.width}" height="${swap?m.width:m.height}" alt="${esc(alt)}"></button><figcaption>${label}</figcaption></figure>`;
};
const beforeAfter=(await Promise.all((home.gallery.before_after||[]).map(async(b,i)=>`
      <div class="before-after">
        ${await baFig(b.before,b.before_alt,'Before',i)}
        ${await baFig(b.after,b.after_alt,'After',i)}
        <p>${text(b.text)}</p>
      </div>`))).join('');

const block={
  promo:hours.promo?.trim()?`<div class="promo">${text(hours.promo)}</div>\n`:'',
  credentials:home.credentials.map(c=>`\n      <li><b>${text(c.title)}</b>${text(c.text)}</li>`).join('')+'\n    ',
  care_for:li(home.concerns.care_for),
  onc_included:home.oncology.included.map(c=>`\n            <li><b>${text(c.title)}</b> – ${text(c.text)}</li>`).join('')+'\n          ',
  onc_faq:home.oncology.faq.map(q=>`\n        <details>\n          <summary>${text(q.question)}</summary>\n          <p>${text(q.answer)}</p>\n        </details>`).join('')+'\n      ',
  points:home.waterless.points.map(p=>`\n        <li><h3>${text(p.title)}</h3><p>${text(p.text)}</p></li>`).join('')+'\n      ',
  gallery:home.gallery.photos.map(p=>`\n        <button class="shot" type="button"><img loading="lazy" src="${need(p.photo,'gallery')}" data-full="${esc(large(p.photo))}" alt="${esc(p.alt)}"><span>${text(p.caption)}</span></button>`).join('')+'\n',
  before_after:beforeAfter+'\n      </div>\n',
  steps:home.first_visit.steps.map((s,i)=>`\n          <li><b>${i?text(s.title):`<a href="new-clients.html">${text(s.title)}</a>`}</b><span>${text(s.text)}</span></li>`).join('')+'\n        ',
  stats:home.team.stats.map(s=>`\n            <li><b>${text(s.title)}</b>${text(s.text)}</li>`).join('')+'\n          ',
  people:home.team.people.map(p=>`\n        <article><img loading="lazy" src="${need(p.photo,'team')}" alt="Portrait of ${esc(p.name)}"><h3>${text(p.name)}</h3><p class="role">${text(p.role)}</p><p>${text(p.bio)}</p></article>`).join('')+'\n',
  reviews:home.reviews.items.map(r=>`\n        <blockquote><span class="stars" role="img" aria-label="5 out of 5 stars">★★★★★</span><p>${paras(r.text).join('</p><p>')}</p><footer>${text(r.name)}, ${text(r.source)}</footer></blockquote>`).join('')+'\n',
  partner_serve:li(home.partner.serve),
  partner_why:li(home.partner.why),
  hours_grouped:[...byHours].map(([h,d])=>`${d.join(', ')}: ${h}`).join('<br>'),
  hours_js:js(hours.hours.map(h=>[esc(h.day),text(h.hours)])),
  // A treatment button falls back to the whole booking menu if its service was removed.
  finder_js:`const items=${js(home.concerns.items.map(c=>({tab:text(c.tab),title:text(c.title),desc:text(c.description),note:text(c.note),book:used.has(c.service)?'#'+c.service:''})))};`,
  services_js:`const groups=${js(groups)};`,
  careers_list:careers.list.map(x=>`\n        <li>${text(x)}</li>`).join('')+'\n      ',
};

for(const p of [home.hero,home.first_visit,home.team])need(p.photo,'home page');
if(!/^https:\/\//.test(careers.apply_link))throw new Error('The careers application link must start with https://');

const data={home,services,hours,careers,block};
const get=k=>{const v=k.split('.').reduce((o,x)=>o?.[x],data);if(v===undefined)throw new Error(`No content for {{${k}}}`);return v};
rmSync('dist',{recursive:true,force:true});
cpSync('static','dist',{recursive:true});
for(const p of readdirSync('pages')){
  const out=read(`pages/${p}`,'utf8').replace(/\{\{\{([\w.]+)\}\}\}|\{\{([\w.]+)\}\}/g,(m,raw,plain)=>
    raw?get(raw):/photo(_alt)?$|_link$/.test(plain)?esc(get(plain)):text(get(plain)));
  write(`dist/${p}`,out);
}

// Phone photos: turn upright, shrink, and strip hidden data such as the GPS location.
for(const n of readdirSync('dist/images')){
  if(!/\.(jpe?g|png|webp)$/i.test(n))continue;
  const p=`dist/images/${n}`,buf=read(p),m=await sharp(buf).metadata();
  if(m.width<=1600&&m.height<=2200&&!m.exif&&!m.xmp&&!m.iptc)continue;
  write(p,await sharp(buf).rotate().resize({width:1600,height:2200,fit:'inside',withoutEnlargement:true}).toBuffer());
}
console.log(`Built ${readdirSync('pages').length} pages, ${used.size} services.`);
