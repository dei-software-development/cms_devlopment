import { NgModule } from '@angular/core';
 
import {SharedModule} from   '../shared/shared.module'
import { CoursegradelimitComponent } from './coursegradelimit/coursegradelimit.component';
import { GradelimitRoutingModule } from './gradelimit-routing.module';
import { AssigncoursegradeauthComponent } from './assigncoursegradeauth/assigncoursegradeauth.component';



@NgModule({
  declarations: [CoursegradelimitComponent, AssigncoursegradeauthComponent],
  imports: [
    SharedModule,
    
    GradelimitRoutingModule,
  ]
})
export class GradelimitModule { }
