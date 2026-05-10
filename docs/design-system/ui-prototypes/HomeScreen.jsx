/* GuideOne mobile — Home (mirrors mobile/app/(tabs)/index.tsx) */

const { colors, Icon, Card, Eyebrow, SearchBar } = window.GO;

function HomeScreen({ onOpenGuideline, onOpenScore, onSearchFocus, onStartRounds, activeRounds }) {
  const quick = [
    { id:'search',   icon:'stethoscope', label:'증상 검색',   color:'#0F7575', bg:'#E6F4F4' },
    { id:'symptom',  icon:'book-open',   label:'가이드라인', color:'#0369A1', bg:'#E0F2FE' },
    { id:'insurance',icon:'pill',        label:'보험·약가',   color:'#B45309', bg:'#FEF3C7' },
    { id:'community',icon:'users',       label:'커뮤니티',   color:'#7C3AED', bg:'#EDE9FE' },
  ];
  const peer = [
    { rank:1, ttl:'STEMI 재관류 결정',     count:142, soc:'ESC 2023',          tag:'Class I',   tagColor:colors.rec.I },
    { rank:2, ttl:'흉통 환자 초기 평가',   count:98,  soc:'대한심장학회 2024',  tag:'Class I',   tagColor:colors.rec.I },
    { rank:3, ttl:'qSOFA · 패혈증 선별',   count:76,  soc:'SCCM 2021',          tag:'Class IIa', tagColor:colors.rec.IIa },
    { rank:4, ttl:'Wells score · DVT',     count:64,  soc:'AHA 2020',           tag:'점수',      tagColor:colors.brand[600] },
  ];

  return (
    <div style={{ paddingBottom:24, background:colors.bg.primary }}>
      {/* Top row: backend health pill + bell */}
      <div style={{ padding:'12px 20px 4px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{
          display:'inline-flex', alignItems:'center', gap:6, padding:'4px 10px', borderRadius:9999,
          background:'#ECFDF5', border:'1px solid #D1FAE5', font:'700 10px var(--font-sans)',
          color:colors.accent[700], letterSpacing:'0.04em',
        }}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:colors.accent[500] }}/>
          Backend OK · v0.2.0
        </div>
        <button onClick={()=>window.__goOpenNotifs?.()} style={{ background:'transparent', border:0, padding:4, cursor:'pointer', position:'relative', color:colors.fg.secondary }}>
          <Icon name="bell" size={22} stroke={1.8}/>
          <span style={{
            position:'absolute', top:0, right:0, minWidth:16, height:16, padding:'0 4px',
            borderRadius:9999, background:'#F43F5E', color:'#fff',
            font:'800 10px/16px var(--font-sans)', fontVariantNumeric:'tabular-nums',
          }}>3</span>
        </button>
      </div>

      {/* Greeting */}
      <div style={{ padding:'18px 20px 6px' }}>
        <h1 style={{ margin:0, font:'800 30px var(--font-sans)', letterSpacing:'-0.025em', color:colors.fg.primary }}>안녕하세요, Darren님</h1>
        <p style={{ margin:'6px 0 0', font:'500 15px var(--font-sans)', color:colors.fg.secondary }}>오늘도 좋은 진료 되세요</p>
      </div>

      {/* Search trigger */}
      <div style={{ padding:'14px 20px 0' }}>
        <div onClick={onSearchFocus} style={{
          height:54, padding:'0 16px', borderRadius:16,
          background:'#fff', border:`1px solid ${colors.bg.tertiary}`,
          display:'flex', alignItems:'center', gap:12, cursor:'pointer',
          boxShadow:'0 1px 3px rgba(15,25,40,.05)',
        }}>
          <Icon name="search" size={22} color={colors.brand[700]} stroke={2.2}/>
          <span style={{ flex:1, font:'500 15px var(--font-sans)', color:colors.fg.secondary }}>어떤 환자를 보고 계세요?</span>
          <span style={{ width:1, height:18, background:colors.bg.tertiary }}/>
          <Icon name="mic" size={20} color={colors.accent[600]}/>
        </div>
      </div>

      {/* Rounds Mode entry */}
      <div style={{ padding:'18px 20px 0' }}>
        <Eyebrow>회진 모드</Eyebrow>
        <div onClick={onStartRounds} style={{
          borderRadius:18, padding:'16px 18px', display:'flex', alignItems:'center', gap:12, cursor:'pointer',
          background: activeRounds ? colors.brand[600] : '#fff',
          border: activeRounds ? 0 : `1px solid ${colors.bg.tertiary}`,
          color: activeRounds ? '#fff' : colors.fg.primary,
          boxShadow: activeRounds ? '0 8px 20px rgba(15,117,117,.25)' : '0 1px 3px rgba(15,25,40,.05)',
        }}>
          <div style={{
            width:42, height:42, borderRadius:12,
            background: activeRounds ? 'rgba(255,255,255,.2)' : colors.brand[50],
            color: activeRounds ? '#fff' : colors.brand[700],
            display:'flex', alignItems:'center', justifyContent:'center',
          }}><Icon name="clipboard-list" size={22} stroke={2.2}/></div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ font:'800 15px var(--font-sans)', letterSpacing:'-0.01em' }}>
              {activeRounds ? '회진 중 · 환자 7명' : '회진 모드 시작'}
            </div>
            <div style={{ font:'500 12px var(--font-sans)', opacity:.75, marginTop:2 }}>
              {activeRounds ? '38분 경과 · 다음 환자 605호 김··' : '환자별 카드 · 점수 · 메모 한 고에'}
            </div>
          </div>
          <Icon name="chevron-right" size={18} color={activeRounds ? 'rgba(255,255,255,.7)' : colors.fg.tertiary}/>
        </div>
      </div>

      {/* Quick actions — 4 tiles, 2×2 */}
      <div style={{ padding:'18px 20px 0' }}>
        <Eyebrow>빠른 진입</Eyebrow>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          {quick.map(q => (
            <button key={q.id} style={{
              background:'#fff', border:`1px solid ${colors.bg.tertiary}`, borderRadius:16,
              padding:'14px 12px', cursor:'pointer', textAlign:'center',
              boxShadow:'0 1px 2px rgba(15,25,40,.04)',
            }}>
              <div style={{ width:40, height:40, borderRadius:12, background:q.bg, color:q.color, margin:'0 auto 8px', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Icon name={q.icon} size={20} stroke={2.2}/>
              </div>
              <div style={{ font:'800 13px var(--font-sans)', color:colors.fg.primary }}>{q.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Continuation */}
      <div style={{ padding:'18px 20px 0' }}>
        <div style={{ padding:'0 4px', display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
          <Eyebrow>어제 보던 카드</Eyebrow>
          <span style={{ font:'500 11px var(--font-sans)', color:colors.fg.tertiary }}>3분 분량</span>
        </div>
        <Card onClick={onOpenGuideline}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
            <span style={{
              padding:'3px 8px', borderRadius:6, font:'800 10px var(--font-sans)',
              background:'rgba(225,29,72,.10)', color:colors.rec.I, letterSpacing:'0.06em',
              display:'inline-flex', alignItems:'center', gap:6,
            }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:colors.rec.I }}/>
              CLASS I · 권고
            </span>
            <span style={{ font:'500 11px var(--font-sans)', color:colors.fg.tertiary }}>대한심장학회 2024</span>
          </div>
          <h3 style={{ margin:'0 0 6px', font:'800 18px var(--font-sans)', letterSpacing:'-0.02em', color:colors.fg.primary }}>
            STEMI 응급실 도착 즉시 처치
          </h3>
          <p style={{ margin:0, font:'500 13px/1.5 var(--font-sans)', color:colors.fg.secondary }}>
            Aspirin 162–325 mg · P2Y12 inhibitor · Anticoagulation · 통증 조절
          </p>
        </Card>
      </div>

      {/* Peer trending */}
      <div style={{ padding:'18px 20px 0' }}>
        <div style={{ padding:'0 4px', display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
          <Eyebrow>지금 동료들이 보는 중</Eyebrow>
          <span style={{ display:'inline-flex', alignItems:'center', gap:4, font:'600 11px var(--font-sans)', color:colors.brand[700] }}>
            <Icon name="trending-up" size={12} stroke={2.4}/>실시간
          </span>
        </div>
        <Card>
          {peer.map((p,i)=>(
            <div key={p.rank} style={{
              display:'flex', alignItems:'center', gap:12, padding:'10px 0',
              borderTop: i===0 ? 0 : `1px solid ${colors.bg.tertiary}`,
            }}>
              <div style={{
                width:24, textAlign:'center',
                font:'800 14px var(--font-sans)', fontVariantNumeric:'tabular-nums',
                color: p.rank<=2 ? colors.brand[700] : colors.fg.tertiary,
              }}>{p.rank}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ font:'700 14px var(--font-sans)', color:colors.fg.primary }}>{p.ttl}</div>
                <div style={{ font:'500 11px var(--font-sans)', color:colors.fg.tertiary, marginTop:2 }}>
                  {p.soc} · 지난 1시간 {p.count}명 조회
                </div>
              </div>
              <span style={{
                padding:'2px 8px', borderRadius:9999, font:'700 10px var(--font-sans)',
                background:`${p.tagColor}14`, color:p.tagColor,
              }}>{p.tag}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

window.HomeScreen = HomeScreen;
