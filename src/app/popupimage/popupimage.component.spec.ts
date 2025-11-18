import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupimageComponent } from './popupimage.component';

describe('PopupimageComponent', () => {
  let component: PopupimageComponent;
  let fixture: ComponentFixture<PopupimageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PopupimageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PopupimageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
