import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetdashboardComponent } from './assetdashboard.component';

describe('AssetdashboardComponent', () => {
  let component: AssetdashboardComponent;
  let fixture: ComponentFixture<AssetdashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssetdashboardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssetdashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
