import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FlyerMilesComponent } from './flyer-miles.component';

describe('FlyerMilesComponent', () => {
  let component: FlyerMilesComponent;
  let fixture: ComponentFixture<FlyerMilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlyerMilesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FlyerMilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
