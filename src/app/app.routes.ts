import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Register } from './register/register';
import { DashboardComponent } from './dashboard.component/dashboard.component';
import { ListRecipe } from './list-recipe/list-recipe';
import { AddRecipe } from './add-recipe/add-recipe';
import { EditRecipe } from './edit-recipe/edit-recipe';
import { ViewRecipe } from './view-recipe/view-recipe';
import { DeleteRecipe } from './delete-recipe/delete-recipe';
import { InventoryList } from './inventory-list/inventory-list';
import { AddInventory } from './add-inventory/add-inventory';
import { EditInventory } from './edit-inventory/edit-inventory';
import { LayoutComponent } from './layout.component/layout.component';
import { ErrorNotFound } from './error-not-found/error-not-found';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },

      //  Chef-only routes
      { path: 'list-recipe', component: ListRecipe, canActivate: [authGuard], data: { roles: ['chef'] } },
      { path: 'add-recipe', component: AddRecipe, canActivate: [authGuard], data: { roles: ['chef'] } },
      { path: 'edit-recipe/:id', component: EditRecipe, canActivate: [authGuard], data: { roles: ['chef'] } },
      { path: 'view-recipe/:id', component: ViewRecipe, canActivate: [authGuard], data: { roles: ['chef'] } },
      { path: 'delete-recipe/:id', component: DeleteRecipe, canActivate: [authGuard], data: { roles: ['chef'] } },

      //  Manager/Admin/Chef routes
      { path: 'inventory-list', component: InventoryList, canActivate: [authGuard], data: { roles: ['manager', 'admin', 'chef'] } },
      { path: 'add-inventory', component: AddInventory, canActivate: [authGuard], data: { roles: ['manager', 'admin', 'chef'] } },
      { path: 'edit-inventory/:id', component: EditInventory, canActivate: [authGuard], data: { roles: ['manager', 'admin', 'chef'] } },
    ]
  },

  // Custom 404 Page
  { path: '404', component: ErrorNotFound },
  { path: '**', redirectTo: '/404' }
];
