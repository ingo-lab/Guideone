/* GuideOne mobile — 회진 모드 dashboard + Patient detail */

const { colors: rColors, Icon: RIcon, Eyebrow: REyebrow } = window.GO;

const ROUNDS_PATIENTS = [
  { room:'601', name:'환자 A', sex:'M/68', dx:'STEMI s/p PCI', status:'중환자', tone:'#E11D48', tasks:['Aspirin 100mg','Ticagrelor 90mg bid','Echo F/U'], vitals:{ bp:'128/76', hr:72, rr:16, t:36.7, spo2:97 }, plan:'POD#2 · 흉통 호소 시 EKG' },
  { room:'602', name:'환자 B', sex:'F/74', dx:'AKI · Vanco TDM', status:'TODO',   tone:'#0F7575', tasks:['Trough 22 → skip','750mg q24 조정'], vitals:{ bp:'118/68', hr:88, rr:18, t:37.2, spo2:96 }, plan:'I/O 체크 · 약사 협진' },
  { room:'603', name:'환자 C', sex:'M/55', dx:'Pneumonia', status:'신환',         tone:'#7C3AED', tasks:['Sputum c/s','CXR F/U','Cef 2g q12'], vitals:{ bp:'132/82', hr:96, rr:22, t:38.4, spo2:93 }, plan:'산소 2L 유지 · 가래 컬쳐 결과 대기' },
  { room:'604', name:'환자 D', sex:'F/82', dx:'AF · CHADS₂ 4', status:'전체',     tone:'#0369A1', tasks:['Apixaban 5mg bid','TTE'], vitals:{ bp:'124/70', hr:104, rr:18, t:36.5, spo2:97 }, plan:'심박조절 · 항응고 유지' },
  { room:'605', name:'환자 E', sex:'M/61', dx:'CHF exacerbation', status:'TODO', tone:'#0F7575', tasks:['Furosemide 40mg IV','BNP F/U'], vitals:{ bp:'108/62', hr:96, rr:20, t:36.6, spo2:94 }, plan:'I/O -1500 · 체중 감소 확인' },
];

function RoundsScreen({ onBack, onOpenPatient, onEndRounds }) {
  const [filter, setFilter] = React.useState('전체');
  const filters = ['전체','신환','TODO','중환자','퇴원'];
  const filtered = filter==='전체' ? ROUNDS_PATIENTS : ROUNDS_PATIENTS.filter(p => p.status === filter);
  const done = 5, total = 7;

  return (
    <div style={{ background:rColors.bg.primary, minHeight:'100%', paddingBottom:140 }}>
      {/* Header — brand-700 */}
      <div style={{ background:rColors.brand[700], color:'#fff', padding:'14px 16px 18px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <button onClick={onBack} style={{ width:36, height:36, border:0, background:'rgba(255,255,255,.15)', borderRadius:10, color:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <RIcon name="chevron-left" size={22} stroke={2.2}/>
          </button>
          <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.16em', textTransform:'uppercase', opacity:.7 }}>회진 모드</div>
          <span style={{ flex:1 }}/>
          <button onClick={onEndRounds} style={{ padding:'0 12px', height:36, border:0, background:'rgba(255,255,255,.15)', borderRadius:10, color:'#fff', cursor:'pointer', font:'700 12px var(--font-sans)' }}>
            종료
          </button>
        </div>
        <div style={{ marginTop:14, font:'800 22px var(--font-sans)', letterSpacing:'-0.025em' }}>오전 회진 · 6F 병동</div>
        <div style={{ marginTop:4, font:'500 12px var(--font-sans)', opacity:.8 }}>식별정보 비공개 · 호실·임상 정보만 표시</div>
        {/* progress */}
        <div style={{ marginTop:14, display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ flex:1, height:6, borderRadius:9999, background:'rgba(255,255,255,.18)', overflow:'hidden' }}>
            <div style={{ width:`${done/total*100}%`, height:'100%', background:'#fff' }}/>
          </div>
          <div style={{ font:'800 13px var(--font-sans)', fontVariantNumeric:'tabular-nums' }}>{done}/{total} · {Math.round(done/total*100)}%</div>
        </div>
      </div>

      {/* Filter chips */}
      <div style={{ padding:'14px 16px 0', display:'flex', gap:6, overflowX:'auto' }}>
        {filters.map(f => (
          <button key={f} onClick={()=>setFilter(f)} style={{
            padding:'7px 12px', borderRadius:9999, border:0, cursor:'pointer',
            font:'700 12px var(--font-sans)',
            background: filter===f ? rColors.brand[700] : '#fff',
            color: filter===f ? '#fff' : rColors.fg.secondary,
            border: filter===f ? 0 : `1px solid ${rColors.bg.tertiary}`,
            whiteSpace:'nowrap',
          }}>{f}</button>
        ))}
      </div>

      {/* Patient cards */}
      <div style={{ padding:'12px 16px 0', display:'flex', flexDirection:'column', gap:10 }}>
        {filtered.map(p => (
          <button key={p.room} onClick={()=>onOpenPatient?.(p)} style={{
            background:'#fff', border:0, borderRadius:14, padding:14, textAlign:'left', cursor:'pointer',
            display:'flex', alignItems:'flex-start', gap:12,
            boxShadow:'0 1px 3px rgba(15,25,40,.05)',
          }}>
            <div style={{
              width:60, height:60, borderRadius:12, background:`${p.tone}15`,
              display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
              color:p.tone, flexShrink:0,
            }}>
              <div style={{ font:'800 18px var(--font-sans)', letterSpacing:'-0.02em' }}>{p.room}</div>
              <div style={{ font:'600 9px var(--font-sans)', letterSpacing:'0.06em', opacity:.85 }}>호</div>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                <span style={{ font:'800 15px var(--font-sans)', color:rColors.fg.primary }}>{p.name}</span>
                <span style={{ font:'500 12px var(--font-sans)', color:rColors.fg.tertiary }}>{p.sex}</span>
                <span style={{ marginLeft:'auto', padding:'2px 7px', borderRadius:9999, background:`${p.tone}15`, color:p.tone, font:'800 10px var(--font-sans)' }}>{p.status}</span>
              </div>
              <div style={{ font:'600 13px var(--font-sans)', color:rColors.fg.secondary, marginBottom:6 }}>{p.dx}</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                {p.tasks.slice(0,3).map((t,i)=>(
                  <span key={i} style={{ padding:'2px 8px', borderRadius:6, background:rColors.bg.secondary, color:rColors.fg.secondary, font:'500 11px var(--font-sans)' }}>{t}</span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Bottom CTA */}
      <div style={{ position:'absolute', left:0, right:0, bottom:140, padding:'10px 16px' }}>
        <button style={{
          width:'100%', height:48, borderRadius:12, border:0, cursor:'pointer',
          background:rColors.brand[700], color:'#fff', font:'800 15px var(--font-sans)',
          boxShadow:'0 8px 20px rgba(15,117,117,.25)',
        }}>다음 환자 605호로</button>
      </div>
    </div>
  );
}

function PatientDetailScreen({ patient, onBack }) {
  const p = patient || ROUNDS_PATIENTS[0];
  const [tab, setTab] = React.useState('plan');
  return (
    <div style={{ background:rColors.bg.primary, minHeight:'100%', paddingBottom:140 }}>
      <div style={{ background:rColors.brand[700], color:'#fff', padding:'12px 16px 16px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <button onClick={onBack} style={{ width:36, height:36, border:0, background:'rgba(255,255,255,.15)', borderRadius:10, color:'#fff', cursor:'pointer' }}>
            <RIcon name="chevron-left" size={22}/>
          </button>
          <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.16em', textTransform:'uppercase', opacity:.7 }}>{p.room}호 · {p.sex}</div>
        </div>
        <div style={{ marginTop:10, font:'800 22px var(--font-sans)', letterSpacing:'-0.025em' }}>{p.name}</div>
        <div style={{ marginTop:4, font:'600 13px var(--font-sans)', opacity:.85 }}>{p.dx}</div>
      </div>

      {/* Vitals strip */}
      <div style={{ margin:'12px 16px 0', background:'#fff', borderRadius:14, padding:'12px 14px', display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:8, boxShadow:'0 1px 3px rgba(15,25,40,.04)' }}>
        {[
          { l:'BP',   v:p.vitals.bp },
          { l:'HR',   v:p.vitals.hr },
          { l:'RR',   v:p.vitals.rr },
          { l:'T',    v:`${p.vitals.t}°` },
          { l:'SpO₂', v:`${p.vitals.spo2}%` },
        ].map(x=>(
          <div key={x.l} style={{ textAlign:'center' }}>
            <div style={{ font:'800 11px var(--font-sans)', color:rColors.fg.tertiary, letterSpacing:'0.04em' }}>{x.l}</div>
            <div style={{ font:'800 15px var(--font-mono, var(--font-sans))', color:rColors.fg.primary, fontVariantNumeric:'tabular-nums', marginTop:2 }}>{x.v}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ padding:'14px 16px 0', display:'flex', gap:6 }}>
        {[['plan','오늘의 플랜'],['tasks','TODO'],['notes','메모']].map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} style={{
            padding:'7px 12px', borderRadius:9999, border:0, cursor:'pointer',
            font:'700 12px var(--font-sans)',
            background: tab===k ? rColors.fg.primary : '#fff',
            color: tab===k ? '#fff' : rColors.fg.secondary,
            border: tab===k ? 0 : `1px solid ${rColors.bg.tertiary}`,
          }}>{l}</button>
        ))}
      </div>

      {tab==='plan' && (
        <div style={{ padding:'12px 16px 0' }}>
          <div style={{ background:'#fff', borderRadius:14, padding:14, boxShadow:'0 1px 3px rgba(15,25,40,.04)' }}>
            <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.08em', color:rColors.fg.tertiary, textTransform:'uppercase', marginBottom:6 }}>플랜</div>
            <div style={{ font:'500 14px/1.6 var(--font-sans)', color:rColors.fg.primary }}>{p.plan}</div>
          </div>
        </div>
      )}
      {tab==='tasks' && (
        <div style={{ padding:'12px 16px 0', display:'flex', flexDirection:'column', gap:8 }}>
          {p.tasks.map((t,i)=>(
            <div key={i} style={{ display:'flex', alignItems:'center', gap:10, background:'#fff', borderRadius:12, padding:'12px 14px', boxShadow:'0 1px 3px rgba(15,25,40,.04)' }}>
              <span style={{ width:18, height:18, borderRadius:5, border:`2px solid ${rColors.bg.tertiary}` }}/>
              <span style={{ font:'600 14px var(--font-sans)', color:rColors.fg.primary }}>{t}</span>
            </div>
          ))}
        </div>
      )}
      {tab==='notes' && (
        <div style={{ padding:'12px 16px 0' }}>
          <div style={{ background:'#fff', borderRadius:14, padding:'14px', font:'500 13px/1.6 var(--font-sans)', color:rColors.fg.secondary, boxShadow:'0 1px 3px rgba(15,25,40,.04)' }}>
            아직 메모가 없습니다. 환자별 메모는 디바이스에만 저장되고 PHI는 자동 익명화됩니다.
          </div>
        </div>
      )}
    </div>
  );
}

window.RoundsScreen = RoundsScreen;
window.PatientDetailScreen = PatientDetailScreen;
