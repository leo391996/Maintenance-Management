import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Make1Component } from './make1.component';

describe('Make1Component', () => {
  let component: Make1Component;
  let fixture: ComponentFixture<Make1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Make1Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Make1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
