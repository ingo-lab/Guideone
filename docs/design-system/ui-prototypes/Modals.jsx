/* GuideOne mobile — Post + Note compose modals */

const { colors: mdColors, Icon: MdIcon, PrimaryBtn: MdBtn } = window.GO;

function ModalShell({ title, onClose, onSubmit, submitLabel='게시', children, canSubmit }) {
  return (
    <div style={{
      position:'absolute', inset:0, zIndex:50,
      background:'rgba(15,25,40,.45)', display:'flex', alignItems:'flex-end',
    }}>
      <div style={{
        width:'100%', maxHeight:'88%', background:'#fff',
        borderTopLeftRadius:20, borderTopRightRadius:20,
        display:'flex', flexDirection:'column',
        animation:'slideUp .25s ease',
      }}>
        <style>{`@keyframes slideUp { from { transform:translateY(20px); opacity:0 } to { transform:translateY(0); opacity:1 } }`}</style>
        {/* drag handle */}
        <div style={{ display:'flex', justifyContent:'center', padding:'8px 0 0' }}>
          <div style={{ width:36, height:4, borderRadius:9999, background:mdColors.bg.tertiary }}/>
        </div>
        {/* header */}
        <div style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 12px 10px', borderBottom:`1px solid ${mdColors.bg.tertiary}` }}>
          <button onClick={onClose} style={{ width:36, height:36, border:0, background:'transparent', cursor:'pointer', color:mdColors.fg.secondary, font:'500 14px var(--font-sans)' }}>취소</button>
          <div style={{ flex:1, textAlign:'center', font:'800 15px var(--font-sans)', color:mdColors.fg.primary }}>{title}</div>
          <button onClick={onSubmit} disabled={!canSubmit} style={{
            padding:'8px 14px', borderRadius:9999, border:0, cursor:canSubmit?'pointer':'default',
            background: canSubmit ? mdColors.brand[700] : mdColors.bg.tertiary,
            color: canSubmit ? '#fff' : mdColors.fg.tertiary,
            font:'800 13px var(--font-sans)',
          }}>{submitLabel}</button>
        </div>
        <div style={{ flex:1, overflowY:'auto', padding:'14px 16px 24px' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function PostComposeModal({ onClose, onSubmit }) {
  const cats = ['질문','자유','사례공유','퀴즈','취업','의국'];
  const [cat, setCat] = React.useState('질문');
  const [ttl, setTtl] = React.useState('');
  const [body, setBody] = React.useState('');
  const [anon, setAnon] = React.useState(true);

  const can = ttl.trim().length >= 4 && body.trim().length >= 8;

  return (
    <ModalShell
      title="새 글 작성"
      onClose={onClose}
      onSubmit={() => can && onSubmit?.({ ttl:ttl.trim(), body:body.trim(), tag:cat, anon })}
      canSubmit={can}
    >
      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        <div>
          <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.08em', color:mdColors.fg.tertiary, textTransform:'uppercase', marginBottom:6 }}>카테고리</div>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {cats.map(c => (
              <button key={c} onClick={()=>setCat(c)} style={{
                padding:'7px 12px', borderRadius:9999, border:0, cursor:'pointer',
                font:'700 12px var(--font-sans)',
                background: cat===c ? mdColors.brand[700] : mdColors.bg.secondary,
                color: cat===c ? '#fff' : mdColors.fg.secondary,
              }}>{c}</button>
            ))}
          </div>
        </div>

        <div>
          <input value={ttl} onChange={e=>setTtl(e.target.value)} placeholder="제목 (4자 이상)" style={{
            width:'100%', boxSizing:'border-box', height:48, padding:'0 14px',
            borderRadius:12, border:`1px solid ${mdColors.bg.tertiary}`,
            font:'800 16px var(--font-sans)', color:mdColors.fg.primary, outline:0, background:'#fff',
          }}/>
        </div>

        <div>
          <textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="환자 정보는 익명화해 주세요. 임상 상황 · 질문 · 시도해본 것 등을 자유롭게 적어주세요." style={{
            width:'100%', boxSizing:'border-box', minHeight:160, padding:'12px 14px',
            borderRadius:12, border:`1px solid ${mdColors.bg.tertiary}`,
            font:'500 14px/1.6 var(--font-sans)', color:mdColors.fg.primary, outline:0,
            resize:'none', background:'#fff', fontFamily:'var(--font-sans)',
          }}/>
          <div style={{ display:'flex', justifyContent:'flex-end', font:'500 11px var(--font-sans)', color:mdColors.fg.tertiary, marginTop:4 }}>{body.length} / 2000</div>
        </div>

        <label style={{
          display:'flex', alignItems:'center', gap:10, padding:'12px 14px',
          borderRadius:12, background:mdColors.bg.secondary, cursor:'pointer',
        }}>
          <div style={{
            width:36, height:22, borderRadius:9999, position:'relative',
            background: anon ? mdColors.brand[600] : mdColors.bg.tertiary, transition:'background .15s',
          }} onClick={()=>setAnon(!anon)}>
            <div style={{
              position:'absolute', top:2, left: anon ? 16 : 2, width:18, height:18,
              borderRadius:'50%', background:'#fff', boxShadow:'0 1px 2px rgba(0,0,0,.15)',
              transition:'left .15s',
            }}/>
          </div>
          <div style={{ flex:1 }}>
            <div style={{ font:'700 13px var(--font-sans)', color:mdColors.fg.primary }}>익명으로 게시</div>
            <div style={{ font:'500 11px var(--font-sans)', color:mdColors.fg.tertiary, marginTop:2 }}>분과·연차만 표시 · 이름·소속 비공개</div>
          </div>
        </label>

        <div style={{ padding:'10px 12px', borderRadius:10, background:'#FEF3C7', font:'500 11px/1.5 var(--font-sans)', color:'#92400E' }}>
          ⚠️ 환자 식별정보 (이름·등록번호·생년월일·사진)는 게시할 수 없습니다.
        </div>
      </div>
    </ModalShell>
  );
}

function NoteComposeModal({ onClose, onSubmit }) {
  const tagOptions = ['CV','내과','소아','응급','신경','감염','외과','산부','마취','정신','기타'];
  const [ttl, setTtl] = React.useState('');
  const [body, setBody] = React.useState('');
  const [tags, setTags] = React.useState([]);
  const [linked, setLinked] = React.useState(null);

  const guidelines = [
    { id:'g1', ttl:'STEMI 응급실 처치', soc:'대한심장학회 2024' },
    { id:'g2', ttl:'qSOFA · 패혈증 선별', soc:'SCCM 2021' },
    { id:'g3', ttl:'AKI 진단 기준', soc:'KDIGO 2012' },
  ];

  const can = ttl.trim().length >= 2 && body.trim().length >= 4;
  const toggle = t => setTags(s => s.includes(t) ? s.filter(x=>x!==t) : [...s, t]);

  return (
    <ModalShell
      title="새 메모 작성"
      onClose={onClose}
      onSubmit={() => can && onSubmit?.({ ttl:ttl.trim(), body:body.trim(), tags, linked })}
      submitLabel="저장"
      canSubmit={can}
    >
      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        <input value={ttl} onChange={e=>setTtl(e.target.value)} placeholder="제목 · 케이스 한 줄 요약" style={{
          width:'100%', boxSizing:'border-box', height:48, padding:'0 14px',
          borderRadius:12, border:`1px solid ${mdColors.bg.tertiary}`,
          font:'800 16px var(--font-sans)', color:mdColors.fg.primary, outline:0, background:'#fff',
        }}/>

        <textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="환자 정보는 익명화. 진단·처치·결과·배운 점을 자유롭게." style={{
          width:'100%', boxSizing:'border-box', minHeight:140, padding:'12px 14px',
          borderRadius:12, border:`1px solid ${mdColors.bg.tertiary}`,
          font:'500 14px/1.6 var(--font-sans)', color:mdColors.fg.primary, outline:0,
          resize:'none', background:'#fff', fontFamily:'var(--font-sans)',
        }}/>

        <div>
          <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.08em', color:mdColors.fg.tertiary, textTransform:'uppercase', marginBottom:6 }}>태그</div>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {tagOptions.map(t => (
              <button key={t} onClick={()=>toggle(t)} style={{
                padding:'6px 10px', borderRadius:9999, border:0, cursor:'pointer',
                font:'700 11px var(--font-sans)',
                background: tags.includes(t) ? mdColors.brand[100] : mdColors.bg.secondary,
                color: tags.includes(t) ? mdColors.brand[700] : mdColors.fg.secondary,
              }}>#{t}</button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ font:'800 11px var(--font-sans)', letterSpacing:'0.08em', color:mdColors.fg.tertiary, textTransform:'uppercase', marginBottom:6 }}>가이드라인 연결 (선택)</div>
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {guidelines.map(g => (
              <button key={g.id} onClick={()=>setLinked(linked?.id===g.id ? null : g)} style={{
                padding:'10px 12px', borderRadius:10,
                border: linked?.id===g.id ? `2px solid ${mdColors.brand[600]}` : `1px solid ${mdColors.bg.tertiary}`,
                background:'#fff', cursor:'pointer', textAlign:'left',
                display:'flex', alignItems:'center', gap:10,
              }}>
                <MdIcon name="link" size={16} color={linked?.id===g.id ? mdColors.brand[600] : mdColors.fg.tertiary}/>
                <div style={{ flex:1 }}>
                  <div style={{ font:'700 13px var(--font-sans)', color:mdColors.fg.primary }}>{g.ttl}</div>
                  <div style={{ font:'500 11px var(--font-sans)', color:mdColors.fg.tertiary, marginTop:1 }}>{g.soc}</div>
                </div>
                {linked?.id===g.id && <MdIcon name="check" size={16} color={mdColors.brand[600]} stroke={2.4}/>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

window.PostComposeModal = PostComposeModal;
window.NoteComposeModal = NoteComposeModal;
