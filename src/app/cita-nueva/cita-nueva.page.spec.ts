import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CitaNuevaPage } from './cita-nueva.page';

describe('CitaNuevaPage', () => {
  let component: CitaNuevaPage;
  let fixture: ComponentFixture<CitaNuevaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CitaNuevaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
