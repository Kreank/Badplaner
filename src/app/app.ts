import { Component, computed, signal } from '@angular/core';

type Mood = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  temperature: string;
  image: string;
};
type Choice = { id: string; title: string; text: string; price: number; icon: string };
type ProductInfo = {
  id: string;
  target: 'vanity' | 'shower' | 'fittings' | 'bath' | 'lighting' | 'niche' | 'window' | 'surface';
  category: string;
  name: string;
  claim: string;
  description: string;
  price: string;
  feature: string;
  x: string;
  y: string;
  action: string;
};
type RoomObject = {
  id: string;
  type: string;
  label: string;
  icon: string;
  x: number;
  y: number;
  rotation: number;
  width: number;
  depth: number;
};
type Plan = {
  mood: string;
  room: {
    mode: string;
    shape: string;
    length: number;
    width: number;
    height: number;
    cutoutWidth: number;
    cutoutDepth: number;
    door: string;
    window: boolean;
    sloped: boolean;
    objects: RoomObject[];
  };
  equipment: {
    shower: string;
    showerSize: string;
    bath: boolean;
    bathSize: string;
    vanity: string;
    vanitySize: string;
    toilet: string;
  };
  details: {
    fittings: string;
    tiles: string;
    heating: boolean;
    lighting: boolean;
    storage: boolean;
    mirror: string;
    towelRail: boolean;
    niches: boolean;
    smart: boolean;
  };
  budget: string;
};

const INITIAL_PLAN: Plan = {
  mood: 'quiet',
  room: {
    mode: 'measure',
    shape: 'rectangle',
    length: 3.4,
    width: 2.6,
    height: 2.5,
    cutoutWidth: 1.1,
    cutoutDepth: 1,
    door: 'left',
    window: true,
    sloped: false,
    objects: [
      {
        id: 'door-1',
        type: 'door',
        label: 'Tür',
        icon: '◜',
        x: 25,
        y: 96,
        rotation: 0,
        width: 0.9,
        depth: 0.12,
      },
      {
        id: 'window-1',
        type: 'window',
        label: 'Fenster',
        icon: '═',
        x: 97,
        y: 35,
        rotation: 90,
        width: 1.1,
        depth: 0.12,
      },
      {
        id: 'shower-1',
        type: 'shower',
        label: 'Dusche',
        icon: '⌜',
        x: 22,
        y: 23,
        rotation: 0,
        width: 1.2,
        depth: 1,
      },
      {
        id: 'vanity-1',
        type: 'vanity',
        label: 'Waschtisch',
        icon: '▬',
        x: 62,
        y: 20,
        rotation: 0,
        width: 0.9,
        depth: 0.5,
      },
      {
        id: 'toilet-1',
        type: 'toilet',
        label: 'WC',
        icon: '◒',
        x: 72,
        y: 65,
        rotation: 0,
        width: 0.4,
        depth: 0.58,
      },
    ],
  },
  equipment: {
    shower: 'walkin',
    showerSize: '120x100',
    bath: false,
    bathSize: '170x75',
    vanity: 'single',
    vanitySize: '90x50',
    toilet: 'wall',
  },
  details: {
    fittings: 'black',
    tiles: 'large',
    heating: true,
    lighting: true,
    storage: false,
    mirror: 'light',
    towelRail: false,
    niches: true,
    smart: false,
  },
  budget: 'comfort',
};

@Component({ selector: 'app-root', templateUrl: './app.html', styleUrl: './app.scss' })
export class App {
  readonly steps = ['Gefühl', 'Raum', 'Ausstattung', 'Details', 'Budget', 'Ergebnis'];
  readonly currentStep = signal(0);
  readonly plan = signal<Plan>(structuredClone(INITIAL_PLAN));
  readonly advisorOpen = signal(true);
  readonly saved = signal(false);
  readonly activeProduct = signal<ProductInfo | null>(null);
  readonly draggedObject = signal<string | null>(null);
  readonly selectedObject = signal<string | null>(null);

  readonly moods: Mood[] = [
    {
      id: 'quiet',
      eyebrow: 'Sanft & zeitlos',
      title: 'Stille Natur',
      description: 'Warmer Stein, ruhige Formen und natürliche Hölzer.',
      temperature: 'Warm',
      image: '/assets/bathroom-hero.jpg',
    },
    {
      id: 'hotel',
      eyebrow: 'Klar & charaktervoll',
      title: 'Private Suite',
      description: 'Boutique-Hotel-Ästhetik für jeden einzelnen Morgen.',
      temperature: 'Kontrastreich',
      image: '/assets/bathroom-private-suite.jpg',
    },
    {
      id: 'spa',
      eyebrow: 'Weich & sinnlich',
      title: 'Slow Spa',
      description: 'Ein Rückzugsort, der den Alltag draußen lässt.',
      temperature: 'Entspannend',
      image: '/assets/bathroom-slow-spa.jpg',
    },
    {
      id: 'pure',
      eyebrow: 'Hell & reduziert',
      title: 'Pure Light',
      description: 'Leichtigkeit, klare Linien und viel Raum zum Atmen.',
      temperature: 'Hell',
      image: '/assets/bathroom-pure-light.jpg',
    },
  ];
  readonly productsByMood: Record<string, ProductInfo[]> = {
    quiet: [
      {
        id: 'quiet-vanity',
        target: 'vanity',
        category: 'Waschtisch',
        name: 'Linea Walnut',
        claim: 'Natürlich schwebend',
        description:
          'Fein gemasertes Nussbaumholz und eine fugenlose Steinplatte schaffen Wärme ohne Schwere.',
        price: 'ab 3.400 €',
        feature: 'Nussbaum · 90–140 cm · Soft-Close',
        x: '17%',
        y: '54%',
        action: 'Waschtisch vormerken',
      },
      {
        id: 'quiet-shower',
        target: 'shower',
        category: 'Walk-in-Dusche',
        name: 'Rain Horizon',
        claim: 'Offen und bodengleich',
        description:
          'Rahmenloses Glas, eine eingelassene Ablage und eine großzügige Kopfbrause öffnen den Raum.',
        price: 'ab 7.200 €',
        feature: '120 × 100 cm · Sicherheitsglas',
        x: '52%',
        y: '37%',
        action: 'Dusche vormerken',
      },
      {
        id: 'quiet-bath',
        target: 'bath',
        category: 'Badewanne',
        name: 'Soma Stone',
        claim: 'Der Ruhepol im Raum',
        description:
          'Eine freistehende Mineralgusswanne mit samtig warmer Haptik und ergonomischer Innenform.',
        price: 'ab 6.200 €',
        feature: '170 × 75 cm · Mineralguss',
        x: '80%',
        y: '68%',
        action: 'Wanne vormerken',
      },
      {
        id: 'quiet-surface',
        target: 'surface',
        category: 'Oberfläche',
        name: 'Jura Veil',
        claim: 'Stein mit leiser Struktur',
        description:
          'Großformatige, warme Steinoberflächen reduzieren Fugen und lassen den Raum ruhiger wirken.',
        price: 'ab 145 €/m²',
        feature: '120 × 120 cm · R10',
        x: '61%',
        y: '78%',
        action: 'Oberfläche vormerken',
      },
    ],
    hotel: [
      {
        id: 'hotel-vanity',
        target: 'vanity',
        category: 'Doppelwaschtisch',
        name: 'Noir Console',
        claim: 'Boutique-Hotel für zwei',
        description:
          'Dunkler Naturstein, zwei Aufsatzbecken und integriertes Licht inszenieren den Morgen.',
        price: 'ab 5.700 €',
        feature: '140 cm · Doppelbecken · Echtholz',
        x: '18%',
        y: '59%',
        action: 'Doppelwaschtisch vormerken',
      },
      {
        id: 'hotel-shower',
        target: 'shower',
        category: 'Duschzone',
        name: 'Midnight Rain',
        claim: 'Dramatisch und großzügig',
        description:
          'Geräuchertes Glas und eine deckenmontierte Regenbrause erzeugen eine private Spa-Suite.',
        price: 'ab 8.900 €',
        feature: '140 × 100 cm · Rauchglas',
        x: '52%',
        y: '39%',
        action: 'Dusche vormerken',
      },
      {
        id: 'hotel-light',
        target: 'lighting',
        category: 'Lichtarchitektur',
        name: 'Amber Line',
        claim: 'Licht wird zum Material',
        description:
          'Verdeckte, dimmbare Lichtlinien modellieren Stein und Holz in mehreren Szenen.',
        price: 'ab 1.850 €',
        feature: 'Dimmbar · 3 Szenen · warmweiß',
        x: '71%',
        y: '12%',
        action: 'Lichtkonzept vormerken',
      },
      {
        id: 'hotel-niche',
        target: 'niche',
        category: 'Wandnische',
        name: 'Gallery Niche',
        claim: 'Stauraum als Bühne',
        description:
          'Eine beleuchtete, flächenbündige Nische bringt Pflegeprodukte elegant aus dem Blickfeld.',
        price: 'ab 1.250 €',
        feature: 'Maßanfertigung · indirektes Licht',
        x: '87%',
        y: '55%',
        action: 'Nische vormerken',
      },
    ],
    spa: [
      {
        id: 'spa-basin',
        target: 'vanity',
        category: 'Waschplatz',
        name: 'Kanso Bowl',
        claim: 'Handwerklich und weich',
        description:
          'Ein organisch geformtes Steinbecken auf heller Eiche verbindet japanische Ruhe mit Alltagstauglichkeit.',
        price: 'ab 3.900 €',
        feature: 'Natursteinbecken · 100 cm',
        x: '17%',
        y: '58%',
        action: 'Waschplatz vormerken',
      },
      {
        id: 'spa-rain',
        target: 'shower',
        category: 'Regendusche',
        name: 'Soft Rain',
        claim: 'Wie warmer Sommerregen',
        description:
          'Die extra breite Kopfbrause lässt Wasser besonders weich und gleichmäßig fallen.',
        price: 'ab 7.800 €',
        feature: 'Deckenbrause · 100 × 100 cm',
        x: '42%',
        y: '24%',
        action: 'Regendusche vormerken',
      },
      {
        id: 'spa-pool',
        target: 'bath',
        category: 'Soaking Tub',
        name: 'Still Water',
        claim: 'Tiefer eintauchen',
        description:
          'Die eingelassene Wanne erlaubt eine entspannte, aufrechte Badehaltung mit Blick ins Grüne.',
        price: 'ab 8.400 €',
        feature: 'Sonderanfertigung · 170 × 75 cm',
        x: '81%',
        y: '72%',
        action: 'Soaking Tub vormerken',
      },
      {
        id: 'spa-wall',
        target: 'surface',
        category: 'Wandoberfläche',
        name: 'Soft Clay',
        claim: 'Fugenlose Ruhe',
        description:
          'Mineralischer Kalkputz reflektiert das Tageslicht weich und reguliert das Raumklima.',
        price: 'ab 175 €/m²',
        feature: 'Fugenlos · mineralisch · atmungsaktiv',
        x: '24%',
        y: '27%',
        action: 'Oberfläche vormerken',
      },
    ],
    pure: [
      {
        id: 'pure-vanity',
        target: 'vanity',
        category: 'Waschtisch',
        name: 'Light Frame',
        claim: 'Stauraum ohne Schwere',
        description:
          'Ein heller, schwebender Waschtisch mit grifflosen Fronten hält die Architektur vollkommen ruhig.',
        price: 'ab 3.200 €',
        feature: '120 cm · Eiche hell · grifflos',
        x: '18%',
        y: '57%',
        action: 'Waschtisch vormerken',
      },
      {
        id: 'pure-glass',
        target: 'shower',
        category: 'Duschglas',
        name: 'Clear Wall',
        claim: 'Fast unsichtbar',
        description:
          'Eine einzige rahmenlose Glasscheibe schützt den Raum, ohne Licht oder Blickachsen zu unterbrechen.',
        price: 'ab 5.900 €',
        feature: '120 × 100 cm · 10 mm Glas',
        x: '54%',
        y: '39%',
        action: 'Dusche vormerken',
      },
      {
        id: 'pure-window',
        target: 'window',
        category: 'Tageslicht',
        name: 'Privacy Light',
        claim: 'Hell und trotzdem privat',
        description:
          'Großflächiges satiniertes Glas bringt weiches Tageslicht ins Bad und schützt vor Einblicken.',
        price: 'nach Aufmaß',
        feature: 'Satinato · Wärmeschutzglas',
        x: '81%',
        y: '25%',
        action: 'Fenster vormerken',
      },
      {
        id: 'pure-fittings',
        target: 'fittings',
        category: 'Armatur',
        name: 'Steel Arc',
        claim: 'Präzision in Edelstahl',
        description:
          'Gebürsteter Edelstahl setzt einen kühlen, langlebigen Akzent in der hellen Badwelt.',
        price: 'ab 920 €',
        feature: 'Edelstahl · gebürstet · PVD',
        x: '91%',
        y: '59%',
        action: 'Armatur vormerken',
      },
    ],
  };
  readonly showers: Choice[] = [
    {
      id: 'walkin',
      title: 'Walk-in',
      text: 'Offen, großzügig und bodengleich',
      price: 7200,
      icon: '⌞',
    },
    {
      id: 'cabin',
      title: 'Glaskabine',
      text: 'Kompakt und zuverlässig dicht',
      price: 4900,
      icon: '▱',
    },
    {
      id: 'tub',
      title: 'Dusche & Wanne',
      text: 'Praktische Lösung für kleine Räume',
      price: 3900,
      icon: '⌑',
    },
  ];
  readonly vanities: Choice[] = [
    {
      id: 'compact',
      title: 'Kompakt 60 cm',
      text: 'Für kleine Grundrisse',
      price: 2100,
      icon: '▭',
    },
    {
      id: 'single',
      title: 'Komfort 90 cm',
      text: 'Mehr Fläche und Stauraum',
      price: 3400,
      icon: '▬',
    },
    {
      id: 'double',
      title: 'Doppel 140 cm',
      text: 'Entspannter Start zu zweit',
      price: 5700,
      icon: '═',
    },
  ];

  readonly selectedMood = computed(() => this.moods.find((m) => m.id === this.plan().mood)!);
  readonly activeProducts = computed(() => this.productsByMood[this.plan().mood]);
  readonly area = computed(() => {
    const r = this.plan().room;
    const gross = r.length * r.width;
    return +(r.shape === 'lshape' ? gross - r.cutoutWidth * r.cutoutDepth : gross).toFixed(1);
  });
  readonly lShapeClip = computed(() => {
    const r = this.plan().room;
    const x = ((r.length - r.cutoutWidth) / r.length) * 100;
    const y = (r.cutoutDepth / r.width) * 100;
    return `polygon(0 0, ${x}% 0, ${x}% ${y}%, 100% ${y}%, 100% 100%, 0 100%)`;
  });
  readonly rawPrice = computed(() => {
    const p = this.plan();
    const showerSizeExtra =
      ({ '90x90': 0, '100x90': 450, '100x100': 750, '120x100': 1300 } as Record<string, number>)[
        p.equipment.showerSize
      ] ?? 0;
    const shower =
      (this.showers.find((x) => x.id === p.equipment.shower)?.price ?? 0) + showerSizeExtra;
    const vanitySizeExtra =
      ({ '60x45': 0, '80x48': 650, '100x50': 1350, '140x52': 2800 } as Record<string, number>)[
        p.equipment.vanitySize
      ] ?? 0;
    const vanity =
      (this.vanities.find((x) => x.id === p.equipment.vanity)?.price ?? 0) + vanitySizeExtra;
    const areaWork =
      this.area() *
      (p.details.tiles === 'large' ? 1150 : p.details.tiles === 'natural' ? 1480 : 930);
    const toilet =
      p.equipment.toilet === 'shower' ? 4300 : p.equipment.toilet === 'rimless' ? 1900 : 1250;
    const bathPrice = p.equipment.bath
      ? (({ '160x70': 5400, '170x70': 5800, '170x75': 6200 } as Record<string, number>)[
          p.equipment.bathSize
        ] ?? 6200)
      : 0;
    const extras =
      bathPrice +
      (p.details.heating ? 1750 : 0) +
      (p.details.lighting ? 1450 : 0) +
      (p.details.storage ? 2300 : 0) +
      (p.details.towelRail ? 950 : 0) +
      (p.details.niches ? 1250 : 0) +
      (p.details.smart ? 2100 : 0) +
      (p.details.mirror === 'cabinet'
        ? 1800
        : p.details.mirror === 'light'
          ? 950
          : p.details.mirror === 'simple'
            ? 450
            : 0);
    return 14800 + shower + vanity + toilet + areaWork + extras;
  });
  readonly qualityFactor = computed(() =>
    this.plan().budget === 'smart' ? 0.88 : this.plan().budget === 'signature' ? 1.32 : 1,
  );
  readonly basePrice = computed(
    () => Math.round((this.rawPrice() * this.qualityFactor()) / 500) * 500,
  );
  readonly priceRange = computed(() => ({
    min: Math.round((this.basePrice() * 0.92) / 500) * 500,
    max: Math.round((this.basePrice() * 1.12) / 500) * 500,
  }));
  readonly budgetOptions = computed(() => [
    {
      id: 'smart',
      title: 'Smart geplant',
      range: this.previewRange(0.88),
      text: 'Kluge Lösungen, bewährte Markenqualität',
      material: 'Gute Serienprodukte',
      planning: 'Standardisierte Planung',
    },
    {
      id: 'comfort',
      title: 'Komfort & Design',
      range: this.previewRange(1),
      text: 'Hochwertige Materialien, mehr Individualität',
      material: 'Premium-Marken',
      planning: 'Individuelle Planung',
    },
    {
      id: 'signature',
      title: 'Signature Bad',
      range: this.previewRange(1.32),
      text: 'Maßanfertigung ohne Kompromisse',
      material: 'Manufaktur & Naturstein',
      planning: 'Exklusives Raumkonzept',
    },
  ]);
  readonly roomWarning = computed(() =>
    this.area() < 6 && this.plan().equipment.bath
      ? 'Bei dieser Raumgröße prüfen wir die Bewegungsflächen der Badewanne besonders genau.'
      : 'Die gewählte Ausstattung passt plausibel zu Ihrer Raumgröße.',
  );
  readonly progress = computed(() =>
    Math.round(((this.currentStep() + 1) / this.steps.length) * 100),
  );

  constructor() {
    const stored = localStorage.getItem('raumgefuehl-plan');
    if (stored) {
      try {
        const raw = JSON.parse(stored);
        const defaults = structuredClone(INITIAL_PLAN);
        const legacyObjects =
          raw.room?.objects?.map((item: Partial<RoomObject> & Pick<RoomObject, 'type'>) => ({
            ...this.objectDimensions(item.type),
            ...item,
          })) ?? defaults.room.objects;
        this.plan.set({
          ...defaults,
          ...raw,
          room: { ...defaults.room, ...raw.room, objects: legacyObjects },
          equipment: { ...defaults.equipment, ...raw.equipment },
          details: { ...defaults.details, ...raw.details },
        });
        this.saved.set(true);
      } catch {
        /* ignore invalid draft */
      }
    }
  }

  selectMood(id: string) {
    this.patch({ mood: id });
    this.activeProduct.set(null);
  }
  goTo(step: number) {
    if (step <= this.currentStep() || step === this.currentStep() + 1) this.currentStep.set(step);
  }
  next() {
    this.currentStep.update((s) => Math.min(s + 1, this.steps.length - 1));
    if (!navigator.userAgent.includes('jsdom')) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  back() {
    this.currentStep.update((s) => Math.max(s - 1, 0));
  }
  patch(value: Partial<Plan>) {
    this.plan.update((p) => ({ ...p, ...value }));
    this.saved.set(false);
  }
  patchRoom(value: Partial<Plan['room']>) {
    this.plan.update((p) => ({ ...p, room: { ...p.room, ...value } }));
    this.saved.set(false);
  }
  patchEquipment(value: Partial<Plan['equipment']>) {
    this.plan.update((p) => ({ ...p, equipment: { ...p.equipment, ...value } }));
    this.saved.set(false);
  }
  patchDetails(value: Partial<Plan['details']>) {
    this.plan.update((p) => ({ ...p, details: { ...p.details, ...value } }));
    this.saved.set(false);
  }
  setRoomShape(shape: string) {
    this.patchRoom({ shape });
  }
  addRoomObject(type: string, label: string, icon: string) {
    const count = this.plan().room.objects.filter((item) => item.type === type).length;
    const item: RoomObject = {
      id: `${type}-${Date.now()}`,
      type,
      label: count ? `${label} ${count + 1}` : label,
      icon,
      x: 50,
      y: 50,
      rotation: 0,
      ...this.objectDimensions(type),
    };
    this.patchRoom({ objects: [...this.plan().room.objects, item] });
    this.selectedObject.set(item.id);
  }
  startObjectDrag(event: PointerEvent, id: string) {
    event.preventDefault();
    event.stopPropagation();
    this.draggedObject.set(id);
    this.selectedObject.set(id);
  }
  moveObject(event: PointerEvent) {
    const id = this.draggedObject();
    if (!id) return;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const item = this.plan().room.objects.find((object) => object.id === id)!;
    const halfWidth = this.objectWidthPercent(item) / 2;
    const halfHeight = this.objectHeightPercent(item) / 2;
    let x = Math.max(
      halfWidth,
      Math.min(100 - halfWidth, ((event.clientX - rect.left) / rect.width) * 100),
    );
    let y = Math.max(
      halfHeight,
      Math.min(100 - halfHeight, ((event.clientY - rect.top) / rect.height) * 100),
    );
    const r = this.plan().room;
    const cutX = ((r.length - r.cutoutWidth) / r.length) * 100;
    const cutY = (r.cutoutDepth / r.width) * 100;
    if (r.shape === 'lshape' && x + halfWidth > cutX && y - halfHeight < cutY) x = cutX - halfWidth;
    this.patchRoom({
      objects: this.plan().room.objects.map((item) => (item.id === id ? { ...item, x, y } : item)),
    });
  }
  stopObjectDrag() {
    this.draggedObject.set(null);
  }
  rotateSelected() {
    const id = this.selectedObject();
    this.patchRoom({
      objects: this.plan().room.objects.map((item) =>
        item.id === id ? { ...item, rotation: (item.rotation + 90) % 360 } : item,
      ),
    });
  }
  removeSelected() {
    const id = this.selectedObject();
    this.patchRoom({ objects: this.plan().room.objects.filter((item) => item.id !== id) });
    this.selectedObject.set(null);
  }
  objectDimensions(type: string) {
    const selected: Record<string, { width: number; depth: number } | undefined> = {
      shower: (
        {
          '90x90': { width: 0.9, depth: 0.9 },
          '100x90': { width: 1, depth: 0.9 },
          '100x100': { width: 1, depth: 1 },
          '120x100': { width: 1.2, depth: 1 },
        } as Record<string, { width: number; depth: number }>
      )[this.plan().equipment.showerSize],
      bath: (
        {
          '160x70': { width: 1.6, depth: 0.7 },
          '170x70': { width: 1.7, depth: 0.7 },
          '170x75': { width: 1.7, depth: 0.75 },
        } as Record<string, { width: number; depth: number }>
      )[this.plan().equipment.bathSize],
      vanity: (
        {
          '60x45': { width: 0.6, depth: 0.45 },
          '80x48': { width: 0.8, depth: 0.48 },
          '90x50': { width: 0.9, depth: 0.5 },
          '100x50': { width: 1, depth: 0.5 },
          '140x52': { width: 1.4, depth: 0.52 },
        } as Record<string, { width: number; depth: number }>
      )[this.plan().equipment.vanitySize],
    };
    return (
      selected[type] ??
      (
        {
          toilet: { width: 0.4, depth: 0.58 },
          radiator: { width: 0.6, depth: 0.18 },
          cabinet: { width: 0.6, depth: 0.4 },
          door: { width: 0.9, depth: 0.12 },
          window: { width: 1.1, depth: 0.12 },
        } as Record<string, { width: number; depth: number }>
      )[type] ?? { width: 0.6, depth: 0.6 }
    );
  }
  selectSize(type: 'shower' | 'bath' | 'vanity', value: string, width: number, depth: number) {
    if (type === 'shower') this.patchEquipment({ showerSize: value });
    if (type === 'bath') this.patchEquipment({ bathSize: value, bath: true });
    if (type === 'vanity') this.patchEquipment({ vanitySize: value });
    const first = this.plan().room.objects.find((item) => item.type === type);
    if (first)
      this.patchRoom({
        objects: this.plan().room.objects.map((item) =>
          item.id === first.id ? { ...item, width, depth } : item,
        ),
      });
  }
  objectWidthPercent(item: RoomObject) {
    const rotated = item.rotation % 180 !== 0;
    return ((rotated ? item.depth : item.width) / this.plan().room.length) * 100;
  }
  objectHeightPercent(item: RoomObject) {
    const rotated = item.rotation % 180 !== 0;
    return ((rotated ? item.width : item.depth) / this.plan().room.width) * 100;
  }
  numberValue(event: Event) {
    return Number((event.target as HTMLInputElement).value);
  }
  save() {
    localStorage.setItem('raumgefuehl-plan', JSON.stringify(this.plan()));
    this.saved.set(true);
  }
  selectProduct(product: ProductInfo) {
    if (product.target === 'bath') this.patchEquipment({ bath: true });
    if (product.target === 'shower') this.patchEquipment({ shower: 'walkin' });
    if (product.target === 'vanity')
      this.patchEquipment({ vanity: product.id.includes('hotel') ? 'double' : 'single' });
    if (product.target === 'fittings')
      this.patchDetails({ fittings: product.id.includes('pure') ? 'chrome' : 'black' });
    if (product.target === 'lighting') this.patchDetails({ lighting: true });
    if (product.target === 'niche') this.patchDetails({ niches: true });
    if (product.target === 'surface')
      this.patchDetails({ tiles: product.id.includes('spa') ? 'natural' : 'large' });
    if (product.target === 'window') this.patchRoom({ window: true });
  }
  reset() {
    this.plan.set(structuredClone(INITIAL_PLAN));
    this.currentStep.set(0);
    localStorage.removeItem('raumgefuehl-plan');
  }
  formatPrice(value: number) {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value);
  }
  previewRange(factor: number) {
    const price = this.rawPrice() * factor;
    return `${this.formatPrice(Math.round((price * 0.92) / 500) * 500)} – ${this.formatPrice(Math.round((price * 1.12) / 500) * 500)}`;
  }
}
