'use client'

import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowDownRight, ArrowRight, BadgeCheck, Check, ChevronDown, ChevronRight, Clock3,
  Flame, FlaskConical, Gauge, HardHat, Mail, MapPin, Menu, Minus, Moon, PackageCheck,
  Phone, Plus, Radio, Shield, ShieldCheck, Siren, Sun, Truck, Wrench, X,
} from 'lucide-react'
import { useTheme } from './providers'

type ServiceKey = 'maintenance' | 'purchase' | 'hydro'
type ExtinguisherKey = 'PQS ABC' | 'CO2' | 'Agua / Espuma' | 'Agentes Especiales'
type CapacityKey = '4 kg' | '6 kg' | '9-10 kg' | '50 kg Rodante'

const serviceLabels: Record<ServiceKey, string> = {
  maintenance: 'Recarga y mantención',
  purchase: 'Compra de equipos',
  hydro: 'Prueba hidrostática',
}
const serviceBase: Record<ServiceKey, number> = { maintenance: 25000, purchase: 89000, hydro: 35000 }
const typeFactor: Record<ExtinguisherKey, number> = {
  'PQS ABC': 1,
  CO2: 1.35,
  'Agua / Espuma': 1.12,
  'Agentes Especiales': 1.75,
}
const capacityFactor: Record<CapacityKey, number> = {
  '4 kg': 0.85,
  '6 kg': 1,
  '9-10 kg': 1.48,
  '50 kg Rodante': 4.2,
}
const extras = [
  { id: 'signage', label: 'Señalética fotoluminiscente', price: 5000 },
  { id: 'pressure', label: 'Prueba hidrostática certificada', price: 12000 },
  { id: 'installation', label: 'Instalación en sitio', price: 8000 },
] as const
const extinguisherTypes: ExtinguisherKey[] = ['PQS ABC', 'CO2', 'Agua / Espuma', 'Agentes Especiales']
const capacities: CapacityKey[] = ['4 kg', '6 kg', '9-10 kg', '50 kg Rodante']
const faqs = [
  { q: '¿Cada cuánto se debe recargar un extintor?', a: 'La mantención debe realizarse al menos una vez al año y también después de cada uso, aunque el equipo se haya descargado parcialmente. Revisamos presión, sello, manguera y estado general.' },
  { q: '¿Cuánto tiempo tarda el servicio?', a: 'La recarga estándar se completa en 12 a 24 horas hábiles desde el retiro. Coordinamos equipos de respaldo para que tu operación no quede desprotegida.' },
  { q: '¿Cuándo corresponde una prueba hidrostática?', a: 'La frecuencia depende del agente, el cilindro y la norma aplicable. Inspeccionamos la identificación del fabricante y el historial antes de recomendar y certificar la prueba.' },
  { q: '¿Incluyen extintor de respaldo durante la recarga?', a: 'Sí. En servicios programados ofrecemos un equipo de cortesía sujeto a disponibilidad y compatibilidad con el riesgo protegido.' },
]
const services = [
  { icon: PackageCheck, title: 'Comercialización y venta', accent: 'red', text: 'Equipos PQS, CO2 y agentes especiales, además de gabinetes, soportes y señalética certificada.', detail: 'Asesoría para seleccionar el agente adecuado según el tipo de fuego, el espacio y la carga combustible. Entregamos equipos nuevos con ficha técnica, sello de seguridad y orientación de uso.', standards: 'NFPA 10 · NCh 1430 · DS 44' },
  { icon: Wrench, title: 'Recarga y mantenimiento', accent: 'blue', text: 'Retiro coordinado, revisión completa y recarga certificada con equipo de respaldo.', detail: 'Realizamos inspección visual, control de componentes, pesaje, presurización y sellado. Cada equipo vuelve con etiqueta de servicio y trazabilidad digital.', standards: 'NFPA 10 · NCh 2056 · DS 44' },
  { icon: FlaskConical, title: 'Pruebas hidrostáticas', accent: 'amber', text: 'Banco de alta presión para evaluar integridad y vida útil de cilindros.', detail: 'La prueba hidrostática determina la integridad estructural del cilindro. Documentamos presión de ensayo, resultado, identificación del equipo y próxima fecha recomendada.', standards: 'NFPA 10 · DOT · NCh aplicables' },
]
const processSteps = [
  { icon: Truck, title: 'Solicitud y retiro', short: 'Coordinamos el retiro y dejamos un equipo de respaldo.', detail: 'Agendamos la visita en tu horario operativo. Registramos cada unidad por número de serie y tipo de agente; cuando aplica, dejamos un extintor de cortesía mientras trabajamos.' },
  { icon: Gauge, title: 'Inspección y prueba', short: 'Evaluamos presión, cilindro y componentes críticos.', detail: 'Verificamos válvula, manguera, manómetro, corrosión y fecha de fabricación. Si el cilindro requiere prueba hidrostática, confirmamos su aptitud antes de recargar.' },
  { icon: Wrench, title: 'Recarga y certificación', short: 'Recarga precisa, sello y trazabilidad del servicio.', detail: 'Recargamos con agente compatible y controlamos el peso final. Aplicamos sello inviolable y etiqueta con fecha, técnico responsable y registro de mantención.' },
  { icon: BadgeCheck, title: 'Entrega e instalación', short: 'Recibe tus equipos con certificado y código QR.', detail: 'Devolvemos e instalamos los equipos en las ubicaciones acordadas. El QR permite consultar la ficha de servicio y la próxima fecha de revisión.' },
]
const products = [
  { name: 'Extintor PQS ABC', spec: '6 kg · Polvo químico seco', tag: 'Uso multipropósito', type: 'PQS ABC' as ExtinguisherKey, capacity: '6 kg' as CapacityKey, price: '$89.000' },
  { name: 'Extintor CO2', spec: '5 kg · Dióxido de carbono', tag: 'Riesgo eléctrico', type: 'CO2' as ExtinguisherKey, capacity: '6 kg' as CapacityKey, price: '$119.000' },
  { name: 'Agua presurizada', spec: '10 L · Clase A', tag: 'Base agua', type: 'Agua / Espuma' as ExtinguisherKey, capacity: '9-10 kg' as CapacityKey, price: '$98.000' },
  { name: 'Gabinete y señalización', spec: 'Kit mural · Alta visibilidad', tag: 'Instalación disponible', type: 'PQS ABC' as ExtinguisherKey, capacity: '6 kg' as CapacityKey, price: '$45.000' },
]
const money = (amount: number) => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(amount)

export default function Home() {
  const { isDark, toggleTheme } = useTheme()
  const [service, setService] = useState<ServiceKey>('maintenance')
  const [extinguisher, setExtinguisher] = useState<ExtinguisherKey>('PQS ABC')
  const [capacity, setCapacity] = useState<CapacityKey>('6 kg')
  const [quantity, setQuantity] = useState(1)
  const [selectedExtras, setSelectedExtras] = useState<string[]>([])
  const [activeFaq, setActiveFaq] = useState<number | null>(0)
  const [activeStep, setActiveStep] = useState(0)
  const [selectedService, setSelectedService] = useState<(typeof services)[number] | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [formMessage, setFormMessage] = useState('')
  const [contactWhatsAppUrl, setContactWhatsAppUrl] = useState('')

  const quote = useMemo(() => {
    const basePerUnit = Math.round(serviceBase[service] * typeFactor[extinguisher] * capacityFactor[capacity])
    const extrasPerUnit = extras.filter((extra) => selectedExtras.includes(extra.id)).reduce((sum, extra) => sum + extra.price, 0)
    const subtotal = (basePerUnit + extrasPerUnit) * quantity
    const discount = quantity > 10 ? Math.round(subtotal * 0.1) : 0
    const taxable = subtotal - discount
    const tax = Math.round(taxable * 0.19)
    return { basePerUnit, extrasPerUnit, subtotal, discount, tax, total: taxable + tax }
  }, [service, extinguisher, capacity, quantity, selectedExtras])

  const whatsappUrl = useMemo(() => {
    const extraText = extras.filter((extra) => selectedExtras.includes(extra.id)).map((extra) => `${extra.label} (${money(extra.price)} c/u)`).join(', ') || 'Sin adicionales'
    const message = `Hola, quiero cotizar con EXTIN-SAFE:\nServicio: ${serviceLabels[service]}\nEquipo: ${extinguisher} ${capacity}\nCantidad: ${quantity}\nAdicionales: ${extraText}\nSubtotal: ${money(quote.subtotal)}\nDescuento: ${money(quote.discount)}\nIVA: ${money(quote.tax)}\nTotal estimado: ${money(quote.total)}`
    return `https://wa.me/56912345678?text=${encodeURIComponent(message)}`
  }, [service, extinguisher, capacity, quantity, selectedExtras, quote])

  const chooseProduct = (type: ExtinguisherKey, productCapacity: CapacityKey) => {
    setService('purchase')
    setExtinguisher(type)
    setCapacity(productCapacity)
    document.getElementById('cotizador')?.scrollIntoView({ behavior: 'smooth' })
  }

  const submitContact = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const message = [
      'Hola, quiero solicitar una inspección con EXTIN-SAFE.',
      '',
      `Nombre: ${formData.get('name')}`,
      `Empresa: ${formData.get('company') || 'No especificada'}`,
      `Teléfono / WhatsApp: ${formData.get('phone')}`,
      `Servicio de interés: ${formData.get('service')}`,
      `Mensaje: ${formData.get('message') || 'Sin comentarios adicionales.'}`,
    ].join('\n')
    const whatsappUrl = `https://wa.me/56912345678?text=${encodeURIComponent(message)}`
    setContactWhatsAppUrl(whatsappUrl)
    setFormMessage('Solicitud lista. Abre WhatsApp para enviar tu mensaje.')
    event.currentTarget.reset()
  }

  return (
    <main>
      <div className="utility-bar">
        <div className="container utility-inner">
          <a href="tel:+56912345678"><Phone size={13} /> +56 9 1234 5678</a>
          <a href="mailto:contacto@extinsafe.cl"><Mail size={13} /> contacto@extinsafe.cl</a>
          <span className="utility-location"><MapPin size={13} /> Av. Central 1240, Santiago</span>
          <span className="utility-status"><span className="status-dot" /> Taller certificado NFPA · Operativo</span>
        </div>
      </div>

      <header className="site-header">
        <nav className="container nav-inner" aria-label="Navegación principal">
          <a href="#inicio" className="brand" aria-label="EXTIN-SAFE inicio">
            <span className="brand-mark"><Shield size={23} strokeWidth={1.8} /><Flame size={12} className="brand-flame" /></span>
            <span className="brand-copy"><strong>EXTIN<span>SAFE</span></strong><small>SEGURIDAD CONTRA INCENDIOS</small></span>
          </a>
          <div className={`nav-links ${mobileMenuOpen ? 'is-open' : ''}`}>
            {[['Inicio', '#inicio'], ['Servicios', '#servicios'], ['Cotizador', '#cotizador'], ['Pruebas', '#proceso'], ['Certificaciones', '#certificaciones'], ['FAQ', '#faq'], ['Contacto', '#contacto']].map(([label, href]) => (
              <a key={label} href={href} onClick={() => setMobileMenuOpen(false)}>{label}</a>
            ))}
          </div>
          <div className="nav-actions">
            <button className="theme-toggle" onClick={toggleTheme} aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} title={isDark ? 'Modo claro' : 'Modo oscuro'}>
              <Sun size={15} className="sun-icon" /><span className="toggle-knob">{isDark ? <Moon size={12} /> : <Sun size={12} />}</span><Moon size={15} className="moon-icon" />
            </button>
            <a className="button button-whatsapp nav-quote" href="https://wa.me/56912345678?text=Hola%2C%20quiero%20cotizar%20un%20servicio%20con%20EXTIN-SAFE" target="_blank" rel="noreferrer"><Radio size={15} /> WhatsApp cotizar</a>
            <a className="button button-red nav-inspection" href="#contacto"><Siren size={15} /> Inspección express</a>
            <button className="mobile-menu-button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}>{mobileMenuOpen ? <X /> : <Menu />}</button>
          </div>
        </nav>
      </header>

      <section id="inicio" className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> PROTECCIÓN CERTIFICADA · SANTIAGO, CHILE</div>
            <h1>TECNOLOGÍA Y<br /><span>PROTECCIÓN</span><br />CONTRA INCENDIOS<span className="title-dot">.</span></h1>
            <p className="hero-lead">Venta, recarga automatizada y pruebas hidrostáticas de extintores para industrias, comercios y hogares con certificación oficial NFPA.</p>
            <div className="hero-trust">
              <span><Check size={14} /> Certificación digital</span>
              <span><Check size={14} /> Recarga en 12–24 h</span>
              <span><Check size={14} /> Equipo de respaldo</span>
            </div>
            <div className="hero-actions">
              <a href="#cotizador" className="button button-red button-large">Cotizar ahora <ArrowRight size={17} /></a>
              <a href="#proceso" className="button button-outline button-large"><FlaskConical size={16} /> Ver pruebas de presión</a>
            </div>
            <div className="hero-proof"><div className="proof-icon"><ShieldCheck size={19} /></div><div><strong>Respuesta técnica en menos de 15 min</strong><small>Especialistas disponibles 24/7 para emergencias</small></div><ArrowDownRight size={16} className="proof-arrow" /></div>
          </div>
          <div className="hero-visual">
            <div className="hero-image" role="img" aria-label="Extintor de seguridad en un entorno industrial"><div className="image-overlay" /></div>
            <div className="image-label"><span className="live-dot" /> CENTRO TÉCNICO · EN LÍNEA</div>
            <div className="hud-card hud-top"><span className="hud-icon"><Gauge size={17} /></span><span><small>PRESIÓN DE CARGA</small><strong>195 <em>PSI</em></strong></span><span className="hud-ok">NORMAL</span></div>
            <div className="hud-card hud-bottom"><div className="hud-check"><Check size={14} /></div><span><strong>Equipo verificado</strong><small>Certificación digital activa</small></span><BadgeCheck size={19} className="hud-badge" /></div>
            <div className="hero-stamp"><span>ISO</span><strong>NFPA<br />CERTIFIED</strong><small>CONTROL 2025</small></div>
            <div className="visual-index">01 <span>/</span> 04</div>
          </div>
        </div>
      </section>

      <section className="metrics-strip" aria-label="Indicadores de servicio">
        <div className="container metrics-grid">
          {[['20+', 'AÑOS DE EXPERIENCIA'], ['50K+', 'EXTINTORES CERTIFICADOS'], ['100%', 'CUMPLIMIENTO NORMATIVO'], ['24/7', 'ATENCIÓN DE EMERGENCIA']].map(([number, label], index) => (
            <div className="metric" key={label}><span className="metric-index">0{index + 1}</span><strong>{number}</strong><small>{label}</small></div>
          ))}
        </div>
      </section>

      <section className="section quote-section" id="cotizador">
        <div className="container">
          <div className="section-heading quote-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> COTIZACIÓN EN TIEMPO REAL</div><h2>Tu cotización,<br /><span>sin vueltas.</span></h2></div><p>Configura tu servicio. El valor estimado se actualiza al instante y puedes enviarlo directo a nuestro equipo técnico.</p></div>
          <div className="quote-shell">
            <div className="quote-form-panel">
              <div className="quote-panel-top"><span className="step-caption"><span>01</span> CONFIGURA TU SERVICIO</span><span className="secure-label"><ShieldCheck size={14} /> PROCESO SEGURO</span></div>
              <div className="service-tabs" role="tablist" aria-label="Tipo de servicio">
                {(['maintenance', 'purchase', 'hydro'] as ServiceKey[]).map((key) => {
                  const Icon = key === 'maintenance' ? Wrench : key === 'purchase' ? PackageCheck : FlaskConical
                  return <button key={key} role="tab" aria-selected={service === key} className={service === key ? 'service-tab active' : 'service-tab'} onClick={() => setService(key)}><Icon size={16} /><span>{serviceLabels[key]}</span></button>
                })}
              </div>
              <div className="form-block"><div className="field-label"><span>Tipo de agente</span><small>Selecciona una opción</small></div><div className="choice-grid type-grid">
                {extinguisherTypes.map((type, index) => <button key={type} className={`choice-card ${extinguisher === type ? 'selected' : ''}`} onClick={() => setExtinguisher(type)} aria-pressed={extinguisher === type}><span className={`type-indicator type-${index}`}><Flame size={17} /></span><span>{type}</span><span className="radio-dot" /></button>)}
              </div></div>
              <div className="form-block"><div className="field-label"><span>Capacidad del equipo</span><small>Por unidad</small></div><div className="choice-grid capacity-grid">
                {capacities.map((size) => <button key={size} className={`capacity-chip ${capacity === size ? 'selected' : ''}`} onClick={() => setCapacity(size)} aria-pressed={capacity === size}>{size}</button>)}
              </div></div>
              <div className="form-block quantity-row"><div><div className="field-label"><span>Cantidad de equipos</span></div><small className="field-hint">{quantity > 10 ? 'Descuento por volumen aplicado' : 'Más de 10 unidades: 10% de descuento'}</small></div><div className="quantity-control"><button onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label="Disminuir cantidad"><Minus size={15} /></button><output aria-live="polite">{quantity.toString().padStart(2, '0')}</output><button onClick={() => setQuantity((current) => current + 1)} aria-label="Aumentar cantidad"><Plus size={15} /></button></div></div>
              <div className="form-block extras-block"><div className="field-label"><span>Servicios adicionales</span><small>Opcionales</small></div>{extras.map((extra) => <label className="extra-option" key={extra.id}><input type="checkbox" checked={selectedExtras.includes(extra.id)} onChange={(event) => setSelectedExtras((current) => event.target.checked ? [...current, extra.id] : current.filter((id) => id !== extra.id))} /><span className="custom-check"><Check size={12} /></span><span>{extra.label}</span><strong>+{money(extra.price)}</strong></label>)}</div>
            </div>
            <aside className="quote-summary">
              <div className="summary-top"><span className="summary-kicker">RESUMEN ESTIMADO</span><span className="summary-live"><span className="status-dot" /> EN VIVO</span></div>
              <h3>Tu servicio<span>.</span></h3>
              <div className="summary-spec"><div className="summary-equipment"><span className="summary-ext-icon"><Flame size={20} /></span><span><strong>{extinguisher}</strong><small>{capacity} · {serviceLabels[service]}</small></span></div><span className="quantity-tag">× {quantity}</span></div>
              <div className="summary-lines"><div><span>Servicio base</span><strong>{money(quote.basePerUnit)} <small>/ unidad</small></strong></div><div><span>Adicionales</span><strong>{money(quote.extrasPerUnit * quantity)}</strong></div><div><span>Subtotal</span><strong>{money(quote.subtotal)}</strong></div>{quote.discount > 0 && <div className="discount-line"><span>Descuento volumen (10%)</span><strong>−{money(quote.discount)}</strong></div>}<div><span>IVA (19%)</span><strong>{money(quote.tax)}</strong></div></div>
              <div className="summary-total"><span>TOTAL ESTIMADO</span><strong>{money(quote.total)}<small> CLP</small></strong></div>
              <p className="summary-note">Valores referenciales. Confirmaremos disponibilidad y precio final antes de agendar.</p>
              <a className="button button-whatsapp button-full" href={whatsappUrl} target="_blank" rel="noreferrer"><Radio size={16} /> Enviar cotización por WhatsApp <ArrowRight size={16} /></a>
              <div className="summary-secure"><ShieldCheck size={14} /> Atención personalizada · Sin compromiso</div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section services-section" id="servicios">
        <div className="container"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> SOLUCIONES CONTRA INCENDIOS</div><h2>Listos antes<br />de <span>necesitarnos.</span></h2></div><p>Ingeniería, mantención y equipamiento para que cada segundo cuente cuando más importa.</p></div>
          <div className="services-grid">{services.map((item, index) => { const Icon = item.icon; return <article className="service-card" key={item.title}><div className="service-card-head"><span className={`service-icon ${item.accent}`}><Icon size={21} /></span><span className="service-number">0{index + 1} / 03</span></div><h3>{item.title}</h3><p>{item.text}</p><div className="service-foot"><span><Check size={13} /> Servicio trazable</span><button onClick={() => setSelectedService(item)}>Ficha técnica <ArrowRight size={14} /></button></div><span className="card-accent" /></article> })}</div>
        </div>
      </section>

      <section className="process-section" id="proceso"><div className="container process-container"><div className="process-intro"><div className="eyebrow"><span className="eyebrow-line" /> CONTROL DE PUNTA A PUNTA</div><h2>Un proceso.<br /><span>Cero dudas.</span></h2><p>Seguimiento transparente desde el primer contacto hasta la instalación certificada.</p><a href="#contacto" className="text-link">Coordinar servicio <ArrowRight size={15} /></a><div className="process-decoration"><Flame size={100} strokeWidth={0.7} /></div></div><div className="process-steps">{processSteps.map((step, index) => { const Icon = step.icon; return <button key={step.title} onClick={() => setActiveStep(index)} className={`process-step ${activeStep === index ? 'active' : ''}`} aria-expanded={activeStep === index}><span className="step-number">0{index + 1}</span><span className="step-icon"><Icon size={19} /></span><span className="step-content"><strong>{step.title}</strong><small>{activeStep === index ? step.detail : step.short}</small></span><ChevronRight size={17} className="step-chevron" /></button> })}</div></div></section>

      <section className="section catalog-section" id="catalogo"><div className="container"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> EQUIPOS SELECCIONADOS</div><h2>Protección a<br /><span>tu medida.</span></h2></div><a href="#cotizador" className="text-link">Ver opciones de servicio <ArrowRight size={15} /></a></div><div className="catalog-grid">{products.map((product, index) => <article className="product-card" key={product.name}><div className={`product-art product-art-${index}`}><span className="product-tag">{product.tag}</span><span className="product-illustration"><Shield size={52} strokeWidth={1.1} /><Flame size={22} /></span><span className="product-ref">ES-{(index + 101).toString()}</span></div><div className="product-info"><span className="product-category">EQUIPO CERTIFICADO</span><h3>{product.name}</h3><p>{product.spec}</p><div className="product-buy"><strong>{product.price}<small> + IVA</small></strong><button onClick={() => chooseProduct(product.type, product.capacity)} aria-label={`Añadir ${product.name} al cotizador`}><Plus size={17} /> Cotizar</button></div></div></article>)}</div></div></section>

      <section className="cert-section" id="certificaciones"><div className="container cert-inner"><div className="cert-copy"><div className="eyebrow"><span className="eyebrow-line" /> CONFIANZA DOCUMENTADA</div><h2>Normas que<br /><span>se cumplen.</span></h2><p>Cada equipo y cada procedimiento se respalda con estándares reconocidos y documentación verificable.</p></div><div className="cert-grid">{[['NFPA', '10', 'Inspección y mantenimiento'], ['NCh', '1430', 'Normativa nacional'], ['PC', 'OK', 'Protección Civil'], ['ISO', '9001', 'Gestión de calidad'], ['BC', 'CL', 'Colaboración Bomberos']].map(([name, code, label]) => <div className="cert-item" key={name}><span className="cert-mark"><strong>{name}</strong><b>{code}</b></span><small>{label}</small><BadgeCheck size={15} /></div>)}</div></div></section>

      <section className="section faq-section" id="faq"><div className="container faq-layout"><div className="faq-heading"><div className="eyebrow"><span className="eyebrow-line" /> RESPUESTAS CLARAS</div><h2>¿Tienes<br /><span>preguntas?</span></h2><p>Estamos para ayudarte a tomar la decisión correcta.</p><a href="#contacto" className="text-link">Habla con un especialista <ArrowRight size={15} /></a></div><div className="faq-list">{faqs.map((item, index) => <article className={`faq-item ${activeFaq === index ? 'open' : ''}`} key={item.q}><button onClick={() => setActiveFaq((current) => current === index ? null : index)} aria-expanded={activeFaq === index}><span className="faq-index">0{index + 1}</span><strong>{item.q}</strong><span className="faq-toggle">{activeFaq === index ? <Minus size={16} /> : <Plus size={16} />}</span></button>{activeFaq === index && <p>{item.a}</p>}</article>)}</div></div></section>

      <section className="contact-section" id="contacto"><div className="container contact-layout"><div className="contact-copy"><div className="eyebrow"><span className="eyebrow-line" /> HABLEMOS DE PREVENCIÓN</div><h2>Protección<br />que <span>responde.</span></h2><p>Cuéntanos qué necesitas. Un especialista te ayudará a encontrar la solución adecuada.</p><div className="contact-direct"><a href="tel:+56912345678"><span><Phone size={17} /></span><div><small>LÍNEA DE EMERGENCIA 24/7</small><strong>+56 9 1234 5678</strong></div></a><a href="mailto:contacto@extinsafe.cl"><span><Mail size={17} /></span><div><small>CORREO DE SERVICIO</small><strong>contacto@extinsafe.cl</strong></div></a></div><div className="map-panel"><div className="map-grid" /><div className="map-road road-one" /><div className="map-road road-two" /><div className="map-road road-three" /><div className="map-marker"><MapPin size={19} fill="currentColor" /></div><div className="map-label"><strong>EXTIN-SAFE</strong><small>Av. Central 1240, Santiago</small></div><span className="map-north">N <ArrowDownRight size={12} /></span></div><div className="hours-line"><Clock3 size={15} /><span><strong>Taller:</strong> Lun–Vie 08:30–18:00 · Emergencias 24/7</span></div></div>
          <form className="contact-form" onSubmit={submitContact}><div className="form-header"><span className="step-caption"><span>02</span> SOLICITA TU INSPECCIÓN</span><span className="form-required">* Campos requeridos</span></div><label>Nombre completo <span>*</span><input name="name" required placeholder="Tu nombre" autoComplete="name" /></label><label>Empresa<input name="company" placeholder="Nombre de empresa (opcional)" autoComplete="organization" /></label><div className="form-two"><label>Teléfono / WhatsApp <span>*</span><input name="phone" required type="tel" placeholder="+56 9 0000 0000" autoComplete="tel" /></label><label>Servicio de interés <span>*</span><select name="service" required defaultValue=""><option value="" disabled>Selecciona un servicio</option><option>Recarga y mantención</option><option>Compra de equipos</option><option>Pruebas hidrostáticas</option><option>Inspección en sitio</option></select></label></div><label>Mensaje<textarea name="message" rows={3} placeholder="Cuéntanos brevemente qué necesitas..." /></label><button type="submit" className="button button-red button-large form-submit">Enviar solicitud <ArrowRight size={17} /></button>{formMessage && <p className="form-success" role="status"><Check size={16} /><span>{formMessage}</span><a className="contact-whatsapp-link" href={contactWhatsAppUrl} target="_blank" rel="noreferrer">Abrir WhatsApp <ArrowRight size={14} /></a></p>}<small className="privacy-note"><ShieldCheck size={13} /> Tus datos se usan únicamente para atender esta solicitud.</small></form></div></section>

      <footer className="site-footer"><div className="container"><div className="footer-main"><a href="#inicio" className="brand footer-brand"><span className="brand-mark"><Shield size={23} strokeWidth={1.8} /><Flame size={12} className="brand-flame" /></span><span className="brand-copy"><strong>EXTIN<span>SAFE</span></strong><small>SEGURIDAD CONTRA INCENDIOS</small></span></a><p>Prevención real. Protección certificada.<br />Tu seguridad, nuestro estándar.</p><div className="footer-links"><div><strong>SERVICIOS</strong><a href="#servicios">Recarga y mantención</a><a href="#catalogo">Venta de equipos</a><a href="#proceso">Pruebas hidrostáticas</a></div><div><strong>EMPRESA</strong><a href="#certificaciones">Certificaciones</a><a href="#faq">Preguntas frecuentes</a><a href="#contacto">Contacto</a></div><div><strong>CONTACTO</strong><a href="tel:+56912345678">+56 9 1234 5678</a><a href="mailto:contacto@extinsafe.cl">contacto@extinsafe.cl</a><span>Av. Central 1240, Santiago</span></div></div></div><div className="footer-bottom"><span>© 2025 EXTIN-SAFE. Todos los derechos reservados.</span><span><BadgeCheck size={14} /> TALLER CERTIFICADO · NFPA 10</span><a href="#inicio">Volver arriba ↑</a></div></div></footer>

      {selectedService && <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSelectedService(null) }}><section className="service-modal" role="dialog" aria-modal="true" aria-labelledby="service-modal-title"><button className="modal-close" onClick={() => setSelectedService(null)} aria-label="Cerrar ficha técnica"><X size={19} /></button><span className={`service-icon ${selectedService.accent}`}><selectedService.icon size={22} /></span><span className="modal-kicker">FICHA TÉCNICA · EXTIN-SAFE</span><h2 id="service-modal-title">{selectedService.title}</h2><p>{selectedService.detail}</p><div className="modal-standard"><ShieldCheck size={17} /><span><small>NORMAS Y ESTÁNDARES</small><strong>{selectedService.standards}</strong></span></div><a href="#contacto" onClick={() => setSelectedService(null)} className="button button-red">Solicitar este servicio <ArrowRight size={16} /></a></section></div>}
    </main>
  )
}
