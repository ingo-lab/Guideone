/* GuideOne mobile — Onboarding · Rounds Summary · Saved guidelines */

const { colors: oColors, Icon: OIcon, Card: OCard, Eyebrow: OEyebrow } = window.GO;

/* =================== Onboarding (분과·연차 설정) =================== */
function OnboardingScreen({ onDone }) {
  const [step, setStep] = React.useState(0);
  const [dept, setDept] = React.useState(null);
  const [year, setYear] = React.useState(null);
  const [hospital, setHospital] = React.useState('');

  const depts = ['내과','외과','응급의학','소아과','마취과','신경과','정신과','영상의학','진단검사','가정의학','재활의학','예방의학','산부인과'];
  const years = ['Intern','R1','R2','R3','R4','Fellow','Staff'];

  return (
    <div style={{ background:oColors.bg.primary, minHeight:'100%', paddingBottom:120, position:'relative' }}>
      <div style={{ height:6, background:oColors.bg.tertiary, position:'relative' }}>
        <div style={{ height:'100%', width:`${(step+1)/3*100}%`, background:oColors.brand[700], transition:'width .3s' }}/>
      </div>

      <div style={{ padding:'24px 20px 0' }}>
        <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.16em', textTransform:'uppercase', color:oColors.brand[700] }}>
          시작하기 · {step+1}/3
        </div>
        <h1 style={{ margin:'8px 0 0', font:'800 26px var(--font-sans)', letterSpacing:'-0.025em', color:oColors.fg.primary }}>
          {step===0 && <>어느 분과의<br/>가이드를 보시나요?</>}
          {step===1 && <>연차를 알려주세요</>}
          {step===2 && <>소속 병원<br/>(선택)</>}
        </h1>
        <p style={{ margin:'8px 0 0', font:'500 13px var(--font-sans)', color:oColors.fg.secondary }}>
          {step===0 && '홈과 발견 탭의 추천이 분과 기준으로 정렬됩니다.'}
          {step===1 && 'R1~R3는 상세 설명을, Fellow 이상은 요약 모드를 기본으로 보여드려요.'}
          {step===2 && '병원 가이드(원내 처방 매뉴얼 등)와 연결될 수 있어요. 나중에 설정에서 변경 가능합니다.'}
        </p>
      </div>

      <div style={{ padding:'20px 16px 0' }}>
        {step===0 && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
            {depts.map(d=>(
              <button key={d} onClick={()=>setDept(d)} style={{
                padding:'14px 12px', borderRadius:12, cursor:'pointer', textAlign:'left',
                background: dept===d ? oColors.brand[700] : '#fff',
                color:      dept===d ? '#fff' : oColors.fg.primary,
                border: dept===d ? 0 : `1px solid ${oColors.bg.tertiary}`,
                font:'700 13px var(--font-sans)',
              }}>{d}</button>
            ))}
          </div>
        )}
        {step===1 && (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {years.map(y=>(
              <button key={y} onClick={()=>setYear(y)} style={{
                padding:'14px 16px', borderRadius:12, cursor:'pointer', textAlign:'left',
                background: year===y ? oColors.brand[700] : '#fff',
                color:      year===y ? '#fff' : oColors.fg.primary,
                border: year===y ? 0 : `1px solid ${oColors.bg.tertiary}`,
                font:'700 14px var(--font-sans)',
                display:'flex', alignItems:'center', gap:10,
              }}>
                <span style={{ width:22, height:22, borderRadius:'50%', border:`2px solid ${year===y ? '#fff' : oColors.bg.tertiary}`, display:'inline-flex', alignItems:'center', justifyContent:'center' }}>
                  {year===y && <span style={{ width:10, height:10, borderRadius:'50%', background:'#fff' }}/>}
                </span>
                {y}
              </button>
            ))}
          </div>
        )}
        {step===2 && (
          <div>
            <input value={hospital} onChange={e=>setHospital(e.target.value)} placeholder="예) 서울대병원, 삼성서울, 세브란스…" style={{
              width:'100%', padding:'14px 16px', borderRadius:12, border:`1px solid ${oColors.bg.tertiary}`,
              font:'500 14px var(--font-sans)', color:oColors.fg.primary, outline:0, background:'#fff', boxSizing:'border-box'
            }}/>
            <div style={{ marginTop:14, display:'flex', flexDirection:'column', gap:6 }}>
              {['서울대병원','삼성서울병원','세브란스병원','서울아산병원','분당서울대'].map(h=>(
                <button key={h} onClick={()=>setHospital(h)} style={{
                  padding:'10px 12px', borderRadius:8, cursor:'pointer', textAlign:'left',
                  background:'transparent', border:0, font:'500 13px var(--font-sans)', color:oColors.fg.secondary,
                }}>{h}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={{ position:'absolute', left:0, right:0, bottom:140, padding:'10px 16px', display:'flex', gap:8 }}>
        {step>0 && (
          <button onClick={()=>setStep(s=>s-1)} style={{ flex:'0 0 auto', padding:'0 18px', height:48, borderRadius:12, border:`1px solid ${oColors.bg.tertiary}`, background:'#fff', font:'700 14px var(--font-sans)', color:oColors.fg.secondary, cursor:'pointer' }}>이전</button>
        )}
        <button
          disabled={(step===0 && !dept) || (step===1 && !year)}
          onClick={()=> step<2 ? setStep(s=>s+1) : onDone?.({ dept, year, hospital })}
          style={{
            flex:1, height:48, borderRadius:12, border:0, cursor:'pointer',
            background: ((step===0 && !dept) || (step===1 && !year)) ? oColors.bg.tertiary : oColors.brand[700],
            color:'#fff', font:'800 15px var(--font-sans)',
          }}>
          {step<2 ? '다음' : '완료 · 시작하기'}
        </button>
      </div>
    </div>
  );
}

/* =================== Rounds Summary (회진 종료 후 요약) =================== */
function RoundsSummaryScreen({ onClose, onShare }) {
  const stats = [
    { lbl:'환자', num:'7' },
    { lbl:'시간', num:'42m' },
    { lbl:'TODO', num:'12' },
    { lbl:'점수', num:'4' },
  ];
  const items = [
    { tone:'#E11D48', room:'601', name:'환자 A · STEMI', sum:'POD#2 안정 · Echo 결과 정상' },
    { tone:'#0F7575', room:'602', name:'환자 B · AKI',   sum:'Vanco 750mg q24로 조정 · 약사 협진' },
    { tone:'#7C3AED', room:'603', name:'환자 C · Pneumonia', sum:'산소 2L 유지 · Sputum c/s 결과 대기' },
    { tone:'#0369A1', room:'604', name:'환자 D · AF',     sum:'심박 104 → 90 감소 · Apixaban 유지' },
    { tone:'#0F7575', room:'605', name:'환자 E · CHF',     sum:'I/O -1500 · 체중 1.2kg 감소' },
  ];
  return (
    <div style={{ background:oColors.bg.primary, minHeight:'100%', paddingBottom:140 }}>
      {/* Header */}
      <div style={{ background:oColors.brand[700], color:'#fff', padding:'18px 16px 22px' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <button onClick={onClose} style={{ width:36, height:36, border:0, background:'rgba(255,255,255,.15)', borderRadius:10, color:'#fff', cursor:'pointer' }}>
            <OIcon name="x" size={20}/>
          </button>
          <span style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.16em', textTransform:'uppercase', opacity:.7 }}>회진 종료 · 요약</span>
          <span style={{ width:36 }}/>
        </div>
        <div style={{ marginTop:14, font:'800 24px var(--font-sans)', letterSpacing:'-0.025em' }}>오전 회진 완료</div>
        <div style={{ marginTop:4, font:'500 12px var(--font-sans)', opacity:.85 }}>2026.05.10 · 6F 병동 · 08:12 ~ 08:54</div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:8, marginTop:16 }}>
          {stats.map(s=>(
            <div key={s.lbl} style={{ background:'rgba(255,255,255,.10)', borderRadius:12, padding:'10px 8px', textAlign:'center' }}>
              <div style={{ font:'800 18px var(--font-sans)', fontVariantNumeric:'tabular-nums' }}>{s.num}</div>
              <div style={{ font:'700 10px var(--font-sans)', opacity:.75, marginTop:2, letterSpacing:'0.04em' }}>{s.lbl}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Patient summaries */}
      <div style={{ padding:'14px 16px 0' }}>
        <OEyebrow>환자별 요약</OEyebrow>
        <OCard>
          {items.map((it,i)=>(
            <div key={it.room} style={{
              display:'flex', alignItems:'flex-start', gap:12, padding:'10px 0',
              borderTop: i===0 ? 0 : `1px solid ${oColors.bg.tertiary}`,
            }}>
              <div style={{
                width:38, height:38, borderRadius:10, background:`${it.tone}15`, color:it.tone,
                display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                font:'800 13px var(--font-sans)',
              }}>{it.room}</div>
              <div style={{ flex:1 }}>
                <div style={{ font:'800 14px var(--font-sans)', color:oColors.fg.primary }}>{it.name}</div>
                <div style={{ font:'500 12px/1.5 var(--font-sans)', color:oColors.fg.secondary, marginTop:2 }}>{it.sum}</div>
              </div>
            </div>
          ))}
        </OCard>
      </div>

      {/* Followups */}
      <div style={{ padding:'18px 16px 0' }}>
        <OEyebrow>다음 단계</OEyebrow>
        <OCard>
          {[
            { ic:'flask-conical', t:'603호 Sputum c/s 결과 회신 시 알림' },
            { ic:'pill',          t:'602호 vanco TDM 24h 후 채혈' },
            { ic:'activity',      t:'605호 다음 회진 전 체중 재측정' },
          ].map((r,i)=>(
            <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 0', borderTop: i===0 ? 0 : `1px solid ${oColors.bg.tertiary}` }}>
              <div style={{ width:30, height:30, borderRadius:8, background:oColors.brand[50], color:oColors.brand[700], display:'flex', alignItems:'center', justifyContent:'center' }}>
                <OIcon name={r.ic} size={14} stroke={2.2}/>
              </div>
              <div style={{ flex:1, font:'600 13px var(--font-sans)', color:oColors.fg.primary }}>{r.t}</div>
            </div>
          ))}
        </OCard>
      </div>

      {/* CTAs */}
      <div style={{ padding:'18px 16px 0', display:'flex', gap:8 }}>
        <button onClick={onShare} style={{ flex:1, height:48, borderRadius:12, border:`1px solid ${oColors.bg.tertiary}`, background:'#fff', color:oColors.fg.primary, font:'800 14px var(--font-sans)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
          <OIcon name="share-2" size={16} stroke={2.2}/> 핸드오프 공유
        </button>
        <button style={{ flex:1, height:48, borderRadius:12, border:0, background:oColors.brand[700], color:'#fff', font:'800 14px var(--font-sans)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
          <OIcon name="file-text" size={16} stroke={2.2}/> 메모로 저장
        </button>
      </div>
    </div>
  );
}

/* =================== Saved Guidelines (저장한 가이드 list — Profile subpage) =================== */
function SavedGuidelinesScreen({ onBack, onOpenGuideline }) {
  const groups = [
    { sec:'심장내과', items:[
      { soc:'KSC', name:'STEMI 가이드라인', date:'2024.11', isNew:true },
      { soc:'ESC', name:'ACS Non-ST', date:'2023.08' },
      { soc:'KSC', name:'심방세동 NOAC', date:'2024.04' },
    ]},
    { sec:'감염내과', items:[
      { soc:'KAID', name:'성인 폐렴 항생제', date:'2024.10', isNew:true },
      { soc:'IDSA', name:'Vancomycin TDM', date:'2020.06' },
    ]},
    { sec:'신장내과', items:[
      { soc:'KSN', name:'CKD 단계별 관리', date:'2024.09' },
      { soc:'KDIGO', name:'AKI 진단·치료', date:'2023.02' },
    ]},
  ];
  return (
    <div style={{ background:oColors.bg.primary, minHeight:'100%', paddingBottom:140 }}>
      <div style={{ background:'#fff', padding:'12px 12px 12px', display:'flex', alignItems:'center', gap:6, borderBottom:`1px solid ${oColors.bg.tertiary}` }}>
        <button onClick={onBack} style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:oColors.fg.primary }}>
          <OIcon name="chevron-left" size={22}/>
        </button>
        <div style={{ font:'800 17px var(--font-sans)', letterSpacing:'-0.01em', color:oColors.fg.primary }}>저장한 가이드</div>
        <span style={{ flex:1 }}/>
        <button style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:oColors.fg.tertiary }}>
          <OIcon name="search" size={18} stroke={2.2}/>
        </button>
      </div>

      <div style={{ padding:'14px 16px 0', display:'flex', gap:6, overflowX:'auto' }}>
        {['전체','최근','자주 봄','업데이트됨'].map((c,i)=>(
          <button key={c} style={{ padding:'7px 12px', borderRadius:9999, border: i===0 ? 0 : `1px solid ${oColors.bg.tertiary}`, background: i===0 ? oColors.fg.primary : '#fff', color: i===0 ? '#fff' : oColors.fg.secondary, font:'700 12px var(--font-sans)', whiteSpace:'nowrap', cursor:'pointer' }}>{c}</button>
        ))}
      </div>

      {groups.map(g=>(
        <div key={g.sec} style={{ padding:'18px 16px 0' }}>
          <OEyebrow>{g.sec}</OEyebrow>
          <OCard>
            {g.items.map((it,i)=>(
              <button key={it.name} onClick={()=>onOpenGuideline?.(it)} style={{
                display:'flex', alignItems:'center', gap:12, padding:'12px 0', width:'100%',
                background:'transparent', border:0, cursor:'pointer', textAlign:'left',
                borderTop: i===0 ? 0 : `1px solid ${oColors.bg.tertiary}`,
              }}>
                <div style={{ padding:'4px 8px', borderRadius:8, background:oColors.bg.secondary, font:'800 11px var(--font-sans)', color:oColors.fg.secondary, letterSpacing:'0.04em' }}>{it.soc}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ font:'700 14px var(--font-sans)', color:oColors.fg.primary, display:'flex', alignItems:'center', gap:6 }}>
                    {it.name}
                    {it.isNew && <span style={{ width:6, height:6, borderRadius:'50%', background:'#F43F5E' }}/>}
                  </div>
                  <div style={{ font:'500 11px var(--font-sans)', color:oColors.fg.tertiary, marginTop:2 }}>{it.date}</div>
                </div>
                <OIcon name="chevron-right" size={16} color={oColors.fg.tertiary}/>
              </button>
            ))}
          </OCard>
        </div>
      ))}
    </div>
  );
}

window.OnboardingScreen = OnboardingScreen;
window.RoundsSummaryScreen = RoundsSummaryScreen;
window.SavedGuidelinesScreen = SavedGuidelinesScreen;
