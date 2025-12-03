import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListRecipe } from './list-recipe';

describe('ListRecipe', () => {
  let component: ListRecipe;
  let fixture: ComponentFixture<ListRecipe>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListRecipe]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListRecipe);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
