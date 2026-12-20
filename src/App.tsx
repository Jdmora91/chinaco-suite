import { useMemo, useState } from 'react'
import {
  AlertTriangle, ArrowDownRight, ArrowUpRight, BarChart3, Bell, BookOpen,
  Boxes, CalendarDays, Check, ChevronDown, ChevronRight, ClipboardList,
  DollarSign, Download, FileText, Gauge, HandCoins, LayoutDashboard, LogOut,
  Menu, Minus, PackageCheck, Plus, Printer, ReceiptText, Search, Settings,
  ShoppingBag, ShoppingCart, Store, Truck, UserRoundCog, UtensilsCrossed,
  WalletCards, X, ChefHat, Users, CircleDollarSign, Banknote, CreditCard,
} from 'lucide-react'

type Role = 'admin' | 'ventas' | 'chef'
type Icon = typeof LayoutDashboard
type CartLine = { id: string; name: string; variant: string; price: number; qty: number }

const colones = (value: number) => `₡${Math.round(value).toLocaleString('es-CR')}`

const products = [
  { id: 'arroz-especial', name: 'Arroz Especial Chinaco', category: 'Arroces', price: 6200, icon: '🍚', desc: 'Todas las carnes, camarón y chorizo chino' },
  { id: 'cantones', name: 'Arroz Cantonés', category: 'Arroces', price: 5200, icon: '🥢', desc: 'El clásico de la casa' },
  { id: 'camaron-arroz', name: 'Camarones con Arroz', category: 'Arroces', price: 7600, icon: '🍤', desc: 'Porción premium de camarones' },
  { id: 'chopsuey-salsa', name: 'Chop Suey en Salsa', category: 'Chop Suey', price: 5600, icon: '🥦', desc: 'Carnes, vegetales y salsa especial' },
  { id: 'chopsuey-seco', name: 'Chop Suey Seco', category: 'Chop Suey', price: 5400, icon: '🍜', desc: 'Fideos, carnes y vegetales rallados' },
  { id: 'casado', name: 'Casado Chino Tradicional', category: 'Combos', price: 6000, icon: '☯️', desc: 'Medio cantonés, medio chop suey y Oro Chinaco' },
  { id: 'box', name: 'Box Chinaco para Compartir', category: 'Combos', price: 12800, icon: '🎁', desc: 'Arroz entero, 6 alitas, 2 salsas y 2 bebidas' },
  { id: 'alitas', name: 'Alitas Crujientes', category: 'Pollo', price: 4900, icon: '🍗', desc: '6 unidades y salsa a elegir' },
  { id: 'pollo', name: 'Pollo Frito Chinaco', category: 'Pollo', price: 4500, icon: '🍗', desc: 'Porción crujiente' },
  { id: 'deditos', name: 'Deditos de Pollo', category: 'Pollo', price: 4300, icon: '🥡', desc: 'Con acompañamiento y salsa' },
  { id: 'popcorn', name: 'Popcorn Chicken', category: 'Pollo', price: 4200, icon: '🍿', desc: 'Bocados crujientes de pechuga' },
  { id: 'papas', name: 'Papas Fritas', category: 'Acompañamientos', price: 1800, icon: '🍟', desc: 'Doradas y crujientes' },
]

const inventory = [
  { name: 'Pechuga de pollo', category: 'Proteínas', stock: 18.4, unit: 'kg', min: 12, cost: 2950, status: 'ok' },
  { name: 'Alitas de pollo', category: 'Proteínas', stock: 7.2, unit: 'kg', min: 10, cost: 2700, status: 'low' },
  { name: 'Arroz', category: 'Secos', stock: 32, unit: 'kg', min: 18, cost: 980, status: 'ok' },
  { name: 'Camarón limpio', category: 'Proteínas', stock: 4.5, unit: 'kg', min: 5, cost: 8400, status: 'low' },
  { name: 'Aceite para freír', category: 'Insumos', stock: 26, unit: 'L', min: 15, cost: 1550, status: 'ok' },
  { name: 'Papas prefritas', category: 'Congelados', stock: 15, unit: 'kg', min: 10, cost: 1650, status: 'ok' },
  { name: 'Repollo', category: 'Vegetales', stock: 6, unit: 'kg', min: 4, cost: 850, status: 'ok' },
  { name: 'Vasos para salsa', category: 'Empaque', stock: 84, unit: 'unid.', min: 100, cost: 42, status: 'low' },
]

const recipes = [
  { name: 'Arroz Especial Chinaco', yield: '10 porciones personales', cost: 2840, sale: 6200, margin: 54, status: 'Lista' },
  { name: 'Casado Chino Tradicional', yield: '1 porción estándar', cost: 2630, sale: 6000, margin: 56, status: 'Lista' },
  { name: 'Alitas Crujientes', yield: '6 unidades', cost: 2175, sale: 4900, margin: 56, status: 'Revisar' },
  { name: 'Oro Chinaco', yield: '1.000 g / 33 porciones', cost: 118, sale: 350, margin: 66, status: 'Lista' },
]

const navByRole: Record<Role, { label: string; icon: Icon }[]> = {
  admin: [
    { label: 'Resumen', icon: LayoutDashboard }, { label: 'Ventas', icon: ShoppingCart },
    { label: 'Caja', icon: WalletCards }, { label: 'Inventario', icon: Boxes },
    { label: 'Compras', icon: ShoppingBag }, { label: 'Proveedores', icon: Truck },
    { label: 'Gastos e inversión', icon: HandCoins }, { label: 'Reportes', icon: BarChart3 },
    { label: 'Equipo', icon: Users },
  ],
  ventas: [
    { label: 'Punto de venta', icon: ShoppingCart }, { label: 'Órdenes', icon: ReceiptText },
    { label: 'Caja', icon: WalletCards },
  ],
  chef: [
    { label: 'Cocina hoy', icon: Gauge }, { label: 'Inventario', icon: Boxes },
    { label: 'Recetas y costos', icon: BookOpen }, { label: 'Solicitudes', icon: ClipboardList },
    { label: 'Proveedores', icon: Truck },
  ],
}

const roleMeta = {
  admin: { title: 'Administrador', desc: 'Control completo del negocio', icon: UserRoundCog, color: 'gold' },
  ventas: { title: 'Ventas', desc: 'Pedidos, cobros y caja', icon: ShoppingCart, color: 'red' },
  chef: { title: 'Chef', desc: 'Producción, inventario y costos', icon: ChefHat, color: 'jade' },
}

function App() {
  const [role, setRole] = useState<Role | null>(null)
  const [page, setPage] = useState('Resumen')
  const [mobileOpen, setMobileOpen] = useState(false)

  if (!role) return <RolePicker onPick={(next) => { setRole(next); setPage(navByRole[next][0].label) }} />

  return (
    <div className="app-shell">
      <Sidebar role={role} page={page} onPage={(p) => { setPage(p); setMobileOpen(false) }} onExit={() => setRole(null)} open={mobileOpen} />
      {mobileOpen && <button className="scrim" aria-label="Cerrar menú" onClick={() => setMobileOpen(false)} />}
      <main className="main-area">
        <Topbar role={role} page={page} onMenu={() => setMobileOpen(true)} />
        <div className="page-wrap">
          {role === 'ventas' ? <SalesArea page={page} /> : role === 'chef' ? <ChefArea page={page} /> : <AdminArea page={page} />}
        </div>
      </main>
    </div>
  )
}

function RolePicker({ onPick }: { onPick: (role: Role) => void }) {
  return (
    <div className="role-screen">
      <div className="role-glow glow-one" /><div className="role-glow glow-two" />
      <section className="role-panel">
        <img src="/brand/chinaco-son-logo.png" className="login-logo" alt="Chinaco-Son" />
        <div className="suite-mark"><span>CHINACO</span> SUITE <em>DEMO</em></div>
        <h1>¿Cómo desea ingresar?</h1>
        <p>Seleccione un perfil para explorar sus herramientas diarias.</p>
        <div className="role-grid">
          {(Object.keys(roleMeta) as Role[]).map((key) => {
            const item = roleMeta[key]; const RoleIcon = item.icon
            return <button key={key} className={`role-card ${item.color}`} onClick={() => onPick(key)}>
              <span className="role-icon"><RoleIcon size={28} /></span>
              <span><strong>{item.title}</strong><small>{item.desc}</small></span><ChevronRight size={20} />
            </button>
          })}
        </div>
        <footer>Demo de planificación · Palmar Norte, Costa Rica</footer>
      </section>
    </div>
  )
}

function Sidebar({ role, page, onPage, onExit, open }: { role: Role; page: string; onPage: (p: string) => void; onExit: () => void; open: boolean }) {
  return <aside className={`sidebar ${open ? 'open' : ''}`}>
    <div className="brand-row"><img src="/brand/chinaco-son-icon.png" alt="" /><div><strong>CHINACO</strong><span>SUITE</span></div><em>DEMO</em></div>
    <div className="location-pill"><Store size={15} /><span><b>Palmar Norte</b><small>Sede principal</small></span><ChevronDown size={14} /></div>
    <nav>
      <p>MENÚ PRINCIPAL</p>
      {navByRole[role].map(({ label, icon: NavIcon }) => <button key={label} className={page === label ? 'active' : ''} onClick={() => onPage(label)}><NavIcon size={19} /><span>{label}</span>{label === 'Inventario' && <i>3</i>}</button>)}
    </nav>
    <div className="sidebar-bottom">
      <button><Settings size={18} /><span>Configuración</span></button>
      <div className="profile-mini"><span>{role === 'chef' ? 'JC' : role === 'ventas' ? 'CV' : 'JM'}</span><div><b>{roleMeta[role].title}</b><small>Sesión de demostración</small></div><button onClick={onExit} title="Cambiar perfil"><LogOut size={17} /></button></div>
    </div>
  </aside>
}

function Topbar({ role, page, onMenu }: { role: Role; page: string; onMenu: () => void }) {
  return <header className="topbar"><button className="mobile-menu" onClick={onMenu}><Menu /></button><div><h2>{page}</h2><span>{roleMeta[role].title} · Domingo, 20 de diciembre</span></div><div className="top-actions"><button className="icon-button"><Search size={19} /></button><button className="icon-button has-dot"><Bell size={19} /></button><span className="open-badge"><i /> Negocio abierto</span></div></header>
}

function PageTitle({ eyebrow, title, copy, action }: { eyebrow?: string; title: string; copy: string; action?: React.ReactNode }) {
  return <div className="page-title"><div>{eyebrow && <span>{eyebrow}</span>}<h1>{title}</h1><p>{copy}</p></div>{action}</div>
}

function StatCard({ label, value, hint, trend, icon: CardIcon, tone = 'default' }: { label: string; value: string; hint: string; trend?: string; icon: Icon; tone?: string }) {
  return <article className={`stat-card ${tone}`}><div className="stat-top"><span>{label}</span><i><CardIcon size={19} /></i></div><strong>{value}</strong><footer>{trend && <b className={trend.startsWith('+') ? 'up' : 'down'}>{trend.startsWith('+') ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{trend}</b>}<span>{hint}</span></footer></article>
}

function AdminArea({ page }: { page: string }) {
  if (page === 'Inventario') return <InventoryPage />
  if (page === 'Proveedores') return <SuppliersPage />
  if (page === 'Gastos e inversión') return <ExpensesPage />
  if (page === 'Reportes') return <ReportsPage />
  if (page === 'Ventas') return <OrdersPage />
  if (page === 'Caja') return <CashPage />
  if (page === 'Compras') return <PurchasesPage />
  if (page === 'Equipo') return <TeamPage />
  return <AdminDashboard />
}

function AdminDashboard() {
  return <>
    <PageTitle eyebrow="BUENAS TARDES" title="Así marcha Chinaco-Son hoy" copy="Una vista clara de ventas, caja e inventario para decidir rápido." action={<button className="primary-button"><Download size={17} /> Cierre del día</button>} />
    <div className="stats-grid">
      <StatCard label="Ventas de hoy" value="₡284.650" hint="vs. domingo anterior" trend="+12,4%" icon={CircleDollarSign} tone="gold" />
      <StatCard label="Órdenes" value="47" hint="Ticket promedio ₡6.056" trend="+5" icon={ReceiptText} />
      <StatCard label="Ganancia estimada" value="₡118.430" hint="Margen estimado 41,6%" trend="+8,1%" icon={BarChart3} tone="jade" />
      <StatCard label="Alertas de inventario" value="3" hint="Requieren atención hoy" icon={AlertTriangle} tone="warning" />
    </div>
    <div className="dashboard-grid">
      <section className="panel chart-panel"><PanelHead title="Ventas de la semana" sub="Ingresos brutos por día" action="Esta semana" /><div className="chart-value"><b>₡1.426.800</b><span><ArrowUpRight size={15} /> 9,2%</span></div><div className="bar-chart">{[42,58,48,72,84,96,68].map((h,i)=><div key={i}><span style={{height:`${h}%`}} className={i===5?'peak':''} /><small>{['L','M','M','J','V','S','D'][i]}</small></div>)}</div></section>
      <section className="panel"><PanelHead title="Productos estrella" sub="Más vendidos hoy" action="Ver menú" /><div className="top-products">{[
        ['01','Casado Chino Tradicional','13 órdenes','₡78.000'],['02','Arroz Especial Chinaco','9 órdenes','₡55.800'],['03','Alitas Crujientes','8 órdenes','₡39.200'],['04','Box Chinaco','5 órdenes','₡64.000']
      ].map(x=><div key={x[0]}><i>{x[0]}</i><span><b>{x[1]}</b><small>{x[2]}</small></span><strong>{x[3]}</strong></div>)}</div></section>
      <section className="panel full"><PanelHead title="Actividad reciente" sub="Movimientos importantes del negocio" action="Ver todo" /><div className="activity-list">{[
        [ShoppingCart,'Nueva venta #1047','₡8.750 · Efectivo','Hace 4 min','green'],
        [PackageCheck,'Ingreso de inventario','18 kg de pechuga · Avícola del Sur','Hace 27 min','gold'],
        [AlertTriangle,'Existencia baja','Alitas de pollo: 7,2 kg','Hace 43 min','red'],
        [HandCoins,'Gasto registrado','Gas LP · ₡28.500','Hace 1 h','blue']
      ].map(([I,t,s,time,c],i)=>{const A=I as Icon;return <div key={i}><i className={String(c)}><A size={18}/></i><span><b>{String(t)}</b><small>{String(s)}</small></span><time>{String(time)}</time></div>})}</div></section>
    </div>
  </>
}

function PanelHead({ title, sub, action }: { title: string; sub?: string; action?: string }) { return <header className="panel-head"><div><h3>{title}</h3>{sub&&<p>{sub}</p>}</div>{action&&<button>{action}<ChevronDown size={14}/></button>}</header> }

function SalesArea({ page }: { page: string }) {
  if (page === 'Órdenes') return <OrdersPage />
  if (page === 'Caja') return <CashPage />
  return <PosPage />
}

function PosPage() {
  const [category, setCategory] = useState('Todos')
  const [cart, setCart] = useState<CartLine[]>([
    { id: 'casado', name: 'Casado Chino Tradicional', variant: 'Estándar · Chop suey en salsa', price: 6000, qty: 1 },
    { id: 'oro', name: 'Oro Chinaco extra', variant: 'Porción 30 g', price: 350, qty: 1 },
  ])
  const [pay, setPay] = useState(false)
  const [received, setReceived] = useState('10000')
  const subtotal = cart.reduce((s,x)=>s+x.price*x.qty,0); const tax = 0; const total = subtotal + tax
  const shown = category === 'Todos' ? products : products.filter(p=>p.category===category)
  const update = (id:string, delta:number) => setCart(c=>c.map(x=>x.id===id?{...x,qty:Math.max(0,x.qty+delta)}:x).filter(x=>x.qty>0))
  const add = (p: typeof products[number]) => setCart(c=>{const hit=c.find(x=>x.id===p.id);return hit?c.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x):[...c,{id:p.id,name:p.name,variant:p.category,price:p.price,qty:1}]})
  return <div className="pos-layout">
    <div className="pos-catalog">
      <PageTitle eyebrow="NUEVA ORDEN" title="Punto de venta" copy="Seleccione productos y personalice la orden." />
      <div className="search-row"><label><Search size={18}/><input placeholder="Buscar producto..." /></label><button><Menu size={18}/> Menú</button></div>
      <div className="category-tabs">{['Todos','Arroces','Chop Suey','Pollo','Combos','Acompañamientos'].map(c=><button className={category===c?'active':''} onClick={()=>setCategory(c)} key={c}>{c}</button>)}</div>
      <div className="product-grid">{shown.map(p=><button className="product-card" key={p.id} onClick={()=>add(p)}><span>{p.icon}</span><div><b>{p.name}</b><small>{p.desc}</small><strong>Desde {colones(p.price)}</strong></div><i><Plus size={16}/></i></button>)}</div>
    </div>
    <aside className="cart-panel">
      <header><div><span>Orden actual</span><b>#1048</b></div><button><X size={18}/></button></header>
      <button className="customer-row"><Users size={18}/><span><b>Cliente mostrador</b><small>Agregar nombre o teléfono</small></span><ChevronRight size={17}/></button>
      <div className="cart-lines">{cart.length===0?<div className="empty-cart"><ShoppingBag/><b>Orden vacía</b><span>Agregue productos desde el menú</span></div>:cart.map(x=><article key={x.id}><div><b>{x.name}</b><small>{x.variant}</small><button>Editar</button></div><strong>{colones(x.price*x.qty)}</strong><footer><button onClick={()=>update(x.id,-1)}><Minus size={14}/></button><span>{x.qty}</span><button onClick={()=>update(x.id,1)}><Plus size={14}/></button></footer></article>)}</div>
      <div className="cart-summary"><div><span>Subtotal</span><b>{colones(subtotal)}</b></div><div><span>Impuestos</span><b>{colones(tax)}</b></div><div className="grand"><span>Total</span><b>{colones(total)}</b></div><button className="charge-button" disabled={!cart.length} onClick={()=>setPay(true)}><Banknote size={20}/> Cobrar {colones(total)}<ChevronRight size={19}/></button></div>
    </aside>
    {pay && <PaymentModal total={total} received={received} setReceived={setReceived} onClose={()=>setPay(false)} onDone={()=>{setPay(false);setCart([])}} />}
  </div>
}

function PaymentModal({ total, received, setReceived, onClose, onDone }: {total:number;received:string;setReceived:(x:string)=>void;onClose:()=>void;onDone:()=>void}) {
  const amount=Number(received)||0; const change=Math.max(0,amount-total)
  return <div className="modal-backdrop"><section className="payment-modal"><header><div><span>FINALIZAR VENTA</span><h2>Total a cobrar</h2></div><button aria-label="Cerrar cobro" onClick={onClose}><X/></button></header><div className="pay-total">{colones(total)}</div><p>Método de pago</p><div className="pay-methods"><button className="active"><Banknote/>Efectivo</button><button><CreditCard/>Tarjeta</button><button><WalletCards/>SINPE</button></div><label className="cash-input"><span>El cliente paga con</span><div><b>₡</b><input value={received} onChange={e=>setReceived(e.target.value.replace(/\D/g,''))} inputMode="numeric" /></div></label><div className="quick-cash">{[total,10000,20000].map(x=><button onClick={()=>setReceived(String(x))} key={x}>{x===total?'Exacto':colones(x)}</button>)}</div><div className="change-row"><span>Vuelto</span><b>{colones(change)}</b></div><button className="confirm-pay" disabled={amount<total} onClick={onDone}><Check/>Confirmar cobro e imprimir tiquete</button><small className="demo-note">Esta acción es simulada y no procesa pagos reales.</small></section></div>
}

function ChefArea({ page }: { page: string }) {
  if (page === 'Inventario') return <InventoryPage />
  if (page === 'Recetas y costos') return <RecipesPage />
  if (page === 'Solicitudes') return <RequestsPage />
  if (page === 'Proveedores') return <SuppliersPage />
  return <ChefDashboard />
}

function ChefDashboard(){return <><PageTitle eyebrow="COCINA · TURNO ACTUAL" title="Todo listo para producir" copy="Prioridades del día, existencias y solicitudes en un solo lugar." action={<button className="primary-button"><Plus size={17}/> Registrar producción</button>}/><div className="stats-grid three"><StatCard label="Órdenes en cocina" value="4" hint="2 nuevas · 2 preparando" icon={ChefHat} tone="gold"/><StatCard label="Porciones vendidas" value="62" hint="Hoy hasta las 4:35 p. m." icon={UtensilsCrossed}/><StatCard label="Productos por reponer" value="3" hint="1 crítico · 2 bajos" icon={AlertTriangle} tone="warning"/></div><div className="dashboard-grid"><section className="panel"><PanelHead title="Preparación sugerida" sub="Basada en existencias y ventas del demo"/><div className="prep-list">{[['Arroz base','18 kg','12 kg listos',68],['Pollo marinado','24 porciones','18 listas',75],['Oro Chinaco','2.000 g','1.100 g listos',55],['Ensalada Chinaco','30 porciones','24 listas',80]].map(x=><div key={String(x[0])}><span><b>{String(x[0])}</b><small>Meta: {String(x[1])}</small></span><strong>{String(x[2])}</strong><div><i style={{width:`${x[3]}%`}}/></div></div>)}</div></section><section className="panel"><PanelHead title="Alertas de cocina" sub="Acciones para el siguiente pedido"/><div className="alert-list"><div className="danger"><AlertTriangle/><span><b>Alitas por debajo del mínimo</b><small>7,2 kg disponibles · mínimo 10 kg</small></span></div><div><ClipboardList/><span><b>Solicitud #SC-018 pendiente</b><small>Camarón limpio y vasos para salsa</small></span></div><div><Check/><span><b>Conteo de arroz completado</b><small>32 kg confirmados hoy</small></span></div></div></section></div></>}

function InventoryPage(){const [query,setQuery]=useState('');const rows=inventory.filter(x=>x.name.toLowerCase().includes(query.toLowerCase()));return <><PageTitle eyebrow="CONTROL DE PRODUCTO" title="Inventario" copy="Existencias en peso o unidades, costos y alertas para reponer a tiempo." action={<div className="button-group"><button className="secondary-button"><Printer size={17}/> Imprimir</button><button className="primary-button"><Plus size={17}/> Registrar movimiento</button></div>}/><div className="stats-grid three"><StatCard label="Valor del inventario" value="₡628.450" hint="Costo registrado" icon={Boxes}/><StatCard label="Productos activos" value="38" hint="8 categorías" icon={PackageCheck} tone="jade"/><StatCard label="Existencia baja" value="3" hint="Preparar solicitud" icon={AlertTriangle} tone="warning"/></div><section className="panel table-panel"><div className="table-tools"><label><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar producto..."/></label><button>Todos los productos <ChevronDown size={15}/></button></div><div className="data-table"><div className="table-row table-head"><span>Producto</span><span>Categoría</span><span>Existencia</span><span>Mínimo</span><span>Costo unitario</span><span>Estado</span></div>{rows.map(x=><div className="table-row" key={x.name}><span><b>{x.name}</b></span><span>{x.category}</span><span><strong>{x.stock} {x.unit}</strong></span><span>{x.min} {x.unit}</span><span>{colones(x.cost)} / {x.unit}</span><span><i className={`status ${x.status}`}>{x.status==='ok'?'Disponible':'Existencia baja'}</i></span></div>)}</div></section></>}

function RecipesPage(){return <><PageTitle eyebrow="ESTANDARIZACIÓN" title="Recetas y costos" copy="Controle porciones, rendimientos e ingredientes para conocer el costo real." action={<button className="primary-button"><Plus size={17}/> Nueva receta</button>}/><div className="recipe-grid">{recipes.map((r,i)=><article className="recipe-card" key={r.name}><header><span>{['🍚','☯️','🍗','🥣'][i]}</span><i className={r.status==='Lista'?'ok':'review'}>{r.status}</i></header><h3>{r.name}</h3><p><UtensilsCrossed size={15}/> Rendimiento: {r.yield}</p><div><span><small>Costo por porción</small><b>{colones(r.cost)}</b></span><span><small>Precio referencial</small><b>{colones(r.sale)}</b></span></div><footer><span>Margen estimado <b>{r.margin}%</b></span><button>Ver receta <ChevronRight size={16}/></button></footer></article>)}</div><section className="panel costing-note"><Gauge/><div><h3>Los precios son datos de demostración</h3><p>Al registrar compras reales, Chinaco Suite recalculará el costo de cada receta según cantidades, rendimientos y precios de proveedor.</p></div></section></>}

function RequestsPage(){return <><PageTitle eyebrow="ABASTECIMIENTO" title="Solicitudes de productos" copy="El chef solicita; administración revisa y convierte en compra." action={<button className="primary-button"><Plus size={17}/> Nueva solicitud</button>}/><section className="panel request-list">{[['SC-018','Camarón limpio, vasos para salsa','Alta','Pendiente','Hoy, 3:42 p. m.'],['SC-017','Alitas de pollo · 15 kg','Alta','Aprobada','Hoy, 10:15 a. m.'],['SC-016','Repollo, zanahoria y cebolla','Normal','Recibida','Ayer, 4:20 p. m.']].map((x,i)=><div key={x[0]}><i className={i===0?'pending':i===1?'approved':'received'}><ClipboardList/></i><span><b>{x[0]} · {x[1]}</b><small>Prioridad {x[2]} · {x[4]}</small></span><em className={String(x[3]).toLowerCase()}>{x[3]}</em><button><ChevronRight/></button></div>)}</section></>}

function OrdersPage(){return <><PageTitle eyebrow="VENTAS" title="Órdenes" copy="Consulte pedidos, formas de pago y estado de entrega." action={<button className="secondary-button"><Printer size={17}/> Imprimir listado</button>}/><section className="panel table-panel"><div className="table-tools"><label><Search size={17}/><input placeholder="Buscar orden..."/></label><button>Hoy <CalendarDays size={15}/></button></div><div className="data-table orders"><div className="table-row table-head"><span>Orden</span><span>Hora</span><span>Productos</span><span>Pago</span><span>Total</span><span>Estado</span></div>{[['#1047','4:31 p. m.','2 productos','Efectivo','₡8.750','Entregada'],['#1046','4:18 p. m.','Box Chinaco','SINPE','₡12.800','Entregada'],['#1045','4:04 p. m.','3 productos','Tarjeta','₡16.400','Entregada'],['#1044','3:47 p. m.','Casado Chino','Efectivo','₡6.000','Entregada']].map(x=><div className="table-row" key={x[0]}>{x.map((v,i)=><span key={i} className={i===5?'status ok':''}>{i===0?<b>{v}</b>:v}</span>)}</div>)}</div></section></>}

function CashPage(){return <><PageTitle eyebrow="CONTROL DE EFECTIVO" title="Caja del día" copy="Apertura, movimientos y cierre en una vista fácil de auditar." action={<button className="primary-button"><Banknote size={17}/> Realizar cierre</button>}/><div className="stats-grid three"><StatCard label="Fondo inicial" value="₡60.000" hint="Abierta a las 10:02 a. m." icon={WalletCards}/><StatCard label="Ventas en efectivo" value="₡164.350" hint="29 transacciones" icon={Banknote} tone="jade"/><StatCard label="Efectivo esperado" value="₡215.850" hint="Incluye 2 salidas" icon={CircleDollarSign} tone="gold"/></div><section className="panel"><PanelHead title="Movimientos de caja" sub="Entradas y salidas registradas hoy"/><div className="cash-moves">{[['Venta #1047','Ingreso','₡8.750','4:31 p. m.'],['Compra urgente · hielo','Salida','-₡3.500','2:12 p. m.'],['Venta #1039','Ingreso','₡12.800','1:54 p. m.'],['Pago proveedor local','Salida','-₡5.000','11:35 a. m.']].map(x=><div key={x[0]}><i className={x[1]==='Ingreso'?'in':'out'}>{x[1]==='Ingreso'?<ArrowUpRight/>:<ArrowDownRight/>}</i><span><b>{x[0]}</b><small>{x[1]} · {x[3]}</small></span><strong>{x[2]}</strong></div>)}</div></section></>}

function SuppliersPage(){return <><PageTitle eyebrow="ABASTECIMIENTO" title="Proveedores" copy="Contactos, condiciones y productos clave sin complicaciones." action={<button className="primary-button"><Plus size={17}/> Nuevo proveedor</button>}/><div className="supplier-grid">{[['Avícola del Sur','Pollo y derivados','Entrega lun., mié. y vie.','8888-2401','Activo'],['Distribuidora Osa','Arroz, aceite y secos','Crédito 15 días','8701-1934','Activo'],['Mariscos del Pacífico','Camarón limpio','Entrega martes y jueves','8312-5076','Activo'],['PepsiCo Distribución','Bebidas y equipo frío','Contrato por definir','800-73774','Revisar']].map((x,i)=><article className="supplier-card" key={x[0]}><header><i>{['AS','DO','MP','PE'][i]}</i><em className={x[4]==='Activo'?'ok':'review'}>{x[4]}</em></header><h3>{x[0]}</h3><p>{x[1]}</p><div><Truck size={16}/>{x[2]}</div><div><Users size={16}/>{x[3]}</div><footer><button>Ver detalles</button><button><ChevronRight/></button></footer></article>)}</div></>}

function ExpensesPage(){return <><PageTitle eyebrow="SALUD FINANCIERA" title="Gastos e inversión" copy="Separe el funcionamiento diario de la inversión inicial." action={<button className="primary-button"><Plus size={17}/> Registrar gasto</button>}/><div className="stats-grid three"><StatCard label="Inversión acumulada" value="₡4.860.000" hint="Equipo, local y marca" icon={Store} tone="gold"/><StatCard label="Gastos operativos" value="₡842.300" hint="Mes en curso" icon={HandCoins}/><StatCard label="Compras de inventario" value="₡1.284.500" hint="Mes en curso" icon={ShoppingBag} tone="jade"/></div><section className="panel table-panel"><PanelHead title="Últimos registros" sub="Clasificación contable operativa del demo"/><div className="data-table expenses"><div className="table-row table-head"><span>Concepto</span><span>Categoría</span><span>Fecha</span><span>Método</span><span>Monto</span></div>{[['Freidora doble','Equipo e inversión','18 dic.','Transferencia','₡785.000'],['Gas LP','Servicios','20 dic.','Efectivo','₡28.500'],['Empaques primera compra','Inventario','19 dic.','Transferencia','₡142.800'],['Diseño de rótulo','Marca','17 dic.','SINPE','₡95.000']].map(x=><div className="table-row" key={x[0]}>{x.map((v,i)=><span key={i}>{i===0?<b>{v}</b>:v}</span>)}</div>)}</div></section></>}

function ReportsPage(){return <><PageTitle eyebrow="LIBROS DEL NEGOCIO" title="Reportes" copy="Resultados diarios, semanales y mensuales listos para revisar o imprimir." action={<button className="primary-button"><Printer size={17}/> Imprimir reporte</button>}/><div className="report-filters"><button className="active">Diario</button><button>Semanal</button><button>Mensual</button><label><CalendarDays size={16}/> 20 diciembre 2026 <ChevronDown size={15}/></label></div><div className="stats-grid"><StatCard label="Ingreso bruto" value="₡284.650" hint="47 órdenes" icon={CircleDollarSign}/><StatCard label="Costo de producto" value="₡104.770" hint="36,8% de ventas" icon={ShoppingBag}/><StatCard label="Gastos operativos" value="₡61.450" hint="Estimación diaria" icon={HandCoins}/><StatCard label="Ganancia estimada" value="₡118.430" hint="41,6% de ventas" icon={BarChart3} tone="jade"/></div><section className="panel report-sheet"><header><div><img src="/brand/chinaco-son-logo.png" alt=""/><span><b>Resumen diario</b><small>20 de diciembre de 2026 · Palmar Norte</small></span></div><em>DEMO</em></header><div className="report-lines">{[['Ventas brutas','₡284.650'],['Descuentos y devoluciones','₡0'],['Ingresos netos','₡284.650'],['Costo estimado de producto','-₡104.770'],['Gastos operativos asignados','-₡61.450'],['Resultado estimado','₡118.430']].map((x,i)=><div className={i===5?'total':''} key={x[0]}><span>{x[0]}</span><b>{x[1]}</b></div>)}</div><footer>Documento de demostración · Los datos no sustituyen contabilidad formal.</footer></section></>}

function PurchasesPage(){return <><PageTitle eyebrow="COMPRAS" title="Órdenes a proveedores" copy="Convierta solicitudes aprobadas en compras controladas." action={<button className="primary-button"><Plus size={17}/> Nueva compra</button>}/><section className="panel request-list">{[['OC-0028','Avícola del Sur','₡86.400','En camino','22 dic.'],['OC-0027','Distribuidora Osa','₡142.650','Recibida','19 dic.'],['OC-0026','Mariscos del Pacífico','₡67.200','Recibida','18 dic.']].map((x,i)=><div key={x[0]}><i className={i===0?'pending':'received'}><ShoppingBag/></i><span><b>{x[0]} · {x[1]}</b><small>Entrega: {x[4]}</small></span><strong>{x[2]}</strong><em className={i===0?'pendiente':'recibida'}>{x[3]}</em><button><ChevronRight/></button></div>)}</section></>}

function TeamPage(){return <><PageTitle eyebrow="PERSONAS" title="Equipo" copy="Perfiles sencillos y permisos que crecerán con el negocio." action={<button className="primary-button"><Plus size={17}/> Agregar persona</button>}/><div className="team-grid">{[['JM','Administrador','Acceso completo','Activo'],['JC','Chef / Jefe de cocina','Cocina, inventario y proveedores','Activo'],['CV','Atención y ventas','Ventas, órdenes y caja','Planificado']].map((x,i)=><article key={x[0]}><i className={i===0?'gold':i===1?'jade':'red'}>{x[0]}</i><div><h3>{x[1]}</h3><p>{x[2]}</p><span>{x[3]}</span></div><button><ChevronRight/></button></article>)}</div></>}

export default App
