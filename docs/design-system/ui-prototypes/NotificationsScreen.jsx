/* GuideOne mobile — Notifications screen */
const { colors: nColors, Icon: NIcon } = window.GO;

function NotificationsScreen({ onBack, onOpenGuideline }) {
  const [tab, setTab] = React.useState('전체');
  const tabs = ['전체','가이드','커뮤니티','학회'];
  const items = [
    { type:'guideline', t:'대한심장학회 2024 STEMI 업데이트', s:'재관류 권고 Class I → 도착 90분 이내 PCI', when:'2분 전', unread:true, ic:'heart-pulse', col:'#E11D48', tab:'가이드' },
    { type:'comment',   t:'CV_F2 님이 댓글을 남겼어요', s:'"2024 KSC 권고안에서는 1점에서도..."', when:'12분 전', unread:true, ic:'message-circle', col:nColors.brand[600], tab:'커뮤니티' },
    { type:'guideline', t:'KDIGO 2024 AKI 진단 기준 개정', s:'creatinine 기준 → cystatin C 보조 사용', when:'1시간 전', unread:true, ic:'beaker', col:'#7C3AED', tab:'가이드' },
    { type:'society',   t:'대한내과학회 추계학술대회', s:'10월 12-14일 · 코엑스 · 사전등록 D-7', when:'3시간 전', unread:false, ic:'graduation-cap', col:'#0369A1', tab:'학회' },
    { type:'comment',   t:'IM_R4 님이 회신했어요', s:'"HAS-BLED 점수도 같이 보세요..."', when:'5시간 전', unread:false, ic:'message-circle', col:nColors.brand[600], tab:'커뮤니티' },
    { type:'guideline', t:'qSOFA · SCCM 2024 수정', s:'호흡수 ≥22 → ≥20으로 조정', when:'어제', unread:false, ic:'activity', col:'#B45309', tab:'가이드' },
    { type:'society',   t:'대한응급의학회 EM Forum', s:'외상 가이드라인 워크숍 등록 오픈', when:'2일 전', unread:false, ic:'graduation-cap', col:'#0369A1', tab:'학회' },
  ];
  const list = tab==='전체' ? items : items.filter(i => i.tab===tab);
  const unread = items.filter(i=>i.unread).length;

  return (
    <div style={{ background:nColors.bg.secondary, minHeight:'100%', paddingBottom:140 }}>
      <div style={{ background:'#fff', padding:'10px 12px', display:'flex', alignItems:'center', gap:8, borderBottom:`1px solid ${nColors.bg.tertiary}`, position:'sticky', top:0, zIndex:5 }}>
        <button onClick={onBack} style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:nColors.fg.primary, display:'flex', alignItems:'center', justifyContent:'center' }}><NIcon name="chevron-left" size={22} stroke={2.2}/></button>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ font:'800 17px var(--font-sans)', color:nColors.fg.primary, letterSpacing:'-0.02em' }}>알림</div>
          <div style={{ font:'500 11px var(--font-sans)', color:nColors.fg.tertiary }}>읽지 않은 알림 {unread}건</div>
        </div>
        <button style={{ padding:'6px 10px', borderRadius:9999, border:0, background:nColors.bg.secondary, color:nColors.fg.secondary, font:'700 11px var(--font-sans)', cursor:'pointer' }}>모두 읽음</button>
      </div>

      <div style={{ background:'#fff', padding:'8px 12px 10px', display:'flex', gap:6, overflowX:'auto', borderBottom:`1px solid ${nColors.bg.tertiary}` }}>
        {tabs.map(t=>(
          <button key={t} onClick={()=>setTab(t)} style={{
            padding:'7px 13px', borderRadius:9999, border:0, cursor:'pointer', flexShrink:0,
            background: tab===t ? nColors.fg.primary : nColors.bg.secondary,
            color: tab===t ? '#fff' : nColors.fg.secondary,
            font:'700 12px var(--font-sans)',
          }}>{t}</button>
        ))}
      </div>

      <div style={{ display:'flex', flexDirection:'column' }}>
        {list.map((n,i)=>(
          <div key={i} onClick={()=>n.type==='guideline' && onOpenGuideline?.()} style={{
            background: n.unread ? '#fff' : nColors.bg.secondary,
            padding:'14px 16px', display:'flex', gap:12, alignItems:'flex-start',
            borderBottom:`1px solid ${nColors.bg.tertiary}`, cursor:'pointer', position:'relative',
          }}>
            {n.unread && <span style={{ position:'absolute', left:6, top:20, width:6, height:6, borderRadius:'50%', background:'#F43F5E' }}/>}
            <div style={{ width:40, height:40, borderRadius:12, background:`${n.col}14`, color:n.col, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <NIcon name={n.ic} size={20} stroke={2}/>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ font:'700 14px var(--font-sans)', color:nColors.fg.primary, letterSpacing:'-0.01em' }}>{n.t}</div>
              <div style={{ font:'500 12px/1.4 var(--font-sans)', color:nColors.fg.secondary, marginTop:3, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{n.s}</div>
              <div style={{ font:'500 11px var(--font-sans)', color:nColors.fg.tertiary, marginTop:6 }}>{n.when}</div>
            </div>
            {n.type==='guideline' && <NIcon name="chevron-right" size={16} color={nColors.fg.tertiary}/>}
          </div>
        ))}
      </div>
    </div>
  );
}

window.NotificationsScreen = NotificationsScreen;
