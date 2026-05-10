/* GuideOne mobile — Drug calc · Diagnostic criteria · Insurance (HIRA) · AI search */

const { colors: cColors, Icon: CIcon, Card: CCard, Eyebrow: CEyebrow } = window.GO;

/* =================== Drug calculator (약물 계산기) =================== */
function DrugCalcScreen({ onBack }) {
  const [drug, setDrug] = React.useState('Vancomycin');
  const [weight, setWeight] = React.useState(72);
  const [eGFR, setEGFR] = React.useState(45);

  const drugs = ['Vancomycin','Gentamicin','Heparin','Apixaban','Acetaminophen'];

  const dose = drug==='Vancomycin'
    ? Math.round(weight * 15)
    : drug==='Gentamicin'
    ? Math.round(weight * 5)
    : drug==='Heparin'
    ? Math.round(weight * 18)
    : drug==='Apixaban' ? 5 : 1000;
  const interval = eGFR>=60 ? 'q12' : eGFR>=30 ? 'q24' : 'q48';
  const unit = drug==='Apixaban' ? 'mg bid' : drug==='Acetaminophen' ? 'mg q6' : `mg ${interval}`;

  return (
    <div style={{ background:cColors.bg.primary, minHeight:'100%', paddingBottom:140 }}>
      <div style={{ background:'#fff', padding:'12px', display:'flex', alignItems:'center', borderBottom:`1px solid ${cColors.bg.tertiary}` }}>
        <button onClick={onBack} style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:cColors.fg.primary }}>
          <CIcon name="chevron-left" size={22}/>
        </button>
        <div style={{ font:'800 17px var(--font-sans)', color:cColors.fg.primary }}>약물 계산기</div>
      </div>

      <div style={{ padding:'18px 20px 0' }}>
        <CEyebrow>약제 선택</CEyebrow>
        <div style={{ display:'flex', gap:6, overflowX:'auto', padding:'2px 0' }}>
          {drugs.map(d=>(
            <button key={d} onClick={()=>setDrug(d)} style={{
              padding:'8px 14px', borderRadius:9999, border:0, cursor:'pointer', whiteSpace:'nowrap',
              background: drug===d ? cColors.brand[700] : '#fff',
              color: drug===d ? '#fff' : cColors.fg.secondary,
              border: drug===d ? 0 : `1px solid ${cColors.bg.tertiary}`,
              font:'700 13px var(--font-sans)',
            }}>{d}</button>
          ))}
        </div>
      </div>

      <div style={{ padding:'18px 16px 0' }}>
        <CEyebrow>입력값</CEyebrow>
        <CCard>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0' }}>
            <div>
              <div style={{ font:'700 14px var(--font-sans)', color:cColors.fg.primary }}>체중</div>
              <div style={{ font:'500 11px var(--font-sans)', color:cColors.fg.tertiary, marginTop:2 }}>kg · 실측치</div>
            </div>
            <input type="number" value={weight} onChange={e=>setWeight(+e.target.value||0)} style={{ width:80, padding:'8px 10px', borderRadius:8, border:`1px solid ${cColors.bg.tertiary}`, font:'800 14px var(--font-mono, var(--font-sans))', textAlign:'right', outline:0, fontVariantNumeric:'tabular-nums' }}/>
          </div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderTop:`1px solid ${cColors.bg.tertiary}` }}>
            <div>
              <div style={{ font:'700 14px var(--font-sans)', color:cColors.fg.primary }}>eGFR</div>
              <div style={{ font:'500 11px var(--font-sans)', color:cColors.fg.tertiary, marginTop:2 }}>mL/min/1.73m²</div>
            </div>
            <input type="number" value={eGFR} onChange={e=>setEGFR(+e.target.value||0)} style={{ width:80, padding:'8px 10px', borderRadius:8, border:`1px solid ${cColors.bg.tertiary}`, font:'800 14px var(--font-mono, var(--font-sans))', textAlign:'right', outline:0, fontVariantNumeric:'tabular-nums' }}/>
          </div>
        </CCard>
      </div>

      <div style={{ padding:'18px 16px 0' }}>
        <CEyebrow>계산 결과</CEyebrow>
        <div style={{ background:cColors.brand[700], color:'#fff', borderRadius:18, padding:'18px 20px' }}>
          <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.12em', opacity:.7, textTransform:'uppercase' }}>제안 용량</div>
          <div style={{ marginTop:8, font:'800 36px var(--font-mono, var(--font-sans))', letterSpacing:'-0.02em', fontVariantNumeric:'tabular-nums' }}>
            {dose}<span style={{ font:'700 16px var(--font-sans)', opacity:.85, marginLeft:6 }}>{unit}</span>
          </div>
          <div style={{ marginTop:8, font:'500 12px var(--font-sans)', opacity:.85 }}>
            {drug} · {weight}kg · eGFR {eGFR}
          </div>
        </div>
        <div style={{ marginTop:10, padding:12, borderRadius:12, background:'#FEF3C7', border:'1px solid #FDE68A', font:'600 12px/1.5 var(--font-sans)', color:'#92400E', display:'flex', gap:8 }}>
          <CIcon name="info" size={14} stroke={2.2}/>
          <div>참고용 계산 결과입니다. 처방·투여 결정은 임상의가 합니다. (본 앱은 의료기기가 아닙니다)</div>
        </div>
      </div>

      <div style={{ padding:'18px 16px 0' }}>
        <CEyebrow>참고 가이드</CEyebrow>
        <CCard>
          {[
            { soc:'IDSA', name:'Vancomycin TDM 2020', date:'2020.06' },
            { soc:'KSC',  name:'AKI 환자 항생제 조정', date:'2024.04' },
          ].map((it,i)=>(
            <div key={it.name} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 0', borderTop: i===0 ? 0 : `1px solid ${cColors.bg.tertiary}` }}>
              <div style={{ padding:'4px 8px', borderRadius:8, background:cColors.bg.secondary, font:'800 11px var(--font-sans)', color:cColors.fg.secondary }}>{it.soc}</div>
              <div style={{ flex:1 }}>
                <div style={{ font:'700 14px var(--font-sans)', color:cColors.fg.primary }}>{it.name}</div>
                <div style={{ font:'500 11px var(--font-sans)', color:cColors.fg.tertiary, marginTop:2 }}>{it.date}</div>
              </div>
              <CIcon name="chevron-right" size={16} color={cColors.fg.tertiary}/>
            </div>
          ))}
        </CCard>
      </div>
    </div>
  );
}

/* =================== Diagnostic criteria (진단 기준) =================== */
function CriteriaScreen({ onBack }) {
  const sets = [
    { id:'sepsis', name:'Sepsis-3', soc:'SCCM 2021', desc:'qSOFA + SOFA' },
    { id:'aki',    name:'AKI · KDIGO', soc:'KDIGO 2012', desc:'Cr · UO 기반' },
    { id:'stemi',  name:'STEMI', soc:'KSC 2024', desc:'ECG · 증상 · 효소' },
    { id:'asthma', name:'Asthma 악화', soc:'GINA 2024', desc:'PEF · SpO2 · 증상' },
  ];
  const [pick, setPick] = React.useState('sepsis');

  const checks = pick==='sepsis' ? [
    { k:'rr',   l:'호흡수 ≥ 22/min', state:true },
    { k:'sbp',  l:'수축기 혈압 ≤ 100 mmHg', state:true },
    { k:'mental', l:'의식 변화 (GCS < 15)', state:false },
  ] : pick==='aki' ? [
    { k:'cr1',  l:'Cr 0.3 mg/dL 이상 상승 (48h)', state:true },
    { k:'cr2',  l:'Cr 1.5배 상승 (7일 내)', state:false },
    { k:'uo',   l:'소변량 < 0.5 mL/kg/h × 6h', state:false },
  ] : pick==='stemi' ? [
    { k:'st',   l:'2개 이상 인접 lead ST 상승', state:true },
    { k:'sym',  l:'전형적 흉통 30분 이상', state:true },
    { k:'lbb',  l:'새로운 LBBB', state:false },
  ] : [
    { k:'pef',  l:'PEF < 50% 예측치', state:false },
    { k:'spo2', l:'SpO₂ < 90%', state:true },
    { k:'rr',   l:'호흡수 ≥ 30/min', state:false },
  ];
  const [states, setStates] = React.useState({});
  const items = checks.map(c => ({ ...c, state: states[c.k] ?? c.state }));
  const matched = items.filter(i=>i.state).length;

  return (
    <div style={{ background:cColors.bg.primary, minHeight:'100%', paddingBottom:140 }}>
      <div style={{ background:'#fff', padding:'12px', display:'flex', alignItems:'center', borderBottom:`1px solid ${cColors.bg.tertiary}` }}>
        <button onClick={onBack} style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:cColors.fg.primary }}>
          <CIcon name="chevron-left" size={22}/>
        </button>
        <div style={{ font:'800 17px var(--font-sans)', color:cColors.fg.primary }}>진단 기준</div>
      </div>

      <div style={{ padding:'14px 16px 0', display:'flex', gap:6, overflowX:'auto' }}>
        {sets.map(s=>(
          <button key={s.id} onClick={()=>{ setPick(s.id); setStates({}); }} style={{
            padding:'7px 12px', borderRadius:9999, border:0, cursor:'pointer', whiteSpace:'nowrap',
            background: pick===s.id ? cColors.fg.primary : '#fff',
            color:      pick===s.id ? '#fff' : cColors.fg.secondary,
            border: pick===s.id ? 0 : `1px solid ${cColors.bg.tertiary}`,
            font:'700 12px var(--font-sans)',
          }}>{s.name}</button>
        ))}
      </div>

      <div style={{ padding:'14px 16px 0' }}>
        <div style={{ background:cColors.brand[700], color:'#fff', borderRadius:18, padding:'18px 20px' }}>
          <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.12em', opacity:.7 }}>{sets.find(s=>s.id===pick).soc}</div>
          <div style={{ marginTop:6, font:'800 22px var(--font-sans)', letterSpacing:'-0.025em' }}>{sets.find(s=>s.id===pick).name}</div>
          <div style={{ marginTop:8, font:'500 12px var(--font-sans)', opacity:.85 }}>{sets.find(s=>s.id===pick).desc}</div>
          <div style={{ marginTop:14, display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ flex:1, height:6, borderRadius:9999, background:'rgba(255,255,255,.18)', overflow:'hidden' }}>
              <div style={{ width:`${matched/items.length*100}%`, height:'100%', background:'#fff' }}/>
            </div>
            <div style={{ font:'800 13px var(--font-sans)', fontVariantNumeric:'tabular-nums' }}>{matched}/{items.length} 충족</div>
          </div>
        </div>
      </div>

      <div style={{ padding:'14px 16px 0' }}>
        <CEyebrow>체크리스트</CEyebrow>
        <CCard>
          {items.map((c,i)=>(
            <div key={c.k} onClick={()=>setStates(s=>({...s, [c.k]:!c.state}))} style={{
              display:'flex', alignItems:'center', gap:12, padding:'14px 0', cursor:'pointer',
              borderTop: i===0 ? 0 : `1px solid ${cColors.bg.tertiary}`,
            }}>
              <div style={{
                width:22, height:22, borderRadius:6, flexShrink:0,
                background: c.state ? cColors.brand[700] : '#fff',
                border: c.state ? 0 : `2px solid ${cColors.bg.tertiary}`,
                display:'flex', alignItems:'center', justifyContent:'center',
                color:'#fff',
              }}>{c.state && <CIcon name="check" size={14} stroke={3}/>}</div>
              <div style={{ flex:1, font:'600 14px var(--font-sans)', color:cColors.fg.primary }}>{c.l}</div>
            </div>
          ))}
        </CCard>
      </div>

      <div style={{ padding:'14px 16px 0' }}>
        <div style={{ padding:14, borderRadius:12, background:'#FEF3C7', border:'1px solid #FDE68A', font:'600 12px/1.5 var(--font-sans)', color:'#92400E' }}>
          체크리스트는 가이드라인 기준을 표시할 뿐입니다. 진단은 의료진의 판단입니다.
        </div>
      </div>
    </div>
  );
}

/* =================== Insurance / HIRA (보험·약가) =================== */
function InsuranceScreen({ onBack }) {
  const tiers = [
    { id:'급여', label:'급여',     color:cColors.ins?.covered    || '#0F7575' },
    { id:'선별', label:'선별급여', color:cColors.ins?.optional   || '#B45309' },
    { id:'비급여', label:'비급여', color:cColors.ins?.uncovered  || '#9333EA' },
    { id:'전액', label:'전액본인', color:cColors.ins?.full       || '#E11D48' },
    { id:'폐기', label:'폐기',     color:cColors.fg.tertiary },
  ];
  const drugs = [
    { name:'Apixaban 5mg', tier:'급여', co:'30%', price:'1,180원/T', code:'A07480031', note:'NVAF · DVT/PE' },
    { name:'Ticagrelor 90mg', tier:'급여', co:'30%', price:'2,640원/T', code:'A07820011', note:'ACS 12개월' },
    { name:'Rosuvastatin 10mg', tier:'급여', co:'30%', price:'420원/T', code:'A06430011', note:'고지혈증' },
    { name:'Tirzepatide 5mg', tier:'비급여', co:'-', price:'~80,000원/주', code:'-', note:'당뇨/비만' },
    { name:'Sacubitril/Valsartan', tier:'선별', co:'50%', price:'2,140원/T', code:'A06840011', note:'HFrEF, NYHA II–IV' },
  ];
  const [tier, setTier] = React.useState('전체');
  const filtered = tier==='전체' ? drugs : drugs.filter(d=>d.tier===tier);

  return (
    <div style={{ background:cColors.bg.primary, minHeight:'100%', paddingBottom:140 }}>
      <div style={{ background:'#fff', padding:'12px', display:'flex', alignItems:'center', borderBottom:`1px solid ${cColors.bg.tertiary}` }}>
        <button onClick={onBack} style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:cColors.fg.primary }}>
          <CIcon name="chevron-left" size={22}/>
        </button>
        <div style={{ font:'800 17px var(--font-sans)', color:cColors.fg.primary }}>보험·약가</div>
        <span style={{ flex:1 }}/>
        <span style={{ padding:'2px 8px', borderRadius:6, background:cColors.bg.secondary, font:'800 10px var(--font-sans)', color:cColors.fg.secondary, letterSpacing:'0.06em' }}>HIRA · 2026.04</span>
      </div>

      {/* search */}
      <div style={{ padding:'14px 16px 0' }}>
        <div style={{ background:'#fff', borderRadius:14, padding:'12px 14px', display:'flex', alignItems:'center', gap:10, border:`1px solid ${cColors.bg.tertiary}` }}>
          <CIcon name="search" size={18} color={cColors.fg.tertiary}/>
          <input placeholder="약품명·성분명·코드 검색" style={{ flex:1, border:0, outline:0, background:'transparent', font:'500 14px var(--font-sans)', color:cColors.fg.primary }}/>
        </div>
      </div>

      {/* tier filter */}
      <div style={{ padding:'14px 16px 0', display:'flex', gap:6, overflowX:'auto' }}>
        {['전체', ...tiers.map(t=>t.id)].map(t=>(
          <button key={t} onClick={()=>setTier(t)} style={{
            padding:'7px 12px', borderRadius:9999, border:0, cursor:'pointer', whiteSpace:'nowrap',
            background: tier===t ? cColors.fg.primary : '#fff',
            color:      tier===t ? '#fff' : cColors.fg.secondary,
            border: tier===t ? 0 : `1px solid ${cColors.bg.tertiary}`,
            font:'700 12px var(--font-sans)',
          }}>{t}</button>
        ))}
      </div>

      {/* legend */}
      <div style={{ padding:'12px 16px 0', display:'flex', flexWrap:'wrap', gap:8 }}>
        {tiers.map(t=>(
          <span key={t.id} style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 8px', borderRadius:6, background:`${t.color}14`, color:t.color, font:'700 11px var(--font-sans)' }}>
            <span style={{ width:6, height:6, borderRadius:'50%', background:t.color }}/>
            {t.label}
          </span>
        ))}
      </div>

      <div style={{ padding:'14px 16px 0', display:'flex', flexDirection:'column', gap:10 }}>
        {filtered.map(d=>{
          const t = tiers.find(t=>t.id===d.tier) || tiers[0];
          return (
            <div key={d.name} style={{ background:'#fff', borderRadius:14, padding:14, boxShadow:'0 1px 3px rgba(15,25,40,.04)' }}>
              <div style={{ display:'flex', alignItems:'flex-start', gap:10, marginBottom:6 }}>
                <div style={{ flex:1 }}>
                  <div style={{ font:'800 15px var(--font-sans)', color:cColors.fg.primary, letterSpacing:'-0.01em' }}>{d.name}</div>
                  <div style={{ font:'500 12px var(--font-sans)', color:cColors.fg.tertiary, marginTop:2 }}>{d.note}</div>
                </div>
                <span style={{ padding:'3px 8px', borderRadius:6, background:`${t.color}14`, color:t.color, font:'800 11px var(--font-sans)' }}>{t.label}</span>
              </div>
              <div style={{ display:'flex', gap:14, paddingTop:10, marginTop:6, borderTop:`1px solid ${cColors.bg.tertiary}` }}>
                <div style={{ flex:1 }}>
                  <div style={{ font:'700 10px var(--font-sans)', color:cColors.fg.tertiary, letterSpacing:'0.04em' }}>본인부담</div>
                  <div style={{ font:'800 14px var(--font-mono, var(--font-sans))', color:cColors.fg.primary, marginTop:2, fontVariantNumeric:'tabular-nums' }}>{d.co}</div>
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ font:'700 10px var(--font-sans)', color:cColors.fg.tertiary, letterSpacing:'0.04em' }}>약가</div>
                  <div style={{ font:'800 14px var(--font-mono, var(--font-sans))', color:cColors.fg.primary, marginTop:2, fontVariantNumeric:'tabular-nums' }}>{d.price}</div>
                </div>
                <div style={{ flex:1.4 }}>
                  <div style={{ font:'700 10px var(--font-sans)', color:cColors.fg.tertiary, letterSpacing:'0.04em' }}>HIRA 코드</div>
                  <div style={{ font:'800 14px var(--font-mono, var(--font-sans))', color:cColors.fg.primary, marginTop:2, fontVariantNumeric:'tabular-nums' }}>{d.code}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* =================== AI Assist Search =================== */
function AISearchScreen({ onBack, onOpenGuideline }) {
  const [q, setQ] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const examples = [
    '심부전 환자 NSAID 써도 되나요',
    '임산부 발열 1차 약',
    '소아 폐렴 항생제 첫 선택',
  ];
  const results = [
    { soc:'KSC 2024', name:'심부전 환자 약물 회피 목록', match:0.94, why:'NSAID + HF 키워드 일치' },
    { soc:'KSN 2023', name:'CKD에서 NSAID 사용 주의', match:0.81, why:'관련 약물군 매칭' },
    { soc:'KAID 2022', name:'고령 환자 진통제 가이드', match:0.72, why:'유사 임상 시나리오' },
  ];

  return (
    <div style={{ background:cColors.bg.primary, minHeight:'100%', paddingBottom:140 }}>
      <div style={{ background:'#fff', padding:'12px', display:'flex', alignItems:'center', borderBottom:`1px solid ${cColors.bg.tertiary}` }}>
        <button onClick={onBack} style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:cColors.fg.primary }}>
          <CIcon name="chevron-left" size={22}/>
        </button>
        <div style={{ font:'800 17px var(--font-sans)', color:cColors.fg.primary }}>AI 어시스트 검색</div>
        <span style={{ flex:1 }}/>
        <span style={{ padding:'2px 8px', borderRadius:6, background:'#FEF3C7', color:'#92400E', font:'800 10px var(--font-sans)', letterSpacing:'0.06em', border:'1px solid #FDE68A' }}>BETA</span>
      </div>

      <div style={{ padding:'14px 16px 0' }}>
        <div style={{ background:'#fff', borderRadius:14, border:`1px solid ${cColors.bg.tertiary}`, padding:'12px 14px', display:'flex', alignItems:'center', gap:10 }}>
          <CIcon name="sparkles" size={18} color={cColors.brand[700]} stroke={2.2}/>
          <input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter' && q.trim()) setSubmitted(true); }} placeholder="자연어로 임상 질문을 입력하세요" style={{ flex:1, border:0, outline:0, background:'transparent', font:'500 14px var(--font-sans)', color:cColors.fg.primary }}/>
          <button onClick={()=>q.trim() && setSubmitted(true)} style={{ width:30, height:30, borderRadius:'50%', border:0, background:cColors.brand[700], color:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <CIcon name="arrow-right" size={14} stroke={2.4}/>
          </button>
        </div>
        <div style={{ marginTop:8, padding:10, borderRadius:10, background:'#FEF3C7', border:'1px solid #FDE68A', font:'600 11px/1.5 var(--font-sans)', color:'#92400E', display:'flex', gap:8 }}>
          <CIcon name="shield-check" size={14} stroke={2.2}/>
          <div>환자 식별정보 입력 금지 · 본 기능은 가이드라인 매칭용이며 진단·처방을 산출하지 않습니다</div>
        </div>
      </div>

      {!submitted && (
        <div style={{ padding:'18px 16px 0' }}>
          <CEyebrow>예시 질문</CEyebrow>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {examples.map(e=>(
              <button key={e} onClick={()=>{ setQ(e); setSubmitted(true); }} style={{
                background:'#fff', border:`1px solid ${cColors.bg.tertiary}`, borderRadius:12, padding:'12px 14px',
                textAlign:'left', cursor:'pointer', font:'600 13px var(--font-sans)', color:cColors.fg.primary,
                display:'flex', alignItems:'center', gap:10,
              }}>
                <CIcon name="sparkles" size={14} color={cColors.brand[600]} stroke={2.2}/>
                {e}
              </button>
            ))}
          </div>
        </div>
      )}

      {submitted && (
        <>
          <div style={{ padding:'18px 16px 0' }}>
            <CEyebrow>해석된 질의</CEyebrow>
            <CCard>
              <div style={{ font:'500 13px/1.6 var(--font-sans)', color:cColors.fg.secondary }}>"{q}"</div>
              <div style={{ marginTop:10, display:'flex', flexWrap:'wrap', gap:6 }}>
                {['심부전','NSAID','약물 상호작용','회피 권고'].map(t=>(
                  <span key={t} style={{ padding:'3px 8px', borderRadius:9999, background:cColors.brand[50], color:cColors.brand[700], font:'700 11px var(--font-sans)' }}>{t}</span>
                ))}
              </div>
            </CCard>
          </div>

          <div style={{ padding:'18px 16px 0' }}>
            <CEyebrow>매칭된 가이드라인</CEyebrow>
            <CCard>
              {results.map((r,i)=>(
                <button key={r.name} onClick={()=>onOpenGuideline?.(r)} style={{
                  display:'flex', alignItems:'flex-start', gap:12, padding:'12px 0', width:'100%',
                  background:'transparent', border:0, cursor:'pointer', textAlign:'left',
                  borderTop: i===0 ? 0 : `1px solid ${cColors.bg.tertiary}`,
                }}>
                  <div style={{ padding:'4px 8px', borderRadius:8, background:cColors.bg.secondary, font:'800 11px var(--font-sans)', color:cColors.fg.secondary, letterSpacing:'0.04em' }}>{r.soc}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ font:'700 14px var(--font-sans)', color:cColors.fg.primary }}>{r.name}</div>
                    <div style={{ font:'500 11px var(--font-sans)', color:cColors.fg.tertiary, marginTop:2 }}>{r.why}</div>
                  </div>
                  <div style={{ padding:'2px 8px', borderRadius:6, background:`${cColors.brand[700]}14`, color:cColors.brand[700], font:'800 11px var(--font-mono, var(--font-sans))', fontVariantNumeric:'tabular-nums' }}>
                    {Math.round(r.match*100)}%
                  </div>
                </button>
              ))}
            </CCard>
          </div>
        </>
      )}
    </div>
  );
}

window.DrugCalcScreen = DrugCalcScreen;
window.CriteriaScreen = CriteriaScreen;
window.InsuranceScreen = InsuranceScreen;
window.AISearchScreen = AISearchScreen;
