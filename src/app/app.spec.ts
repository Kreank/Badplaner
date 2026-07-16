import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should start with the natural mood selected', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance.selectedMood().title).toBe('Stille Natur');
  });

  it('should change the selected mood', () => {
    const fixture = TestBed.createComponent(App);
    fixture.componentInstance.selectMood('spa');
    expect(fixture.componentInstance.selectedMood().title).toBe('Slow Spa');
  });

  it('should calculate area and update the estimate', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const previous = app.basePrice();
    app.patchRoom({ length: 4, width: 3 });
    expect(app.area()).toBe(12);
    expect(app.basePrice()).toBeGreaterThan(previous);
  });

  it('should navigate through the planner without exceeding the last step', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    for (let i = 0; i < 10; i++) app.next();
    expect(app.currentStep()).toBe(5);
  });

  it('should persist and restore a draft', () => {
    const first = TestBed.createComponent(App).componentInstance;
    first.patchEquipment({ bath: true });
    first.save();
    const restored = TestBed.createComponent(App).componentInstance;
    expect(restored.plan().equipment.bath).toBe(true);
  });

  it('should carry a discovered product into the configuration', () => {
    const app = TestBed.createComponent(App).componentInstance;
    const bath = app.activeProducts().find((product) => product.target === 'bath')!;
    app.selectProduct(bath);
    expect(app.plan().equipment.bath).toBe(true);
    expect(app.basePrice()).toBeGreaterThan(0);
  });

  it('should apply visibly different budget quality factors', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.patch({ budget: 'smart' });
    const smart = app.basePrice();
    app.patch({ budget: 'signature' });
    expect(app.basePrice()).toBeGreaterThan(smart * 1.4);
  });

  it('should add scale-aware room objects and rotate them', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.addRoomObject('bath', 'Wanne', '◡');
    const bath = app.plan().room.objects.at(-1)!;
    expect(bath.width).toBe(1.7);
    expect(bath.depth).toBe(0.75);
    app.rotateSelected();
    expect(app.plan().room.objects.at(-1)!.rotation).toBe(90);
  });

  it('should calculate an L-shaped room from both cutout dimensions', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.patchRoom({ shape: 'lshape', length: 4, width: 3, cutoutWidth: 1.2, cutoutDepth: 1 });
    expect(app.area()).toBe(10.8);
    expect(app.lShapeClip()).toContain('70%');
  });

  it('should update a placed pictogram to the selected real product size', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.selectSize('shower', '90x90', 0.9, 0.9);
    const shower = app.plan().room.objects.find((item) => item.type === 'shower')!;
    expect(shower.width).toBe(0.9);
    expect(shower.depth).toBe(0.9);
  });

  it('should expose different discoveries for every bathroom world', () => {
    const app = TestBed.createComponent(App).componentInstance;
    const quietIds = app.activeProducts().map((item) => item.id);
    app.selectMood('hotel');
    expect(app.activeProducts().map((item) => item.id)).not.toEqual(quietIds);
  });
});
