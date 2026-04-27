const foundations = [
  {
    num: 'F · 01',
    title: 'Audit des écrans',
    desc: "9 frictions identifiées sur les 5 écrans existants, 4 propositions de redesign avant/après, plan d'action priorisé.",
    cta: "OUVRIR L'AUDIT →",
  },
  {
    num: 'F · 02',
    title: 'Palette v2',
    desc: "Rééquilibrage indigo / violet / menthe, ajout de l'ambre pour les alertes budget, tokens clarifiés pour les rôles.",
    cta: 'OUVRIR LA PALETTE →',
  },
  {
    num: 'F · 03',
    title: 'Typographie éditoriale',
    desc: 'Pairing Fraunces (narratif) + Inter (UI) + JetBrains Mono (chiffres). Trois options explorées, A retenue.',
    cta: 'OUVRIR LA TYPO →',
  },
]

interface Deliverable {
  num: string
  label: string
  phase: 'P1 · MVP' | 'P2 · COMPL.'
  screens: string
  titleLine1: string
  titleEm: string
  titleEnd?: string
  desc: string
  tags: string[]
}

const p1Deliverables: Deliverable[] = [
  {
    num: '01', label: 'AUTH', phase: 'P1 · MVP', screens: '5 écrans',
    titleLine1: 'Arriver dans', titleEm: 'la quête',
    desc: 'Splash, bienvenue, sign-up, login, récupération. La première impression — indigo profond, promesse éditoriale claire, flow minimal.',
    tags: ['Splash', 'Bienvenue', 'Sign-up', 'Login', 'Reset'],
  },
  {
    num: '02', label: 'ONB.', phase: 'P1 · MVP', screens: '5 écrans',
    titleLine1: 'Configurer', titleEm: 'son trésor',
    desc: "Les 5 étapes d'onboarding : revenus, charges fixes, catégories, premier objectif, confirmation. Progression visible à chaque écran.",
    tags: ['Étape 1–5', 'Charges', 'Catégories', 'Premier but'],
  },
  {
    num: '03', label: 'CÉLÉB.', phase: 'P1 · MVP', screens: '3 écrans',
    titleLine1: 'Les moments', titleEm: 'récompense', titleEnd: 'de',
    desc: "Level-up, badge débloqué, confirmation de dépense avec XP. Les 3 instants-clés où BudgetQuest devient une app qu'on aime ouvrir.",
    tags: ['Level up', 'Badge', 'XP gagné'],
  },
  {
    num: '04', label: 'PROFIL', phase: 'P1 · MVP', screens: '2 écrans',
    titleLine1: 'Mon identité,', titleEm: 'mes traces',
    desc: 'Profil joueur avec stats, badges, rangs. Liste complète des transactions avec filtres, recherche, groupage chronologique.',
    tags: ['Profil', 'Transactions', 'Filtres'],
  },
]

const p2Deliverables: Deliverable[] = [
  {
    num: '05', label: 'ÉPARGNE', phase: 'P2 · COMPL.', screens: '6 écrans',
    titleLine1: 'Objectifs', titleEm: 'états vides', titleEnd: '&',
    desc: 'Parcours d\'épargne complet (liste, création, détail) + 3 empty states critiques : dashboard jour 1, stats jeunes, retour après absence.',
    tags: ['Mes trésors', 'Nouveau but', 'Détail', '+3 empty'],
  },
  {
    num: '06', label: 'P2', phase: 'P2 · COMPL.', screens: '6 écrans',
    titleLine1: 'Derniers', titleEm: 'compléments',
    desc: 'Détails catégorie & transaction, paramètres complets, notifications, mini-leçon interactive (moteur éducatif), édition du budget.',
    tags: ['Catégorie', 'Transaction', 'Settings', 'Notif', 'Leçon', 'Budget'],
  },
]

const roadmap = [
  { status: '✓ LIVRÉ', title: 'Fondations', done: true, items: ['Audit & frictions', 'Palette v2 (oklch)', 'Système typo Fraunces'] },
  { status: '✓ LIVRÉ', title: 'V1 complète', done: true, items: ['24 écrans finalisés', 'Auth + onboarding', 'Gamification noyau'] },
  { status: '◆ PROCHAINES ÉTAPES', title: 'V1.1 — Liaisons', done: false, items: ['Connexion bancaire', 'Catégorisation auto', 'Import CSV'] },
  { status: '◇ EXPLORATIONS', title: 'V2 — Social', done: false, items: ['Défis entre amis', 'Guildes & équipes', 'Coach IA premium'] },
]

function SectionHeader({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="flex items-baseline gap-4 mt-[60px] mb-6">
      <span className="font-mono text-[11px] text-secondary tracking-[0.2em] font-semibold">{kicker}</span>
      <h2 className="font-headline text-[32px] tracking-[-0.025em] text-primary font-semibold">{title}</h2>
      <div className="flex-1 h-px bg-primary/10" />
    </div>
  )
}

function DeliverableCard({ d }: { d: Deliverable }) {
  return (
    <a href="#" className="bg-surface rounded-[22px] p-7 border border-primary/5 hover:-translate-y-[3px]
      hover:shadow-[0_20px_50px_-20px_rgba(17,0,115,0.25)] hover:border-secondary transition-all
      grid grid-cols-[90px_1fr] gap-5 items-start no-underline text-inherit">
      <div className="bg-gradient-to-br from-primary to-secondary text-white rounded-[18px] p-4
        aspect-square flex flex-col justify-center items-center relative overflow-hidden">
        <div className="absolute -top-2.5 -right-2.5 w-10 h-10 bg-tertiary-fixed/30 rounded-full" />
        <div className="font-headline font-bold text-[40px] tracking-[-0.03em] leading-none relative z-10">
          {d.num}
        </div>
        <div className="font-mono text-[8px] text-tertiary-fixed tracking-[0.18em] mt-1 relative z-10">
          {d.label}
        </div>
      </div>
      <div>
        <div className="font-mono text-[10px] text-on-surface-variant/80 tracking-[0.14em] font-bold
          uppercase flex gap-2.5 items-center">
          <span className={`px-2 py-[3px] rounded-md text-[9px] ${
            d.phase === 'P1 · MVP'
              ? 'bg-tertiary-fixed text-tertiary'
              : 'bg-surface-container text-secondary'
          }`}>
            {d.phase}
          </span>
          <span>{d.screens}</span>
        </div>
        <h3 className="font-headline text-[26px] text-primary tracking-[-0.025em] leading-[1.1] font-semibold mt-2">
          {d.titleLine1}<br />
          {d.titleEnd && <>{d.titleEnd} </>}
          <em className="text-secondary italic font-medium">{d.titleEm}</em>
        </h3>
        <p className="text-[13.5px] text-on-surface-variant leading-[1.55] mt-2">{d.desc}</p>
        <div className="flex flex-wrap gap-1.5 mt-3.5">
          {d.tags.map(t => (
            <span key={t} className="bg-surface-container-low text-primary px-2.5 py-1 rounded-[7px]
              text-[11px] font-semibold">
              {t}
            </span>
          ))}
        </div>
        <div className="font-mono text-[10.5px] text-secondary tracking-[0.16em] font-bold mt-4
          flex items-center gap-1.5">
          OUVRIR LA LIVRAISON →
        </div>
      </div>
    </a>
  )
}

export default function DesignIndexPage() {
  return (
    <div className="bg-background min-h-screen" style={{ padding: '60px 40px 80px' }}>
      <div className="max-w-[1280px] mx-auto">
        {/* Hero */}
        <section
          className="relative overflow-hidden rounded-[24px] text-white mb-12"
          style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
            padding: '48px 56px',
          }}
        >
          <div
            className="absolute -top-20 -right-20 w-80 h-80 rounded-full"
            style={{ background: 'var(--color-tertiary-fixed)', opacity: 0.12 }}
          />
          <div
            className="absolute -left-5 font-headline font-bold italic leading-none pointer-events-none"
            style={{
              bottom: '-60px',
              fontSize: '340px',
              color: 'rgba(255,255,255,0.05)',
              letterSpacing: '-0.05em',
            }}
          >
            BQ
          </div>

          <div className="relative z-10">
            <div className="font-mono text-[11px] tracking-[0.22em] uppercase flex gap-5 mb-7"
              style={{ color: 'var(--color-tertiary-fixed)' }}>
              <span>BudgetQuest</span>
              <span className="opacity-40">·</span>
              <span>V1 — Juin 2026</span>
              <span className="opacity-40">·</span>
              <span>6 livraisons · 24 écrans</span>
            </div>
            <h1 className="font-headline font-bold text-white leading-none"
              style={{ fontSize: '72px', letterSpacing: '-0.035em' }}>
              L'app complète,<br />
              livrée <em className="italic font-medium" style={{ color: 'var(--color-tertiary-fixed)' }}>en 6 chapitres</em>.
            </h1>
            <p className="text-white/80 text-[17px] max-w-[620px] mt-[22px] leading-[1.55]">
              De l'audit des 5 écrans de référence à la V1 complète : un parcours de design
              structuré en fondations (palette + typo + système) puis déclinaison en écrans
              prêts à produire.
            </p>

            <div className="grid grid-cols-4 gap-4 mt-9">
              {[
                { n: '3', l: 'Fondations' },
                { n: '6', l: 'Livraisons' },
                { n: '24', l: 'Écrans finalisés' },
                { n: '100%', l: 'Cohérence DS' },
              ].map(s => (
                <div key={s.l} className="rounded-2xl p-4 backdrop-blur-md border border-white/10"
                  style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <div className="font-headline font-semibold text-[36px] leading-none tracking-[-0.03em]"
                    style={{ color: 'var(--color-tertiary-fixed)' }}>
                    {s.n}
                  </div>
                  <div className="font-mono text-[10px] text-white/70 tracking-[0.14em] uppercase mt-2">
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Foundations */}
        <SectionHeader kicker="◆ FONDATIONS" title="Les 3 explorations système" />
        <div className="grid grid-cols-3 gap-[18px]">
          {foundations.map(f => (
            <a key={f.num} href="#" className="bg-surface rounded-[18px] p-[22px] border border-primary/5
              hover:-translate-y-[3px] hover:shadow-[0_16px_40px_-16px_rgba(17,0,115,0.22)]
              hover:border-secondary transition-all flex flex-col gap-2.5 no-underline text-inherit">
              <div className="font-mono text-[10px] text-on-surface-variant/70 tracking-[0.16em] font-bold">
                {f.num}
              </div>
              <h3 className="font-headline text-[20px] text-primary tracking-[-0.02em] font-semibold">
                {f.title}
              </h3>
              <p className="text-[13px] text-on-surface-variant leading-[1.55]">{f.desc}</p>
              <div className="font-mono text-[10px] text-secondary tracking-[0.14em] font-bold
                mt-auto pt-2.5">
                {f.cta}
              </div>
            </a>
          ))}
        </div>

        {/* P1 */}
        <SectionHeader kicker="◈ LIVRAISONS P1 — MVP" title="Le parcours essentiel" />
        <div className="grid grid-cols-2 gap-5">
          {p1Deliverables.map(d => <DeliverableCard key={d.num} d={d} />)}
        </div>

        {/* P2 */}
        <SectionHeader kicker="◇ LIVRAISONS P2 — FINALISATION" title="Les compléments V1" />
        <div className="grid grid-cols-2 gap-5">
          {p2Deliverables.map(d => <DeliverableCard key={d.num} d={d} />)}
        </div>

        {/* Roadmap */}
        <div className="bg-surface rounded-[22px] p-8 mt-[60px] border border-primary/5">
          <h3 className="font-headline text-[26px] text-primary tracking-[-0.02em] font-semibold">
            Roadmap <em className="italic font-medium text-secondary">au-delà de la V1</em>
          </h3>
          <p className="text-[13px] text-on-surface-variant mt-1">
            Ce qui est livré, et les pistes à explorer ensuite.
          </p>
          <div className="grid grid-cols-4 gap-[18px] mt-[22px]">
            {roadmap.map(col => (
              <div key={col.title} className={`rounded-2xl p-[18px] ${
                col.done ? 'text-white' : 'bg-surface-container-low'
              }`} style={col.done ? {
                background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
              } : undefined}>
                <div className={`font-mono text-[9px] tracking-[0.18em] font-bold uppercase ${
                  col.done ? '' : 'text-on-surface-variant/70'
                }`} style={col.done ? { color: 'var(--color-tertiary-fixed)' } : undefined}>
                  {col.status}
                </div>
                <h4 className={`font-headline text-base tracking-[-0.015em] font-semibold mt-1.5 mb-2.5 ${
                  col.done ? 'text-white' : 'text-primary'
                }`}>
                  {col.title}
                </h4>
                <ul className="flex flex-col gap-1 list-none p-0 m-0">
                  {col.items.map(item => (
                    <li key={item}
                      className={`text-[11.5px] pl-3 relative ${col.done ? 'text-white' : 'text-on-surface-variant'}`}
                    >
                      <span className="absolute left-0 font-bold"
                        style={{ color: col.done ? 'var(--color-tertiary-fixed)' : 'var(--color-secondary)' }}>
                        ›
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <footer className="text-center mt-[60px] pt-[30px] border-t border-primary/10">
          <p className="font-mono text-[10px] text-on-surface-variant/70 tracking-[0.18em] uppercase">
            BudgetQuest · Design System Kinetic Atelier · Juin 2026
          </p>
        </footer>
      </div>
    </div>
  )
}
