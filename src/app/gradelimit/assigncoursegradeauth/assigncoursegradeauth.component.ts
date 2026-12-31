import { Component, ElementRef, OnInit, OnDestroy } from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import { UserService } from 'src/app/services/user.service';
import { SubscriptionContainer } from 'src/app/shared/subscription-container';
import { alertComponent } from 'src/app/shared/alert/alert.component';
import { HttpParams } from '@angular/common/http';
import { Location} from '@angular/common';
import { ViewChild } from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import { GridReadyEvent, IsRowSelectable, RowNode } from 'ag-grid-community';
import { isNullOrUndefined } from 'util';
import { CoursegradeService } from '../../services/coursegrade.service';
import { ICourseInstructors } from '../../interfaces/i-course-instructors';
import { CustomComboboxComponent } from 'src/app/shared/custom-combobox/custom-combobox.component';
import { MyItem } from 'src/app/interfaces/my-item';
import { AbstractControl, FormBuilder, FormGroup, NgForm, ValidatorFn, Validators } from '@angular/forms';

function customComboValidator(obj:any): ValidatorFn {
  return (control: AbstractControl): { [key: string]: boolean } | null => {
            if(control.value==' '){ return {'id':true}; }
            return null;
    };
}


@Component({
  selector: 'app-assigncoursegradeauth',
  templateUrl: './assigncoursegradeauth.component.html',
  styleUrls: ['./assigncoursegradeauth.component.css']
})
export class AssigncoursegradeauthComponent implements OnInit, OnDestroy {
@ViewChild('agGrid') agGrid: AgGridAngular;
@ViewChild('sessionCombo') sessionCombo:CustomComboboxComponent; 
userid:string = "";
courseCode:string = "";
subs = new SubscriptionContainer();
params = new HttpParams();
spinnerstatus: boolean = false;
currentAuthority:string ="No instructor ";
courseInstructors:ICourseInstructors[] = [];
showGridPanel: boolean = false;
getRowStyle: any;
suppressRowClickSelection: boolean = false;
isRowSelectable!: IsRowSelectable;
cgaform: FormGroup ;
sessioncombolabel: string = "Select Session";
selectedRows:ICourseInstructors[] = [];
sessiondata :MyItem []=[];
sesDt: any ;
showmsg:string="";
sessionStartDate:string="2026-07-01";
sessionEndDate:string="2027-06-30";
defaultColDef = {flex: 1, minWidth: 120, resizable: true, sortable: true, filter: true};

columnDefs = [
    { headerName: 'EmployeeCode', field: 'employeeId', width: 200, checkboxSelection: true },  
    { headerName: 'EmployeeName', field: 'employeeType', width: 200 },  
    //{ headerName: 'GradingAuthority', field: 'authority', width: 200 },  
    { headerName: 'Entity', field: 'ownerEntityName', width: 200 },  
    { headerName: 'Program', field: 'ownerProgramName', width: 200 },
    { headerName: 'Branch', field: 'ownerBranchName',  width: 200 },
    { headerName: 'Specialization', field: 'ownerSpecializationName', width: 150 },
    { headerName: 'Semester', field: 'semester', width: 100 },
    { headerName: 'Sem Start Date', field: 'semesterStartDate', width: 250 },
    { headerName: 'Sem End Date', field: 'semesterEndDate', width: 250 }
  ];

  constructor(private formBuilder: FormBuilder, 
        public dialog: MatDialog,
        private userservice: UserService,
        private courseGradeService: CoursegradeService,
        private elementRef:ElementRef,
        private location:Location) { }

  ngOnInit(): void {
    this.createform();
    this.getsession(); 
    this.params = this.params.set('application','CMS');
  }

  ngOnDestroy(): void {
		this.subs.dispose();
		this.elementRef.nativeElement.remove();	
	}

  get f() {
    return this.cgaform.controls;
  }

  createform(){
    this.cgaform = this.formBuilder.group({            
        sessionDates: [" ", [Validators.required,customComboValidator(this.sesDt)]],
        courseCode: ['', Validators.required]
      });
  }
  onCancel(){
    this.location.back();
    this.subs.dispose();
    this.elementRef.nativeElement.remove();
  }
  getsession(){
      this.courseGradeService.getSessions().subscribe( (res: any) => {  
        let data = JSON.parse(res);
        if(isNullOrUndefined(data)){
          this.userservice.log("Session not available");
          return;
        }
        this.sessiondata=[];
        data.forEach(element => {    
          this.sessiondata.push({id:element.sessionStartDate+":" +element.sessionEndDate,
          label:String(element.sessionStartDate).slice(0,4)+'-'+
          String(element.sessionEndDate).slice(2,4)});
        });  
      }, error=>{  this.userservice.log(error.originalError.message);})
  }

  Onsessionselected(obj:any){
    this.cgaform.get('sessionDates').setValue(obj.id);
    this.sesDt=obj.id; 
    this.sessionStartDate = this.sesDt.substring(0, 10);
    this.sessionEndDate = this.sesDt.substring(11, 21);
    this.currentAuthority = "";
    this.showmsg = "";
    this.showGridPanel = false; 
    this.courseInstructors = [];
    this.selectedRows = [];
  }
  
  onCourseCodeChange(event:any)
  {
    //console.log(event.target.value);
    this.currentAuthority = "";
    this.showmsg = "";
    this.showGridPanel = false;
    this.courseInstructors = [];
    this.selectedRows = [];
    this.cgaform.get('courseCode').setValue(event.target.value);
  } 
  
  onSubmit(userForm: NgForm){
      if (this.cgaform.status!="VALID"){
        this.userservice.log("Input not Valid");
        this.f.courseCode.markAsTouched();
        return;
      }
      this.courseCode = this.f.courseCode.value;
      this.getInstructorCourse();
  }

  getInstructorCourse()
  {
     //console.log("course code", this.courseCode, "st", this.sessionStartDate, "ed", this.sessionEndDate);
      this.params = this.params.set("courseCode", this.courseCode)
                               .set("sessionStartDate", this.sessionStartDate)
                               .set("sessionEndDate", this.sessionEndDate);
      this.spinnerstatus = true;
      this.courseInstructors = [];
      this.selectedRows = [];
      this.courseGradeService.getInstructorCourseList(this.params).subscribe( (res: any) => {
            this.spinnerstatus = false;
            this.courseInstructors = JSON.parse(res);
            //console.log(this.courseInstructors, this.courseInstructors.length);
            let isCore:string="";
            this.currentAuthority = "";
            if(this.courseInstructors[0].courseCode.toString().trim() !=="")
            {
                  for(let i=0; i<this.courseInstructors.length; i++)
                  {
                      if(!isNullOrUndefined(this.courseInstructors[i].authority))
                      {
                        this.currentAuthority = this.courseInstructors[i].authority.toString();
                      }
                      else { this.courseInstructors[i].authority = "";}
                      if(!isNullOrUndefined(this.courseInstructors[i].coreCourse))
                      {
                        isCore=this.courseInstructors[i].coreCourse.toString(); 
                      }
                  }
                  if(isCore !=="0" && this.currentAuthority.length > 0)
                  {
                    const alertmsg:any = "<b>" + this.currentAuthority+"</b> has authority to enter grades for this course code. <br>Authority for Core Course grading cannot be changed";
                    const dialogRef=  this.dialog.open(alertComponent, {data:{title:"Warning",content:alertmsg,ok:true,cancel:false,color:"warn"}});
                    dialogRef.disableClose = true;
                    this.showGridPanel = false;
                    this.courseCode="";
                    this.courseInstructors=[]; 
                    this.selectedRows = [];
                  }
                  else {
                        this.showmsg = "Authority holder : " + this.currentAuthority;
                        //console.log("current authority", this.currentAuthority, this.currentAuthority.length);

                        if(this.currentAuthority.length > 0)
                        {
                            this.getRowStyle = (params: any ) => {
                              if (params.node.data.authority.toString().trim().includes(params.node.data.employeeId.trim())) {
                                return { color : 'red' };
                              }
                              else return { color : 'black'};
                            };
                            this.isRowSelectable = (params: RowNode) => {
                            if (params.data.authority.toString().trim().includes(params.data.employeeId.trim())) {
                                      this.suppressRowClickSelection = true;
                                      return false;
                                    }
                                    else
                                      return true;
                            } 
                        }
                        else {
                          this.showmsg = "No instructor has grade limit authority for this course code.";
                        }
                        this.showGridPanel = true;
                  }
            } else if(this.courseInstructors[0].courseCode.toString().trim() ===""){
                      const dialogRef=  this.dialog.open(alertComponent, {data:{title:"Warning",content:this.courseInstructors[0].authority.toString(),ok:true,cancel:false,color:"warn"}});
                      dialogRef.disableClose = true;
                      this.showGridPanel = false;
            }
        });
  }
  
  OngridReady(parameters:GridReadyEvent){

  }

  onSelectionChange(event: any): void {
    this.selectedRows = event.api.getSelectedRows();
  }
  

  assignAuthority()
  {            
      if (this.selectedRows.length > 0) 
      {
          const selectedRow = this.selectedRows[0];
          const altmsg = this.currentAuthority?.trim()
          ? "Present Authority holder is <b>"+ this.currentAuthority+"</b><br>Do You want to authorise selected Instructor <b>" + selectedRow.employeeType + "</b>?" 
          : "Do you want to authorize selected Instructor <b>" + selectedRow.employeeType + "</b>?" ;
          const dialogRef=  this.dialog.open(alertComponent, {data:{title:"Confirmation",content:altmsg,ok:true,cancel:true,color:"warn"}});
          dialogRef.disableClose = true;
          dialogRef.afterClosed().subscribe(result => {
          if(result){  
              //console.log(selectedRow.courseCode, selectedRow.semesterStartDate, selectedRow.semesterEndDate,selectedRow.employeeId);
              this.params = this.params.set("courseCode", selectedRow.courseCode)
                                  .set("semesterStartDate", selectedRow.semesterStartDate)
                                  .set("semesterEndDate", selectedRow.semesterEndDate)
                                  .set("employeeId", selectedRow.employeeId)
                                  .set("pck", selectedRow.pck)
                                  .set("entityId", selectedRow.entityId);
              this.spinnerstatus = true;
              this.courseGradeService.assignGradeAuthority(this.params).subscribe( (res: any) => {
                  this.spinnerstatus = false;
                  res = JSON.parse(res);
                  let alertmsg = res.resp;
                  const dialogRef=  this.dialog.open(alertComponent, {data:{title:"Information",content:alertmsg,ok:true,cancel:false,color:"warn"}});
                  dialogRef.disableClose = true;  
                  this.getInstructorCourse();
              });
            }else { this.showGridPanel = false }
          }); 
      } /*else {
                const dialogRef=  this.dialog.open(alertComponent, {data:{title:"Warning",content:"Please Select Instuctor",ok:true,cancel:false,color:"warn"}});
                dialogRef.disableClose = true;
                this.showGridPanel = false;
      } */
  }
  
  getCurrentAuthority()
  {
      let alertmsg:string="";
      if(this.currentAuthority == '')
      {
         alertmsg= "No instructor has grade limit authority for this course code";
         const dialogRef=  this.dialog.open(alertComponent, {data:{title:"Warning",content:alertmsg,ok:true,cancel:false,color:"warn"}});
         dialogRef.disableClose = true;
      }else{
              alertmsg= "Present Authority holder is "+ this.currentAuthority ;
              const dialogRef=  this.dialog.open(alertComponent, {data:{title:"Grading Authority",content:alertmsg,ok:true,cancel:false,color:"warn"}});
              dialogRef.disableClose = true;
      }                  
  }

}