import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CoursegradeService {

  url:string="";
  constructor(private httpclient:HttpClient) 
  {
      this.url=environment.url;
  }

  getSessions(){
      var myurl = this.url+'/gradeLimitAuthority/getSessionsAng.htm';
      let headers: HttpHeaders= new HttpHeaders();
      headers=headers.set('format', 'format');// format the response data from xml to json
      return  this.httpclient.get(myurl,{headers,responseType: 'text'});
  }
  
  getInstructorCourseList(params:HttpParams){
      var myurl = this.url+'/gradeLimitAuthority/getInstructorCourseListAng.htm' ;
      let headers: HttpHeaders= new HttpHeaders();
      headers=headers.set('format', 'format');// format the response data from xml to json
     return  this.httpclient.get(myurl,{headers,responseType: 'text',params});
  }

  assignGradeAuthority(params:HttpParams){
      var myurl = this.url+'/gradeLimitAuthority/assignAuthorityAng.htm' ;
      let headers: HttpHeaders= new HttpHeaders();
      headers=headers.set('format', 'format');// format the response data from xml to json
     return  this.httpclient.post(myurl,{},{headers,params:params,responseType: 'text'});
  }

}
