/* GuideOne mobile — Search & Guideline list & Score */

const { colors, Icon, Pill, Card, Eyebrow, SearchBar, AppHeader, PrimaryBtn } = window.GO;

function SearchScreen({ onBack, onOpenGuideline, onOpenScore }) {
  const [q, setQ] = React.useState('심방세동');
  const [filter, setFilter] = React.useState('전체');
  const filters = ['전체','학회','연도','유형','보험','점수'];
  const allResults = [
    { type:'guideline', kind:'유형:가이드라인', soc:'대한심장학회', socCode:'KSC', socShort:'KSC', year:2023, ttl:'비판막성 심방세동 항응고 치료', sub:'CHA₂DS₂-VASc ≥ 2 알고리즘', tag:'Class I', tagColor:colors.rec.I, hira:true },
    { type:'score',     kind:'유형:점수',     soc:'점수',          socCode:'SCORE', socShort:'점수', year:2024,  ttl:'CHA₂DS₂-VASc',                  sub:'뇌졸중 위험 평가',         tag:'9점 만점',  tagColor:colors.brand[600], hira:false },
    { type:'guideline', kind:'유형:가이드라인', soc:'대한심장학회', socCode:'KSC', socShort:'KSC', year:2022, ttl:'심방세동의 율동 조절',          sub:'리듬 vs 심박수 조절 결정',  tag:'Class IIa', tagColor:colors.rec.IIa, hira:true },
    { type:'guideline', kind:'유형:가이드라인', soc:'대한신장학회', socCode:'KSN', socShort:'KSN', year:2021, ttl:'AF 환자에서 신기능별 항응고제', sub:'eGFR < 30 약물 선택',     tag:'LOE B',     tagColor:'#7C3AED', hira:false },
    { type:'score',     kind:'유형:점수',     soc:'점수',          socCode:'SCORE', socShort:'점수', year:2024,  ttl:'HAS-BLED',                       sub:'출혈 위험 평가',           tag:'9점 만점', tagColor:colors.brand[600], hira:false },
    { type:'insurance', kind:'유형:보험',     soc:'HIRA',          socCode:'HIRA', socShort:'HIRA', year:2024,  ttl:'NOAC 급여 인정 기준',           sub:'CHA₂DS₂-VASc ≥ 2 + AF',  tag:'급여',     tagColor:'#059669', hira:true },
  ];
  // Each filter exposes a different secondary axis (학회/연도/유형/보험/점수)
  const facetFor = (f) => {
    if (f === '학회') return ['전체','대한심장학회','대한신장학회','HIRA'];
    if (f === '연도') return ['전체','2024','2023','2022','2021'];
    if (f === '유형') return ['전체','가이드라인','점수','보험'];
    if (f === '보험') return ['전체','급여','비급여'];
    if (f === '점수') return ['전체','심혈관','출혈','패혈증'];
    return [];
  };
  const [facet, setFacet] = React.useState('전체');
  React.useEffect(()=>{ setFacet('전체'); }, [filter]);
  const results = allResults.filter(r => {
    if (filter === '전체') return true;
    if (filter === '학회') return facet==='전체' || r.soc === facet;
    if (filter === '연도') return facet==='전체' || String(r.year) === facet;
    if (filter === '유형') {
      if (facet==='전체') return true;
      if (facet==='가이드라인') return r.type==='guideline';
      if (facet==='점수') return r.type==='score';
      if (facet==='보험') return r.type==='insurance';
    }
    if (filter === '보험') return r.hira;
    if (filter === '점수') return r.type==='score';
    return true;
  });
  const subFacets = facetFor(filter);
  return (
    <div style={{ background:colors.bg.secondary, minHeight:'100%' }}>
      <div style={{ background:'#fff', padding:'14px 16px 12px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <button onClick={onBack} style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:colors.fg.primary, marginLeft:-8 }}>
            <Icon name="chevron-left" size={24}/>
          </button>
          <div style={{ flex:1 }}><SearchBar value={q} onChange={setQ}/></div>
        </div>
        <div style={{ display:'flex', gap:6, marginTop:12, overflowX:'auto', paddingBottom:2 }}>
          {filters.map(f => (
            <Pill key={f} active={filter===f} onClick={()=>setFilter(f)}>{f}</Pill>
          ))}
        </div>
        {subFacets.length ? (
          <div style={{ display:'flex', gap:6, marginTop:8, overflowX:'auto', paddingBottom:2 }}>
            {subFacets.map(sf => (
              <button key={sf} onClick={()=>setFacet(sf)} style={{
                padding:'6px 12px', borderRadius:9999, border:0, cursor:'pointer',
                background: facet===sf ? colors.fg.primary : colors.bg.secondary,
                color: facet===sf ? '#fff' : colors.fg.secondary,
                font:'700 12px var(--font-sans)', whiteSpace:'nowrap',
              }}>{sf}</button>
            ))}
          </div>
        ) : null}
      </div>
      <div style={{ padding:'12px 16px 120px' }}>
        <Eyebrow>검색 결과 {results.length}건</Eyebrow>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {results.map((r,i) => (
            <Card key={i} onClick={r.type==='score' ? onOpenScore : onOpenGuideline}>
              <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                <div style={{
                  width:38, height:38, borderRadius:10,
                  background: r.type==='score' ? '#FEF3C7' : colors.brand[50],
                  color: r.type==='score' ? '#B45309' : colors.brand[600],
                  display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                }}>
                  <Icon name={r.type==='score' ? 'calculator' : 'file-text'} size={18}/>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ font:'600 11px var(--font-sans)', color:colors.fg.tertiary, marginBottom:3, letterSpacing:'0.04em' }}>
                    <span style={{ fontWeight:700, color: r.type==='score' ? '#B45309' : colors.brand[600] }}>{r.soc}</span>
                    {r.year ? <span> · {r.year}</span> : null}
                  </div>
                  <h3 style={{ margin:'0 0 3px', font:'700 15px var(--font-sans)', letterSpacing:'-0.01em', color:colors.fg.primary }}>{r.ttl}</h3>
                  <p style={{ margin:0, font:'500 13px var(--font-sans)', color:colors.fg.secondary }}>{r.sub}</p>
                  <span style={{
                    display:'inline-block', marginTop:6, padding:'2px 9px', borderRadius:9999,
                    background:'#fff', border:`1px solid ${r.tagColor}30`, color:r.tagColor,
                    font:'700 11px var(--font-sans)',
                  }}>{r.tag}</span>
                </div>
                <Icon name="chevron-right" size={20} color={colors.fg.tertiary}/>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function GuidelineScreen({ onBack }) {
  return (
    <div style={{ background:colors.bg.secondary, minHeight:'100%', paddingBottom:120 }}>
      <AppHeader onBack={onBack} eyebrow="대한심장학회 · 2023" title="비판막성 심방세동 항응고 치료"
        right={<button style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:colors.fg.primary }}><Icon name="bookmark" size={22}/></button>}/>
      <div style={{ padding:'10px 16px 0' }}>
        <Card>
          <Eyebrow color={colors.rec.I}>✓ Class I · LOE A</Eyebrow>
          <h2 style={{ margin:'0 0 8px', font:'800 19px var(--font-sans)', letterSpacing:'-0.025em', color:colors.fg.primary }}>
            CHA₂DS₂-VASc ≥ 2 환자에서 경구 항응고제 사용을 권고함
          </h2>
          <p style={{ margin:0, font:'500 14px/1.55 var(--font-sans)', color:colors.fg.secondary }}>
            비판막성 심방세동 환자 중 CHA₂DS₂-VASc 점수가 2점 이상인 경우, NOAC (직접경구항응고제) 또는 와파린의 사용이 권고된다. NOAC은 가능한 경우 1차 선택 약제로 고려한다.
          </p>
        </Card>
        <div style={{ height:8 }}/>
        <Card>
          <Eyebrow>관련 점수</Eyebrow>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {[
              { ttl:'CHA₂DS₂-VASc', sub:'뇌졸중 위험 평가' },
              { ttl:'HAS-BLED', sub:'출혈 위험 평가' },
            ].map((s,i)=>(
              <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderTop: i===0 ? 0 : `1px solid ${colors.bg.tertiary}` }}>
                <div style={{ width:32, height:32, borderRadius:8, background:'#FEF3C7', color:'#B45309', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Icon name="calculator" size={16}/>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ font:'700 14px var(--font-sans)', color:colors.fg.primary }}>{s.ttl}</div>
                  <div style={{ font:'500 12px var(--font-sans)', color:colors.fg.tertiary }}>{s.sub}</div>
                </div>
                <Icon name="chevron-right" size={18} color={colors.fg.tertiary}/>
              </div>
            ))}
          </div>
        </Card>
        <div style={{ height:8 }}/>
        <Card>
          <Eyebrow>출처</Eyebrow>
          <div style={{
            display:'flex', alignItems:'center', gap:10, padding:'10px 12px',
            background:colors.brand[50], borderRadius:12,
          }}>
            <Icon name="external-link" size={18} color={colors.brand[600]}/>
            <div style={{ flex:1, font:'600 13px var(--font-sans)', color:colors.brand[700] }}>
              대한심장학회 가이드라인 원문 보기
            </div>
            <Icon name="chevron-right" size={18} color={colors.brand[600]}/>
          </div>
          <p style={{ margin:'10px 2px 0', font:'500 11px var(--font-sans)', color:colors.fg.tertiary }}>
            검수 2025-03-12 · 본문은 학회 사이트에 저장됩니다 (저작권 보호)
          </p>
        </Card>
      </div>
    </div>
  );
}

function ScoreScreen({ onBack }) {
  const [vals, setVals] = React.useState({ chf:false, htn:true, age75:true, dm:true, stroke:false, vasc:true, age65:false, sex:false });
  const items = [
    { k:'chf',    lbl:'울혈성 심부전',         pts:1 },
    { k:'htn',    lbl:'고혈압',                  pts:1 },
    { k:'age75',  lbl:'연령 ≥ 75',               pts:2 },
    { k:'dm',     lbl:'당뇨',                    pts:1 },
    { k:'stroke', lbl:'뇌졸중/TIA 과거력',       pts:2 },
    { k:'vasc',   lbl:'혈관질환 (관상/말초)',    pts:1 },
    { k:'age65',  lbl:'연령 65–74',              pts:1 },
    { k:'sex',    lbl:'여성',                    pts:1 },
  ];
  const total = items.reduce((s,i)=> s + (vals[i.k] ? i.pts : 0), 0);
  const interp = total === 0 ? '저위험' : total === 1 ? '중간 위험' : '고위험군 — 가이드라인 본문 참조';
  const interpColor = total >= 2 ? colors.accent[700] : total === 1 ? '#B45309' : colors.fg.secondary;

  return (
    <div style={{ background:colors.bg.secondary, minHeight:'100%', paddingBottom:140 }}>
      <AppHeader onBack={onBack} eyebrow="Score · 심방세동" title="CHA₂DS₂-VASc"/>
      <div style={{ padding:'10px 16px 0' }}>
        <Card>
          <p style={{ margin:'0 0 12px', font:'500 13px var(--font-sans)', color:colors.fg.secondary }}>
            비판막성 심방세동 환자의 1년 뇌졸중 위험을 추정합니다.
          </p>
          {items.map((it,i)=>(
            <label key={it.k} style={{
              display:'flex', alignItems:'center', gap:12, padding:'12px 0',
              borderTop: i===0 ? 0 : `1px solid ${colors.bg.tertiary}`, cursor:'pointer',
            }}>
              <input type="checkbox" checked={vals[it.k]} onChange={e=>setVals({...vals,[it.k]:e.target.checked})}
                style={{ width:22, height:22, accentColor:colors.accent[500] }}/>
              <div style={{ flex:1, font:'600 14px var(--font-sans)', color:colors.fg.primary }}>{it.lbl}</div>
              <div style={{ font:'700 13px var(--font-mono)', color:vals[it.k] ? colors.accent[700] : colors.fg.tertiary, fontVariantNumeric:'tabular-nums' }}>
                +{it.pts}
              </div>
            </label>
          ))}
        </Card>
      </div>

      {/* Result panel */}
      <div style={{ padding:'12px 16px 0' }}>
        <Card style={{ background:colors.fg.primary, color:'#fff' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div>
              <div style={{ font:'800 10px var(--font-sans)', letterSpacing:'0.18em', textTransform:'uppercase', color:'rgba(255,255,255,.6)' }}>합계</div>
              <div style={{ font:'500 13px var(--font-sans)', color: total >= 2 ? colors.accent[300] : 'rgba(255,255,255,.7)', marginTop:2 }}>{interp}</div>
            </div>
            <div style={{ font:'800 44px/1 var(--font-sans)', letterSpacing:'-0.025em', fontVariantNumeric:'tabular-nums' }}>
              {total}<span style={{ font:'600 16px var(--font-sans)', marginLeft:4, color:'rgba(255,255,255,.7)' }}>점</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

window.SearchScreen = SearchScreen;
window.GuidelineScreen = GuidelineScreen;
window.ScoreScreen = ScoreScreen;
