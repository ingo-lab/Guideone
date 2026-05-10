/* GuideOne mobile — Explore (Discovery) / Community (SNS feed) / Notes / Profile
   Mirrors mobile/app/(tabs)/explore.tsx + memo/profile screens */

const { colors: moreColors, Icon: MoreIcon, Card: MoreCard, Eyebrow: MoreEyebrow } = window.GO;

/* =================== Explore — 발견 (Discovery) =================== */
function ExploreScreen() {
  const buckets = [
    { dept:'심장내과', count:42, color:'#E11D48', emoji:'❤️' },
    { dept:'감염내과', count:38, color:'#7C3AED', emoji:'🦠' },
    { dept:'호흡기',   count:24, color:'#0F7575', emoji:'🫁' },
    { dept:'신장내과', count:18, color:'#0369A1', emoji:'💧' },
  ];
  const popular = [
    { ttl:'CHA₂DS₂-VASc',   sub:'심방세동 뇌졸중 위험', uses:'1.2k' },
    { ttl:'qSOFA',           sub:'패혈증 빠른 선별',     uses:'980' },
    { ttl:'Wells score',     sub:'DVT 사전 확률',        uses:'742' },
    { ttl:'CKD-EPI eGFR',    sub:'사구체여과율',         uses:'638' },
  ];
  const newGl = [
    { soc:'KSC', name:'STEMI 가이드라인', date:'2024.11', isNew:true },
    { soc:'KAID', name:'성인 폐렴 항생제', date:'2024.10', isNew:true },
    { soc:'KSN', name:'CKD 단계별 관리', date:'2024.09', isNew:false },
  ];
  return (
    <div style={{ background:moreColors.bg.primary, minHeight:'100%', paddingBottom:120 }}>
      {/* Eyebrow + hero */}
      <div style={{ padding:'18px 20px 0' }}>
        <div style={{ display:'inline-flex', alignItems:'center', gap:6, color:moreColors.brand[700] }}>
          <MoreIcon name="compass" size={14} stroke={2.4}/>
          <span style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.16em', textTransform:'uppercase' }}>발견</span>
        </div>
        <h1 style={{ margin:'8px 0 0', font:'800 30px var(--font-sans)', letterSpacing:'-0.025em', color:moreColors.fg.primary }}>
          오늘 회진 전에<br/>짧게 한 바퀴
        </h1>
        <p style={{ margin:'8px 0 0', font:'500 13px var(--font-sans)', color:moreColors.fg.secondary }}>
          신규 가이드라인 <b style={{ color:moreColors.fg.primary }}>3</b> · 트렌딩 점수 <b style={{ color:moreColors.fg.primary }}>4</b>
        </p>
      </div>

      {/* Today's clinical scenario */}
      <div style={{ padding:'20px 16px 0' }}>
        <MoreEyebrow>오늘의 임상 시나리오</MoreEyebrow>
        <MoreCard style={{ background:moreColors.brand[700], color:'#fff', border:0 }}>
          <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.12em', opacity:.7 }}>CASE · 응급실</div>
          <div style={{ font:'800 17px/1.4 var(--font-sans)', letterSpacing:'-0.02em', marginTop:6 }}>
            65세 남성, 흉통 30분 · ECG ST 상승
          </div>
          <div style={{ display:'flex', gap:8, marginTop:14, flexWrap:'wrap' }}>
            {['초기 평가','재관류 결정','퇴실 시 처방'].map(p => (
              <button key={p} style={{
                padding:'8px 12px', borderRadius:9999, border:'1px solid rgba(255,255,255,.25)',
                background:'rgba(255,255,255,.10)', color:'#fff',
                font:'700 12px var(--font-sans)', cursor:'pointer',
              }}>{p}</button>
            ))}
          </div>
        </MoreCard>
      </div>

      {/* Department buckets */}
      <div style={{ padding:'24px 16px 0' }}>
        <MoreEyebrow>분과별 가이드라인</MoreEyebrow>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          {buckets.map(b=>(
            <button key={b.dept} style={{
              background:'#fff', border:`1px solid ${moreColors.bg.tertiary}`, borderRadius:16,
              padding:'14px 12px', cursor:'pointer', textAlign:'left',
            }}>
              <div style={{
                width:32, height:32, borderRadius:10, background:`${b.color}14`,
                display:'flex', alignItems:'center', justifyContent:'center',
                font:'500 18px/1 var(--font-sans)', marginBottom:8,
              }}>{b.emoji}</div>
              <div style={{ font:'800 14px var(--font-sans)', color:moreColors.fg.primary }}>{b.dept}</div>
              <div style={{ font:'500 11px var(--font-sans)', color:moreColors.fg.tertiary, marginTop:2 }}>{b.count}개 가이드</div>
            </button>
          ))}
        </div>
      </div>

      {/* Popular calculators */}
      <div style={{ padding:'24px 16px 0' }}>
        <MoreEyebrow>이번 주 많이 쓴 점수</MoreEyebrow>
        <MoreCard>
          {popular.map((p,i)=>(
            <div key={p.ttl} style={{
              display:'flex', alignItems:'center', gap:12, padding:'10px 0',
              borderTop: i===0 ? 0 : `1px solid ${moreColors.bg.tertiary}`,
            }}>
              <div style={{
                width:32, height:32, borderRadius:10, background:moreColors.brand[50],
                color:moreColors.brand[700], display:'flex', alignItems:'center', justifyContent:'center',
              }}><MoreIcon name="calculator" size={16} stroke={2.2}/></div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ font:'700 14px var(--font-sans)', color:moreColors.fg.primary }}>{p.ttl}</div>
                <div style={{ font:'500 11px var(--font-sans)', color:moreColors.fg.tertiary, marginTop:2 }}>{p.sub}</div>
              </div>
              <div style={{ font:'700 11px var(--font-sans)', color:moreColors.fg.tertiary, fontVariantNumeric:'tabular-nums' }}>{p.uses}회</div>
            </div>
          ))}
        </MoreCard>
      </div>

      {/* New guidelines */}
      <div style={{ padding:'24px 16px 0' }}>
        <MoreEyebrow>새로 추가된 가이드라인</MoreEyebrow>
        <MoreCard>
          {newGl.map((g,i)=>(
            <div key={g.name} style={{
              display:'flex', alignItems:'center', gap:12, padding:'12px 0',
              borderTop: i===0 ? 0 : `1px solid ${moreColors.bg.tertiary}`,
            }}>
              <div style={{
                padding:'4px 8px', borderRadius:8, background:moreColors.bg.secondary,
                font:'800 11px var(--font-sans)', color:moreColors.fg.secondary, letterSpacing:'0.04em',
              }}>{g.soc}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ font:'700 14px var(--font-sans)', color:moreColors.fg.primary, display:'flex', alignItems:'center', gap:6 }}>
                  {g.name}
                  {g.isNew && <span style={{ width:6, height:6, borderRadius:'50%', background:'#F43F5E' }}/>}
                </div>
                <div style={{ font:'500 11px var(--font-sans)', color:moreColors.fg.tertiary, marginTop:2 }}>{g.date}</div>
              </div>
              <MoreIcon name="chevron-right" size={16} color={moreColors.fg.tertiary}/>
            </div>
          ))}
        </MoreCard>
      </div>
    </div>
  );
}

/* =================== Community — SNS Feed =================== */
function CommunityScreen({ onOpenPost, onCompose, extraPosts }) {
  const [tab, setTab] = React.useState('전체');
  const tabs = ['전체','의국 노하우','자유','사례공유','퀴즈','취업'];
  const stories = [
    { name:'내 스토리', initial:'D', isMine:true },
    { name:'IM_R3',  initial:'I', unread:true },
    { name:'EM_R2',  initial:'E', unread:true },
    { name:'ID_F1',  initial:'I', unread:true },
    { name:'CV_F2',  initial:'C', unread:false },
    { name:'PED_R1', initial:'P', unread:false },
  ];
  const posts = [
    {
      who:'IM_R3', dept:'내과 R3 · 서울대병원', mins:12,
      tag:'질문', tagColor:moreColors.brand[600],
      ttl:'CHA₂DS₂-VASc 1점, NOAC 시작 기준?',
      body:'65세 남성, 고혈압만 있는 신환에서 NOAC 시작 기준이 어떻게 되는지… 최근 가이드라인에서는 1점도 적극 권고로 바뀐 것 같은데 실제 처방하시는 분들 의견 궁금합니다.',
      replies:8, likes:24, bookmarks:5,
    },
    {
      who:'ID_F1', dept:'감염내과 F1 · 삼성서울', mins:46,
      tag:'사례공유', tagColor:'#B45309',
      ttl:'AKI에서 vancomycin 용량 조절',
      body:'eGFR 35 환자에서 vanco TDM 결과 공유합니다. 1g q24 → trough 22 나와서 다음 회차 skip 후 750mg q24로 조정.',
      replies:14, likes:31, bookmarks:18,
    },
    {
      who:'EM_R2', dept:'응급의학 R2 · 세브란스', mins:120,
      tag:'팁', tagColor:'#7C3AED',
      ttl:'당직 회진용 GuideOne 단축 모드',
      body:'홈 위젯에 회진모드 박아두니까 당직 때 한 번 탭으로 카운트다운 + 점수 계산기까지 바로 뜹니다. 강추.',
      replies:5, likes:42, bookmarks:9,
    },
  ];
  return (
    <div style={{ background:moreColors.bg.secondary, minHeight:'100%', paddingBottom:120 }}>
      {/* Header */}
      <div style={{ background:'#fff', padding:'14px 16px 10px' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
          <h1 style={{ margin:0, font:'800 22px var(--font-sans)', letterSpacing:'-0.02em', color:moreColors.fg.primary }}>커뮤니티</h1>
          <div style={{ display:'flex', gap:8 }}>
            <button style={{ width:36, height:36, borderRadius:10, background:moreColors.bg.secondary, border:0, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <MoreIcon name="search" size={18} color={moreColors.fg.secondary}/>
            </button>
            <button onClick={onCompose} style={{ width:36, height:36, borderRadius:10, background:moreColors.brand[700], border:0, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <MoreIcon name="plus" size={18} color="#fff" stroke={2.4}/>
            </button>
          </div>
        </div>

        {/* Stories */}
        <div style={{ display:'flex', gap:14, overflowX:'auto', paddingBottom:6, marginLeft:-4, marginRight:-4, paddingLeft:4, paddingRight:4 }}>
          {stories.map(s=>(
            <div key={s.name} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, flexShrink:0, width:56 }}>
              <div style={{
                width:56, height:56, borderRadius:'50%', padding:2,
                background: s.unread ? `linear-gradient(135deg, ${moreColors.brand[600]}, ${moreColors.accent[500]})` : moreColors.bg.tertiary,
              }}>
                <div style={{
                  width:'100%', height:'100%', borderRadius:'50%', background:'#fff', padding:2,
                }}>
                  <div style={{
                    width:'100%', height:'100%', borderRadius:'50%',
                    background: s.isMine ? moreColors.bg.secondary : moreColors.brand[100],
                    color: s.isMine ? moreColors.fg.tertiary : moreColors.brand[700],
                    display:'flex', alignItems:'center', justifyContent:'center',
                    font:'800 18px var(--font-sans)', position:'relative',
                  }}>
                    {s.isMine ? <MoreIcon name="plus" size={20} stroke={2.4}/> : s.initial}
                  </div>
                </div>
              </div>
              <span style={{ font:'500 10px var(--font-sans)', color:moreColors.fg.secondary, maxWidth:56, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Category tabs */}
      <div style={{ background:'#fff', borderTop:`1px solid ${moreColors.bg.tertiary}`, padding:'10px 16px', overflowX:'auto', display:'flex', gap:8 }}>
        {tabs.map(t=>(
          <button key={t} onClick={()=>setTab(t)} style={{
            padding:'8px 14px', borderRadius:9999,
            background: tab===t ? moreColors.fg.primary : moreColors.bg.secondary,
            color:    tab===t ? '#fff'                  : moreColors.fg.secondary,
            border:0, font:'700 13px var(--font-sans)', cursor:'pointer', flexShrink:0,
          }}>{t}</button>
        ))}
      </div>

      {/* Posts */}
      <div style={{ padding:'12px 16px 0', display:'flex', flexDirection:'column', gap:10 }}>
        {[...(extraPosts||[]), ...posts].map((p,i)=>(
          <div key={i} onClick={()=>onOpenPost?.(p)} style={{ background:'#fff', borderRadius:16, padding:16, boxShadow:'0 1px 3px rgba(15,25,40,.05)', cursor:'pointer' }}>
            {/* Author */}
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
              <div style={{
                width:36, height:36, borderRadius:'50%', background:moreColors.brand[100],
                color:moreColors.brand[700], display:'flex', alignItems:'center', justifyContent:'center',
                font:'800 14px var(--font-sans)',
              }}>{p.who[0]}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ font:'700 13px var(--font-sans)', color:moreColors.fg.primary }}>{p.who}</div>
                <div style={{ font:'500 11px var(--font-sans)', color:moreColors.fg.tertiary }}>{p.dept} · {p.mins}분 전</div>
              </div>
              <span style={{ padding:'3px 8px', borderRadius:6, background:`${p.tagColor}14`, color:p.tagColor, font:'700 10px var(--font-sans)' }}>{p.tag}</span>
            </div>
            <h3 style={{ margin:'0 0 6px', font:'800 15px var(--font-sans)', letterSpacing:'-0.01em', color:moreColors.fg.primary }}>{p.ttl}</h3>
            <p style={{ margin:'0 0 12px', font:'500 13px/1.5 var(--font-sans)', color:moreColors.fg.secondary }}>{p.body}</p>
            <div style={{ display:'flex', alignItems:'center', gap:18, paddingTop:10, borderTop:`1px solid ${moreColors.bg.tertiary}`, color:moreColors.fg.tertiary, font:'600 12px var(--font-sans)' }}>
              <span style={{ display:'inline-flex', alignItems:'center', gap:5 }}><MoreIcon name="heart" size={15} stroke={1.8}/>{p.likes}</span>
              <span style={{ display:'inline-flex', alignItems:'center', gap:5 }}><MoreIcon name="message-circle" size={15} stroke={1.8}/>{p.replies}</span>
              <span style={{ display:'inline-flex', alignItems:'center', gap:5 }}><MoreIcon name="bookmark" size={15} stroke={1.8}/>{p.bookmarks}</span>
              <span style={{ flex:1 }}/>
              <MoreIcon name="share-2" size={15} stroke={1.8}/>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =================== Notes — 케이스 메모 =================== */
function NotesScreen({ onCompose, extraNotes }) {
  const notes = [
    { date:'오늘',  ttl:'STEMI · 응급실 케이스',  body:'65세 남성, door-to-balloon 42분. Aspirin 300mg + Ticagrelor 180mg LD 후 PCI.', tags:['CV','STEMI'], color:moreColors.rec.I },
    { date:'어제',  ttl:'AKI 환자 vancomycin TDM', body:'eGFR 35, 1g q24 → trough 22. 다음 회차 skip 후 750mg q24로 조정.', tags:['ID','AKI'], color:'#B45309' },
    { date:'12.4', ttl:'CHA₂DS₂-VASc 점수 케이스', body:'72세 여, HTN+DM. 점수 4점. NOAC 시작 vs warfarin 비교 필요.', tags:['CV','AF'], color:moreColors.brand[600] },
  ];
  return (
    <div style={{ background:moreColors.bg.primary, minHeight:'100%', paddingBottom:120 }}>
      {/* Eyebrow */}
      <div style={{ padding:'18px 20px 0' }}>
        <div style={{ display:'inline-flex', alignItems:'center', gap:6, color:moreColors.brand[700] }}>
          <MoreIcon name="smartphone" size={14} stroke={2.4}/>
          <span style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.16em', textTransform:'uppercase' }}>디바이스 로컬 저장</span>
        </div>
        <h1 style={{ margin:'8px 0 0', font:'800 28px var(--font-sans)', letterSpacing:'-0.025em', color:moreColors.fg.primary }}>
          만난 케이스를<br/>메모로
        </h1>
        <p style={{ margin:'8px 0 0', font:'500 13px var(--font-sans)', color:moreColors.fg.secondary }}>
          PHI 보호를 위해 서버에 저장되지 않습니다 · 익명화 후 작성하세요
        </p>
      </div>

      {/* New note CTA */}
      <div style={{ padding:'18px 16px 0' }}>
        <button onClick={onCompose} style={{
          width:'100%', padding:'14px 16px', borderRadius:14, border:0, cursor:'pointer',
          background:moreColors.accent[500], color:'#fff',
          font:'800 15px var(--font-sans)', letterSpacing:'-0.01em',
          display:'flex', alignItems:'center', justifyContent:'center', gap:8,
          boxShadow:`0 6px 16px ${moreColors.accent[500]}33`,
        }}>
          <MoreIcon name="plus" size={18} stroke={2.4}/>
          새 메모 작성
        </button>
      </div>

      {/* Note list */}
      <div style={{ padding:'24px 16px 0', display:'flex', flexDirection:'column', gap:10 }}>
        {[...(extraNotes||[]).map(n=>({...n, color:moreColors.brand[600], tags:n.tags||[], body:n.body})), ...notes].map((n,i)=>(
          <div key={i} style={{ background:'#fff', border:`1px solid ${moreColors.bg.tertiary}`, borderRadius:16, padding:16, position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', left:0, top:0, bottom:0, width:3, background:n.color }}/>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <span style={{ font:'700 11px var(--font-sans)', color:moreColors.fg.tertiary, letterSpacing:'0.06em', textTransform:'uppercase' }}>{n.date}</span>
              <span style={{ width:3, height:3, borderRadius:'50%', background:moreColors.bg.tertiary }}/>
              {n.tags.map(t=>(
                <span key={t} style={{ padding:'2px 8px', borderRadius:6, background:moreColors.bg.secondary, font:'700 10px var(--font-sans)', color:moreColors.fg.secondary }}>{t}</span>
              ))}
            </div>
            <h3 style={{ margin:'0 0 4px', font:'800 15px var(--font-sans)', letterSpacing:'-0.01em', color:moreColors.fg.primary }}>{n.ttl}</h3>
            <p style={{ margin:0, font:'500 13px/1.5 var(--font-sans)', color:moreColors.fg.secondary }}>{n.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =================== Profile =================== */
function ProfileScreen({ onOpenSaved, onOpenOnboarding } = {}) {
  const stats = [
    { num:'42',  lbl:'본 가이드' },
    { num:'18',  lbl:'쓴 점수' },
    { num:'7',   lbl:'메모' },
  ];
  const rows = [
    { ic:'user',          ttl:'프로필 편집',     sub:'분과·연차·소속',  onClick:onOpenOnboarding },
    { ic:'briefcase',     ttl:'전문 분야',       sub:'심장내과 + 2개'  },
    { ic:'bookmark',      ttl:'저장한 가이드',   sub:'14개',          onClick:onOpenSaved },
    { ic:'bell',          ttl:'알림 설정',       sub:'신규 가이드 ON' },
    { ic:'shield-check',  ttl:'개인정보 · 면책', sub:'SaMD 면책 보기' },
    { ic:'help-circle',   ttl:'도움말 · 피드백', sub:'baseline@…'     },
  ];
  return (
    <div style={{ background:moreColors.bg.secondary, minHeight:'100%', paddingBottom:120 }}>
      {/* DEMO badge */}
      <div style={{ padding:'12px 16px 0' }}>
        <div style={{
          display:'inline-flex', alignItems:'center', gap:6, padding:'4px 10px', borderRadius:9999,
          background:'#FEF3C7', color:'#92400E', border:'1px solid #FDE68A',
          font:'700 10px var(--font-sans)', letterSpacing:'0.08em', textTransform:'uppercase',
        }}>DEMO BUILD · v0.2.0</div>
      </div>

      {/* User card */}
      <div style={{ padding:'14px 16px 0', textAlign:'center' }}>
        <div style={{
          width:80, height:80, borderRadius:'50%', background:moreColors.brand[100],
          color:moreColors.brand[700], display:'flex', alignItems:'center', justifyContent:'center',
          font:'800 32px var(--font-sans)', margin:'0 auto 12px',
        }}>D</div>
        <div style={{ font:'800 18px var(--font-sans)', letterSpacing:'-0.02em', color:moreColors.fg.primary }}>Darren Kim</div>
        <div style={{ font:'500 13px var(--font-sans)', color:moreColors.fg.secondary, marginTop:2 }}>
          내과 R3 · 서울대학교병원
        </div>
      </div>

      {/* Activity hero card */}
      <div style={{ padding:'18px 16px 0' }}>
        <div style={{
          background:moreColors.accent[500], color:'#fff', borderRadius:18, padding:'18px 20px',
          boxShadow:`0 8px 20px ${moreColors.accent[500]}33`,
        }}>
          <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.12em', opacity:.7, textTransform:'uppercase' }}>누적 활동 · 30일</div>
          <div style={{ display:'flex', gap:24, marginTop:12 }}>
            {stats.map(s=>(
              <div key={s.lbl}>
                <div style={{ font:'800 28px var(--font-sans)', fontVariantNumeric:'tabular-nums', letterSpacing:'-0.02em' }}>{s.num}</div>
                <div style={{ font:'500 11px var(--font-sans)', opacity:.7, marginTop:2 }}>{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Settings list */}
      <div style={{ padding:'18px 16px 0' }}>
        <div style={{ background:'#fff', borderRadius:16, overflow:'hidden' }}>
          {rows.map((r,i)=>(
            <div key={r.ttl} onClick={r.onClick} style={{
              display:'flex', alignItems:'center', gap:14, padding:'14px 16px',
              borderTop: i===0 ? 0 : `1px solid ${moreColors.bg.tertiary}`,
              cursor:'pointer',
            }}>
              <div style={{
                width:36, height:36, borderRadius:10, background:moreColors.bg.secondary,
                color:moreColors.fg.secondary, display:'flex', alignItems:'center', justifyContent:'center',
              }}><MoreIcon name={r.ic} size={18} stroke={2}/></div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ font:'700 14px var(--font-sans)', color:moreColors.fg.primary }}>{r.ttl}</div>
                <div style={{ font:'500 11px var(--font-sans)', color:moreColors.fg.tertiary, marginTop:2 }}>{r.sub}</div>
              </div>
              <MoreIcon name="chevron-right" size={16} color={moreColors.fg.tertiary}/>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =================== Community Post Detail + Comments =================== */
function CommunityPostScreen({ post, onBack }) {
  const p = post || { who:'IM_R3', dept:'내과 R3 · 서울대병원', mins:12, tag:'질문', tagColor:moreColors.brand[600], ttl:'CHA₂DS₂-VASc 1점, NOAC 시작 기준?', body:'65세 남성, 고혈압만 있는 신환에서 NOAC 시작 기준이 어떻게 되는지 궁금합니다.', replies:8, likes:24, bookmarks:5 };
  const seed = [
    { who:'CV_F2', dept:'순환기 F2 · 아산병원', mins:8, body:'2024 KSC 권고안에서는 1점에서도 NOAC 적극 고려 권장이에요. 저는 시작합니다.', likes:12, mine:false },
    { who:'IM_R4', dept:'내과 R4 · 세브란스', mins:5, body:'HAS-BLED 점수도 같이 보세요. 1점이어도 출혈 위험이 높으면 신중해야 합니다.', likes:6, mine:false },
  ];
  const [comments, setComments] = React.useState(seed);
  const [draft, setDraft] = React.useState('');
  const [liked, setLiked] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    window.__goSendComment = (txt) => {
      setComments(c => [...c, { who:'Darren', dept:'내과 R3 · 서울대병원', mins:0, body:txt, likes:0, mine:true }]);
    };
    return () => { window.__goSendComment = null; };
  }, []);

  return (
    <div style={{ background:moreColors.bg.secondary, minHeight:'100%', paddingBottom:0 }}>
      {/* Header */}
      <div style={{ background:'#fff', display:'flex', alignItems:'center', gap:8, padding:'10px 12px 10px', borderBottom:`1px solid ${moreColors.bg.tertiary}`, position:'sticky', top:0, zIndex:5 }}>
        <button onClick={onBack} style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:moreColors.fg.primary }}>
          <MoreIcon name="chevron-left" size={22} stroke={2.2}/>
        </button>
        <div style={{ flex:1, font:'800 15px var(--font-sans)', color:moreColors.fg.primary }}>커뮤니티</div>
        <button style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:moreColors.fg.secondary }}>
          <MoreIcon name="more-horizontal" size={20}/>
        </button>
      </div>

      {/* Post body */}
      <div style={{ background:'#fff', padding:'14px 16px 16px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
          <div style={{ width:40, height:40, borderRadius:'50%', background:moreColors.brand[100], color:moreColors.brand[700], display:'flex', alignItems:'center', justifyContent:'center', font:'800 15px var(--font-sans)' }}>{p.who[0]}</div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ font:'700 14px var(--font-sans)', color:moreColors.fg.primary }}>{p.who}</div>
            <div style={{ font:'500 11px var(--font-sans)', color:moreColors.fg.tertiary }}>{p.dept} · {p.mins}분 전</div>
          </div>
          <span style={{ padding:'3px 8px', borderRadius:6, background:`${p.tagColor}14`, color:p.tagColor, font:'700 10px var(--font-sans)' }}>{p.tag}</span>
        </div>
        <h2 style={{ margin:'0 0 8px', font:'800 19px var(--font-sans)', letterSpacing:'-0.02em', color:moreColors.fg.primary }}>{p.ttl}</h2>
        <p style={{ margin:'0 0 14px', font:'500 14px/1.6 var(--font-sans)', color:moreColors.fg.secondary, whiteSpace:'pre-wrap' }}>{p.body}</p>
        <div style={{ display:'flex', alignItems:'center', gap:6, paddingTop:12, borderTop:`1px solid ${moreColors.bg.tertiary}` }}>
          <button onClick={()=>setLiked(!liked)} style={{ flex:1, padding:'10px 0', border:0, background:'transparent', cursor:'pointer', display:'inline-flex', alignItems:'center', justifyContent:'center', gap:6, color: liked ? '#F43F5E' : moreColors.fg.secondary, font:'700 13px var(--font-sans)' }}>
            <MoreIcon name="heart" size={16} stroke={2} fill={liked ? '#F43F5E' : 'none'}/> 좋아요 {p.likes + (liked?1:0)}
          </button>
          <button style={{ flex:1, padding:'10px 0', border:0, background:'transparent', cursor:'pointer', display:'inline-flex', alignItems:'center', justifyContent:'center', gap:6, color:moreColors.fg.secondary, font:'700 13px var(--font-sans)' }}>
            <MoreIcon name="message-circle" size={16} stroke={2}/> 댓글 {comments.length}
          </button>
          <button onClick={()=>setSaved(!saved)} style={{ flex:1, padding:'10px 0', border:0, background:'transparent', cursor:'pointer', display:'inline-flex', alignItems:'center', justifyContent:'center', gap:6, color: saved ? moreColors.brand[700] : moreColors.fg.secondary, font:'700 13px var(--font-sans)' }}>
            <MoreIcon name="bookmark" size={16} stroke={2} fill={saved ? moreColors.brand[700] : 'none'}/> 저장
          </button>
        </div>
      </div>

      {/* Comments */}
      <div style={{ padding:'14px 16px 0' }}>
        <div style={{ font:'800 13px var(--font-sans)', color:moreColors.fg.primary, marginBottom:10, letterSpacing:'-0.01em' }}>댓글 {comments.length}</div>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {comments.map((c,i)=>(
            <div key={i} style={{ background:'#fff', borderRadius:14, padding:'12px 14px', border: c.mine ? `1px solid ${moreColors.brand[100]}` : `1px solid ${moreColors.bg.tertiary}` }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                <div style={{ width:28, height:28, borderRadius:'50%', background: c.mine ? moreColors.accent[100] : moreColors.brand[100], color: c.mine ? moreColors.accent[700] : moreColors.brand[700], display:'flex', alignItems:'center', justifyContent:'center', font:'800 12px var(--font-sans)' }}>{c.who[0]}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ font:'700 12px var(--font-sans)', color:moreColors.fg.primary }}>{c.who}{c.mine && <span style={{ marginLeft:6, padding:'1px 5px', borderRadius:4, background:moreColors.accent[100], color:moreColors.accent[700], font:'800 9px var(--font-sans)' }}>나</span>}</div>
                  <div style={{ font:'500 10px var(--font-sans)', color:moreColors.fg.tertiary }}>{c.dept} · {c.mins===0?'방금':`${c.mins}분 전`}</div>
                </div>
              </div>
              <p style={{ margin:'0 0 8px', font:'500 13px/1.5 var(--font-sans)', color:moreColors.fg.primary, paddingLeft:36 }}>{c.body}</p>
              <div style={{ display:'flex', alignItems:'center', gap:14, paddingLeft:36, font:'600 11px var(--font-sans)', color:moreColors.fg.tertiary }}>
                <span style={{ display:'inline-flex', alignItems:'center', gap:4 }}><MoreIcon name="heart" size={12} stroke={1.8}/>{c.likes}</span>
                <span style={{ cursor:'pointer' }}>답글</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

window.ExploreScreen = ExploreScreen;
window.CommunityScreen = CommunityScreen;
window.NotesScreen = NotesScreen;
window.ProfileScreen = ProfileScreen;
window.CommunityPostScreen = CommunityPostScreen;
