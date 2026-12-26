import { useEffect, useMemo, useState } from 'react';
import { geoEqualEarth, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import type { Feature, Geometry, GeoJsonProperties } from 'geojson';
import { MongolAudioPlayer } from './components/MongolAudioPlayer';

type CountryFeature = Feature<Geometry, GeoJsonProperties>;
const worldFeatures = feature(world as never, (world as unknown as { objects: { countries: never } }).objects.countries) as unknown as { features: CountryFeature[] };

const milestones = [
  { year: 1206, title: '成吉思汗统一蒙古诸部', detail: '斡难河畔召开忽里台，铁木真被尊为成吉思汗。蒙古帝国正式建立。' },
  { year: 1211, title: '金朝战争开始', detail: '蒙古军队开始大规模进攻金朝，战争改变了东亚政治格局。' },
  { year: 1219, title: '西征花剌子模', detail: '蒙古军队越过中亚，帝国势力迅速延伸至河中地区与波斯。' },
  { year: 1227, title: '成吉思汗去世', detail: '窝阔台继承大汗之位，帝国继续向欧亚腹地扩张。' },
  { year: 1236, title: '拔都西征', detail: '蒙古军队进入钦察草原与东欧，金帐汗国逐渐形成。' },
  { year: 1251, title: '蒙哥即大汗位', detail: '帝国继续推进西亚与东亚战事，诸王系权力结构日益复杂。' },
  { year: 1259, title: '蒙哥去世与继承危机', detail: '忽必烈与阿里不哥争位，帝国中央权威出现分裂。' },
  { year: 1260, title: '四大汗国格局形成', detail: '钦察、察合台、伊儿与元朝统治体系逐步分化，彼此关系不断变化。' },
  { year: 1271, title: '国号大元', detail: '忽必烈改国号为大元，元朝成为蒙古帝国继承政治结构之一。' },
  { year: 1279, title: '南宋灭亡', detail: '元军完成对南宋的征服，统一中国本部。' },
  { year: 1294, title: '忽必烈去世', detail: '忽必烈去世，地图时间范围止于这一时期。' },
];

const regions = [
  { name: '元朝 / 大汗直辖', color: '#b78b50', note: '以大汗为中心的东亚统治核心', d: 'M535 180 L650 165 L735 205 L720 285 L650 320 L565 290 L520 235 Z' },
  { name: '察合台汗国', color: '#9a7650', note: '中亚地区，统治范围随时期变化', d: 'M420 205 L535 180 L565 290 L490 330 L415 290 Z' },
  { name: '伊儿汗国', color: '#a65c45', note: '伊朗及周边地区，具有独立政治中心', d: 'M300 250 L415 245 L490 330 L430 390 L330 360 L275 305 Z' },
  { name: '金帐汗国', color: '#71816c', note: '钦察草原及东欧部分地区', d: 'M185 155 L330 145 L420 205 L415 245 L300 250 L220 225 Z' },
];

function AtlasMap({ year, showModern }: { year: number; showModern: boolean }) {
  const [landPath, setLandPath] = useState('');
  const projection = useMemo(() => geoEqualEarth().scale(158).translate([500, 255]), []);
  const path = useMemo(() => geoPath(projection), [projection]);
  useEffect(() => {
    const land = worldFeatures.features.map((f) => path(f) || '').join(' ');
    setLandPath(land);
  }, [path]);
  const opacity = Math.min(1, Math.max(.18, (year - 1200) / 28));
  return <svg className="atlas-svg" viewBox="0 0 1000 520" role="img" aria-label={`蒙古帝国历史示意地图，年份 ${year}`}>
    <defs>
      <pattern id="map-grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#d5c9b5" strokeWidth=".6" opacity=".4"/></pattern>
      <filter id="soft"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <rect width="1000" height="520" fill="#e9e0ce"/><rect width="1000" height="520" fill="url(#map-grid)"/>
    <g transform="translate(0 0)">
      <path d={landPath} fill="#c9bea9" stroke="#a89b86" strokeWidth=".65" />
      {regions.map((r, i) => <g key={r.name} opacity={year < 1250 && i > 1 ? opacity * .7 : opacity}>
        <path d={r.d} fill={r.color} fillOpacity=".55" stroke={r.color} strokeWidth="2" strokeDasharray={year < 1260 ? 'none' : '5 4'} />
        <path d={r.d} fill="none" stroke="#fff4dc" strokeWidth="1" opacity=".5" />
      </g>)}
      {showModern && <g fill="none" stroke="#7e6d5a" strokeWidth="1" strokeDasharray="3 5" opacity=".85">
        <path d="M130 150L230 190L310 180L400 220L490 190L590 210L690 185L810 240" />
        <path d="M250 90L280 190L310 300L360 410M520 80L540 180L560 280L590 400M700 100L680 200L720 300L760 420" />
      </g>}
      <g className="map-labels">
        <text x="630" y="246">元朝</text><text x="460" y="267">察合台</text><text x="360" y="325">伊儿汗国</text><text x="285" y="190">金帐汗国</text>
        <text x="520" y="125" className="small">蒙古高原</text><text x="740" y="365" className="small">太平洋</text><text x="150" y="370" className="small">地中海</text>
      </g>
      {[[560,220,'喀喇和林'],[650,265,'大都'],[355,300,'大不里士'],[285,190,'萨莱']].map(([x,y,n]) => <g key={String(n)}><circle cx={Number(x)} cy={Number(y)} r="4" fill="#812f22" stroke="#fff" strokeWidth="1.5"/><text x={Number(x)+8} y={Number(y)-8} className="city-label">{String(n)}</text></g>)}
    </g>
  </svg>;
}

export default function App() {
  const [year, setYear] = useState(1279);
  const [playing, setPlaying] = useState(false);
  const [showModern, setShowModern] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setYear((y) => y >= 1294 ? 1206 : y + 1), 850);
    return () => window.clearInterval(timer);
  }, [playing]);
  const event = [...milestones].reverse().find((m) => m.year <= year) ?? milestones[0];
  const visibleMilestones = milestones.filter((m) => m.year <= year);
  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">ᛟ</span><span><b>THE MONGOL EMPIRE</b><small>INTERACTIVE HISTORICAL ATLAS · 1206—1294</small></span></a>
      <div className="top-meta"><span>EURASIAN HISTORY PROJECT</span><span className="live-dot">● HISTORICAL MODE</span></div>
    </header>
    <section className="hero">
      <div><p className="eyebrow">UNDER THE ETERNAL BLUE SKY</p><h1>长生天之下</h1><p className="subtitle">蒙古帝国 · 欧亚大陆的崛起与变迁</p></div>
      <p className="hero-copy">追随帝国的扩张、分裂与演变。<br/>在时间与疆域之间，重新理解十三世纪的欧亚世界。</p>
    </section>
    <section className="map-section">
      <div className="map-head"><div><span className="eyebrow">HISTORICAL TERRITORY</span><h2>疆域演变</h2></div><div className="map-actions"><button onClick={() => setShowModern((v) => !v)} className={showModern ? 'active' : ''}> {showModern ? '隐藏' : '显示'}现代国界</button><button onClick={() => setPlaying((v) => !v)} className="play-button">{playing ? 'Ⅱ 暂停时间' : '▶ 播放时间'}</button></div></div>
      <div className="map-frame"><AtlasMap year={year} showModern={showModern}/><div className="map-stamp">MONGOLIA<br/>13TH CENTURY</div><div className="map-caption">示意疆域 · 非逐年精确边界</div></div>
      <div className="year-control"><div className="year-display"><span>SELECTED YEAR</span><strong>{year}</strong></div><input aria-label="选择年份" type="range" min="1206" max="1294" value={year} onChange={(e) => {setYear(Number(e.target.value));setPlaying(false);}}/><div className="year-ends"><span>1206 · 帝国建立</span><span>1294 · 忽必烈去世</span></div></div>
    </section>
    <section className="lower-grid">
      <article className="panel event-panel"><div className="panel-kicker">THE CHRONICLE / {event.year}</div><h2>{event.title}</h2><p>{event.detail}</p><div className="event-track">{milestones.map((m,i)=><button key={m.year} title={m.title} className={m.year===event.year?'current':''} onClick={()=>{setYear(m.year);setPlaying(false);setSelected(i);}}><span/>{m.year}</button>)}</div></article>
      <article className="panel realm-panel"><div className="panel-kicker">SUCCESSOR KHANATES</div><h2>四大汗国与元朝</h2><p className="panel-intro">帝国分化后的政治实体并非始终统一受中央直接控制。</p>{regions.map(r=><div className="realm" key={r.name}><i style={{background:r.color}}/><div><b>{r.name}</b><small>{r.note}</small></div></div>)}</article>
    </section>
    <section className="audio-wrap"><div className="audio-intro"><span className="eyebrow">ORIGINAL STEPPE SOUNDSCAPE</span><h2>长生天之下 · 听见草原</h2><p>呼麦、马头琴与战鼓构成的原创史诗氛围音乐。</p></div><MongolAudioPlayer /></section>
    <footer><span>THE MONGOL EMPIRE ATLAS</span><span>历史疆域为示意表达 · 具体边界与统治关系因时期而异</span><span>1206 — 1294</span></footer>
  </main>;
}
