/* GuideOne mobile UI kit — atoms */

const colors = {
  brand: { 50:'#E6F4F4', 600:'#0B5C5C', 700:'#084848' },
  accent:{ 50:'#ECFDF5', 100:'#D1FAE5', 500:'#10B981', 600:'#059669', 700:'#047857' },
  bg:    { primary:'#FFFFFF', secondary:'#F2F4F6', tertiary:'#E5E8EB' },
  fg:    { primary:'#191F28', secondary:'#4E5968', tertiary:'#8B95A1' },
  rec:   { I:'#16A34A', IIa:'#84CC16', IIb:'#F59E0B', III:'#DC2626' },
  ins:   { covered:'#16A34A', selective:'#F59E0B', non:'#94A3B8' },
  urg:   { stat:'#DC2626', urgent:'#EA8A1A', callback:'#2563EB', fyi:'#8B95A1' },
  danger:'#DC2626',
};

/* Lucide icon — uses the lucide UMD bundle (window.lucide) for sync rendering */
function Icon({ name, size = 24, stroke = 2, color = 'currentColor', style }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const render = () => {
      const L = window.lucide;
      if (!L || !L.icons) return false;
      const key = name.replace(/(^|-)([a-z])/g, (_,_a,c)=>c.toUpperCase());
      const node = L.icons[key] || L.icons[name];
      if (!node) { el.innerHTML = ''; return true; }
      // node is an array tuple [tag, attrs, children]; use createElement helper if exposed
      if (typeof L.createElement === 'function') {
        el.innerHTML = '';
        el.appendChild(L.createElement(node));
        const svg = el.querySelector('svg');
        if (svg) {
          svg.setAttribute('width', size); svg.setAttribute('height', size);
          svg.setAttribute('stroke-width', stroke);
        }
      } else {
        // Fallback: data-lucide attribute + createIcons
        el.innerHTML = `<i data-lucide="${name}"></i>`;
        L.createIcons({ attrs:{ width:size, height:size, 'stroke-width':stroke }, nameAttr:'data-lucide' });
      }
      return true;
    };
    if (!render()) {
      // wait for UMD load
      const id = setInterval(()=>{ if (render()) clearInterval(id); }, 60);
      return () => clearInterval(id);
    }
  }, [name, size, stroke]);
  return <span ref={ref} style={{ display:'inline-flex', width:size, height:size, color, lineHeight:0, ...style }}/>;
}

/* Pill / chip */
function Pill({ active, children, onClick, color }) {
  const c = color || colors.accent;
  return (
    <button
      onClick={onClick}
      style={{
        height:34, padding:'0 14px', borderRadius:9999,
        border:`1.5px solid ${active ? c[500]||c[600] : colors.bg.tertiary}`,
        background: active ? c[50] : '#fff',
        color: active ? c[700] : colors.fg.secondary,
        font:'600 13px/1 var(--font-sans)',
        cursor:'pointer', whiteSpace:'nowrap',
      }}
    >{children}</button>
  );
}

/* Button — primary */
function PrimaryBtn({ children, onClick, disabled, style }) {
  return (
    <button
      onClick={onClick} disabled={disabled}
      style={{
        height:48, borderRadius:14, border:0, padding:'0 18px',
        background: colors.accent[500], color:'#fff',
        font:'700 15px var(--font-sans)', letterSpacing:'-0.01em',
        boxShadow:'0 1px 2px rgba(15,25,40,.04),0 1px 3px rgba(15,25,40,.06)',
        cursor:'pointer', opacity: disabled ? 0.5 : 1, ...style,
      }}
    >{children}</button>
  );
}

/* Card surface */
function Card({ children, onClick, style }) {
  return (
    <div onClick={onClick} style={{
      background:'#fff', borderRadius:20, padding:16,
      boxShadow:'0 1px 2px rgba(15,25,40,.04),0 1px 3px rgba(15,25,40,.06)',
      cursor: onClick ? 'pointer' : 'default', ...style,
    }}>{children}</div>
  );
}

/* Eyebrow label */
function Eyebrow({ children, color = colors.fg.tertiary }) {
  return <div style={{
    font:'800 10px/1 var(--font-sans)', letterSpacing:'0.18em',
    textTransform:'uppercase', color, marginBottom:6,
  }}>{children}</div>;
}

/* Disclaimer footer (always sticky) */
function DisclaimerFooter() {
  return (
    <div style={{
      position:'absolute', left:0, right:0, bottom:54,
      background:'rgba(255,255,255,.96)', borderTop:`1px solid ${colors.bg.tertiary}`,
      padding:'5px 20px 6px', textAlign:'center', zIndex:10,
    }}>
      <div style={{ font:'500 11px/1.4 var(--font-sans)', color: colors.fg.tertiary }}>
        교육·참고용 · 진료 판단은 의료진의 책임입니다
      </div>
    </div>
  );
}

/* App header — back/title/actions */
function AppHeader({ title, onBack, eyebrow, right }) {
  return (
    <div style={{
      display:'flex', alignItems:'center', gap:8, padding:'14px 16px 8px',
      background:'#fff', position:'relative', zIndex:5,
    }}>
      {onBack ? (
        <button onClick={onBack} style={{
          width:36, height:36, borderRadius:10, border:0, background:'transparent',
          display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer',
          color: colors.fg.primary, marginLeft:-8,
        }}><Icon name="chevron-left" size={24}/></button>
      ) : null}
      <div style={{ flex:1, minWidth:0 }}>
        {eyebrow ? <Eyebrow color={colors.brand[600]}>{eyebrow}</Eyebrow> : null}
        <h1 style={{
          margin:0, font:'800 22px var(--font-sans)', letterSpacing:'-0.025em',
          color: colors.fg.primary, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
        }}>{title}</h1>
      </div>
      {right}
    </div>
  );
}

/* Tab bar */
function TabBar({ active, onChange }) {
  const tabs = [
    { k:'home', icon:'home', label:'홈' },
    { k:'guidelines', icon:'library', label:'가이드라인' },
    { k:'notes', icon:'notebook-pen', label:'메모' },
    { k:'community', icon:'users', label:'커뮤니티' },
    { k:'explore', icon:'compass', label:'발견' },
    { k:'profile', icon:'user-round', label:'내 정보' },
  ];
  return (
    <div style={{
      position:'absolute', left:0, right:0, bottom:0,
      height:54, background:'#fff', borderTop:`1px solid ${colors.bg.tertiary}`,
      display:'flex', justifyContent:'space-around', alignItems:'flex-start',
      padding:'6px 0 6px', zIndex:11,
    }}>
      {tabs.map(t => (
        <button key={t.k} onClick={()=>onChange(t.k)} style={{
          background:'transparent', border:0, cursor:'pointer',
          display:'flex', flexDirection:'column', alignItems:'center', gap:3,
          color: active === t.k ? colors.accent[600] : colors.fg.tertiary,
        }}>
          <Icon name={t.icon} size={22} stroke={active === t.k ? 2.6 : 2}/>
          <span style={{ font:'700 10px var(--font-sans)' }}>{t.label}</span>
        </button>
      ))}
    </div>
  );
}

/* Search bar */
function SearchBar({ value, onChange, onFocus, placeholder='가이드라인·약·점수 검색' }) {
  return (
    <div style={{
      display:'flex', alignItems:'center', gap:8, height:44, padding:'0 14px',
      background: colors.bg.secondary, borderRadius:12,
    }}>
      <Icon name="search" size={18} color={colors.fg.tertiary}/>
      <input
        value={value || ''}
        onChange={e => onChange?.(e.target.value)}
        onFocus={onFocus}
        placeholder={placeholder}
        style={{
          flex:1, border:0, outline:0, background:'transparent',
          font:'500 15px var(--font-sans)', color: colors.fg.primary,
        }}
      />
    </div>
  );
}

window.GO = { colors, Icon, Pill, PrimaryBtn, Card, Eyebrow, DisclaimerFooter, AppHeader, TabBar, SearchBar };
