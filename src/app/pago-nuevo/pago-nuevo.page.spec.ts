import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PagoNuevoPage } from './pago-nuevo.page';

describe('PagoNuevoPage', () => {
  let component: PagoNuevoPage;
  let fixture: ComponentFixture<PagoNuevoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PagoNuevoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
