import React,{useEffect,useMemo,useRef,useState,useId} from 'react';
import {createRoot} from 'react-dom/client';
import {School,Search,ShieldCheck,Users,GraduationCap,Wallet,MessageSquare,Menu,X,ChevronRight,CheckCircle,Clock,AlertTriangle,Plus,LogOut,LayoutDashboard,BookOpen,CalendarCheck,Receipt,Settings,Boxes,FileText,UserPlus,CalendarDays,Upload,ClipboardList,UserCheck,XCircle,Eye,Trash2,ScanLine,UserRound,Bell,BarChart3,ClipboardCheck,LockKeyhole,Camera,Building2,UserCog,Download,Paperclip,Save,BookMarked,Video,Image as ImageIcon,Send,PlayCircle,DownloadCloud,MessageCircle,CalendarPlus,ChevronLeft,Mail} from 'lucide-react';
import './styles.css';
import { supabase, loadAppIdentity } from './supabase.js';
import { loadSchoolData, saveSchoolData, loadPlatformData, savePlatformData } from './data/cloudStore.js';

const ROLES={
 'System Admin':['dashboard','schools','profile'],
 'Website Admin':['dashboard','website','profile'],
 'Principal':['dashboard','admissions','students','teachers','attendance','marks','finance','spaces','assignments','classroom','resources','notifications','calendar','reports','feedback','profile','settings','users'],
 'Deputy Principal':['dashboard','admissions','students','teachers','attendance','marks','finance','spaces','assignments','classroom','resources','notifications','calendar','reports','feedback','profile','settings','users'],
 'Teacher':['dashboard','students','attendance','marks','assignments','classroom','resources','calendar','profile'],
 'Accountant':['dashboard','finance','profile'],
 'Secretary':['dashboard','notifications','calendar','profile'],
 'Parent':['dashboard','applications','attendance','marks','fees','notifications','feedback','results','profile'],
 'Student':['dashboard','marks','results','assignments','calendar','classroom','resources','notifications','profile']
};
const NAV={dashboard:['Overview',LayoutDashboard],website:['Website CMS',Building2],schools:['School',School],admissions:['Applications',FileText],students:['Students',Users],teachers:['Staff & Assignments',GraduationCap],attendance:['Attendance',CalendarCheck],marks:['Marks & Performance',BookOpen],finance:['Finance',Wallet],spaces:['Available Spaces',Boxes],assignments:['Assignments',ClipboardList],classroom:['Classroom Chat',MessageCircle],resources:['Learning Materials',Video],notifications:['Notifications',MessageSquare],calendar:['School Calendar',CalendarDays],children:['My Children',Users],applications:['My Applications',FileText],fees:['School Fees',Receipt],reports:['Performance Reports',BarChart3],feedback:['Parent Feedback',MessageSquare],results:['Annual Results',Download],users:['User Approvals',UserCog],settings:['Settings',Settings],profile:['Profile',UserRound]};
const SCHOOL_ID='S1';
const BETHEL_SCHOOL_ID='S2';
const SCHOOL_NAME='KA-SHALI PRO-LEARNING CHRISTIAN ACADEMY';
const BETHEL_SCHOOL_NAME='BETHEL PRO-LEARNING CHRISTIAN ACADEMY';
const SCHOOL_PHONE_1='+268 7911 8139';
const SCHOOL_PHONE_2='+268 7611 8139';
const SCHOOL_EMAIL='info@prolearningchristianacademy.com';
const RECOVERY_QUESTIONS=['What is your pet name?','What is your favourite colour?','What is your favourite food?','What is your mother’s first name?','What city were you born in?','What is your favourite sport?'];
const SECONDARY_SUBJECTS=['English Language','English Literature','Mathematics','SiSwati','Additional Mathematics','Integrated Science','Book-keeping and Accounts','Geography','History','Religious Education','Computer Studies','Life Skills','Physical Science','Biology','Accounting','Business Studies','Economics','Active Citizenry','Quantitative Reasoning','Tourism','Agricultural Sciences','Computer Literacy'];
const PRIMARY_SUBJECTS=['English Language','Mathematics','SiSwati','French','Science','Social Studies','Agriculture','Consumer Science','Religious Education','Practical Arts and Technology','Expressive Arts','Health and Physical Education','ICT'];
const PROGRAMS=[
 {id:'EGCSE-F1',label:'EGCSE — Form 1',level:'Form 1',category:'EGCSE',fee:15000,subjects:['English Language','English Literature','Mathematics','SiSwati','Additional Mathematics','Integrated Science','Book-keeping and Accounts','Geography','History','Religious Education','Computer Studies','Life Skills']},
 {id:'EGCSE-F2',label:'EGCSE — Form 2',level:'Form 2',category:'EGCSE',fee:15000,subjects:['English Language','English Literature','Mathematics','SiSwati','Additional Mathematics','Integrated Science','Book-keeping and Accounts','Geography','History','Religious Education','Computer Studies','Life Skills']},
 {id:'EGCSE-F3',label:'EGCSE — Form 3',level:'Form 3',category:'EGCSE',fee:15000,subjects:['English Language','English Literature','Mathematics','SiSwati','Additional Mathematics','Integrated Science','Book-keeping and Accounts','Geography','History','Religious Education','Computer Studies','Life Skills']},
 {id:'EGCSE-F4-SCI',label:'EGCSE — Form 4 (Science Stream)',level:'Form 4',category:'EGCSE',fee:16000,subjects:['English Language','Mathematics','SiSwati','Physical Science','Biology','Geography','Religious Education','Computer Studies','Life Skills']},
 {id:'EGCSE-F4-COM',label:'EGCSE — Form 4 (Commercial Stream)',level:'Form 4',category:'EGCSE',fee:16000,subjects:['English Language','Mathematics','SiSwati','Physical Science','Accounting','Business Studies','Economics','History','Computer Studies','Life Skills']},
 {id:'EGCSE-F5-SCI',label:'EGCSE — Form 5 (Science Stream)',level:'Form 5',category:'EGCSE',fee:17000,subjects:['English Language','Mathematics','SiSwati','Physical Science','Biology','Geography','Religious Education','Computer Studies','Life Skills']},
 {id:'EGCSE-F5-COM',label:'EGCSE — Form 5 (Commercial Stream)',level:'Form 5',category:'EGCSE',fee:17000,subjects:['English Language','Mathematics','SiSwati','Physical Science','Accounting','Business Studies','Economics','History','Computer Studies','Life Skills']},
 {id:'NSC-G10',label:'NSC Matric — Grade 10',level:'Grade 10',category:'NSC Matric',fee:18500,subjects:['English Language','Mathematics','SiSwati','Physical Science','Biology','Accounting','Business Studies','Economics','Geography','History','Computer Literacy']},
 {id:'NSC-G11',label:'NSC Matric — Grade 11',level:'Grade 11',category:'NSC Matric',fee:18500,subjects:['English Language','Mathematics','SiSwati','Physical Science','Biology','Accounting','Business Studies','Economics','Geography','History','Computer Literacy']},
 {id:'NSC-G12',label:'NSC Matric — Grade 12',level:'Grade 12',category:'NSC Matric',fee:26500,subjects:['English Language','Mathematics','SiSwati','Physical Science','Biology','Accounting','Business Studies','Economics','Geography','History','Computer Literacy']},
 {id:'ICS-G10',label:'ICS — Grade 10',level:'Grade 10',category:'ICS',fee:18500,subjects:['English Language','Mathematics or Quantitative Reasoning','Active Citizenry','SiSwati','Physical Science / Accounting / History','Biology / Business Studies','Economics','Tourism','Agricultural Sciences','Geography','Computer Literacy']},
 {id:'ICS-G11',label:'ICS — Grade 11',level:'Grade 11',category:'ICS',fee:18500,subjects:['English Language','Mathematics or Quantitative Reasoning','Active Citizenry','SiSwati','Physical Science / Accounting / History','Biology / Business Studies','Economics','Tourism','Agricultural Sciences','Geography','Computer Literacy']},
 {id:'ICS-G12',label:'ICS — Grade 12',level:'Grade 12',category:'ICS',fee:26500,subjects:['English Language','Mathematics or Quantitative Reasoning','Active Citizenry','SiSwati','Physical Science / Accounting / History','Biology / Business Studies','Economics','Tourism','Agricultural Sciences','Geography','Computer Literacy']},
 {id:'IEB-ISC-G10',label:'IEB/ISC — Grade 10',level:'Grade 10',category:'IEB/ISC',fee:18500,subjects:['English Language (First Additional Language)','Mathematics or Quantitative Reasoning','Active Citizenry','SiSwati (Home Language)','Physical Science / Accounting / History','Biology / Business Studies','Economics','Tourism','Agricultural Sciences','Geography','Computer Literacy']},
 {id:'IEB-ISC-G11',label:'IEB/ISC — Grade 11',level:'Grade 11',category:'IEB/ISC',fee:18500,subjects:['English Language (First Additional Language)','Mathematics or Quantitative Reasoning','Active Citizenry','SiSwati (Home Language)','Physical Science / Accounting / History','Biology / Business Studies','Economics','Tourism','Agricultural Sciences','Geography','Computer Literacy']},
 {id:'IEB-ISC-G12',label:'IEB/ISC — Grade 12',level:'Grade 12',category:'IEB/ISC',fee:26500,subjects:['English Language (First Additional Language)','Mathematics or Quantitative Reasoning','Active Citizenry','SiSwati (Home Language)','Physical Science / Accounting / History','Biology / Business Studies','Economics','Tourism','Agricultural Sciences','Geography','Computer Literacy']},
 {id:'NSC-UP-G12',label:'NSC Matric Upgrading — Grade 12',level:'Grade 12',category:'NSC Matric Upgrading',fee:3000,monthly:300,subjects:['Mathematics','Physical Science','Accounting','Biology','Business Studies','Economics','Quantitative Reasoning','English First Additional Language']},
 ...['Form 1','Form 2','Form 3','Form 4','Form 5'].map((level,i)=>({id:'UP-'+(i+1),label:`EGCSE Upgrading — ${level}`,level,category:'EGCSE Upgrading',fee:2000,monthly:200,subjects:SECONDARY_SUBJECTS.slice(0,8)})),
 ...['Form 1','Form 2','Form 3','Form 4','Form 5'].map((level,i)=>({id:'ADULT-'+(i+1),label:`Adult / Evening Classes — ${level}`,level,category:'Adult / Evening Classes',fee:2000,monthly:200,subjects:SECONDARY_SUBJECTS.slice(0,8)})),
 {id:'IEB-ISC-UP-G12',label:'Grade 12 (IEB/ISC) Upgrading',level:'Grade 12',category:'IEB/ISC Upgrading',fee:3000,monthly:300,subjects:['Mathematics','Physical Science','Accounting','Biology','Business Studies','Economics','Quantitative Reasoning','English First Additional Language']},
 {id:'RUSSIAN',label:'Russian Lessons',level:'Russian Lessons',category:'Russian Lessons',fee:null,monthly:null,subjects:['Russian Language']}
];
const FULL_TIME_FEES=[{label:'Form 1 & 2',t1:6000,t2:5000,t3:4000,total:15000},{label:'Form 3',t1:6000,t2:5000,t3:4000,total:15000},{label:'Form 4',t1:7000,t2:5000,t3:4000,total:16000},{label:'Form 5',t1:8000,t2:6500,t3:4000,total:17000},{label:'Grade 10 & 11',t1:8000,t2:6500,t3:4000,total:18500},{label:'Grade 12',t1:11000,t2:9000,t3:6500,total:26500}];
const PART_TIME_FEES=[{label:'F1–5 (EGCSE)',monthly:200,months:10,total:2000},{label:'Grade 12 (Matric)',monthly:300,months:10,total:3000},{label:'Evening Form 5',monthly:300,months:10,total:3000},{label:'Evening Grade 12',monthly:300,months:10,total:3000}];
const CLASS_OPTIONS=PROGRAMS.map(p=>({id:p.id,name:p.label,programId:p.id,level:p.level,category:p.category,fee:p.fee,monthly:p.monthly,subjects:p.subjects,capacity:40,available:40}));
function makeClass(name,capacity=40,meta={}){return {name,capacity,available:capacity,...meta}}
function makeLevel(name,classes){return {name,classes:classes.map(c=>typeof c==='string'?makeClass(c):c)}}
function subjectsForType(type){return type==='Primary School'?PRIMARY_SUBJECTS:SECONDARY_SUBJECTS}
function defaultLevels(){return [makeLevel('School programmes',CLASS_OPTIONS.map(c=>makeClass(c.name,c.capacity,{programId:c.programId,level:c.level,category:c.category,fee:c.fee,monthly:c.monthly,subjects:c.subjects})))]}
function flattenClasses(s){return (s?.levels||[]).flatMap(l=>l.classes||[])}
function levelOfClass(s,cls){return flattenClasses(s).find(c=>c.name===cls)?.level||cls}
function programForClass(s,cls){const c=flattenClasses(s).find(x=>x.name===cls);return PROGRAMS.find(p=>p.id===c?.programId)||PROGRAMS.find(p=>p.label===cls)||null}
function schoolSubjects(s){return s?.subjects?.length?s.subjects:SECONDARY_SUBJECTS}
function subjectsForClass(s,cls){return programForClass(s,cls)?.subjects||schoolSubjects(s)}
function totalSpaces(s){return flattenClasses(s).reduce((a,c)=>a+Number(c.available||0),0)}
function avgStudent(st){const a=(st.assessments||[]).map(x=>Number(x.mark)).filter(Number.isFinite);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0}
function aggregate(st){const subjects=[...new Set((st.assessments||[]).map(a=>a.subject))];if(!subjects.length)return 0;return Math.round(subjects.reduce((sum,sub)=>{const a=(st.assessments||[]).filter(x=>x.subject===sub);return sum+(a.length?a[a.length-1].mark:0)},0)/subjects.length)}
function seedLearners(){return []}
const seedSchool={id:SCHOOL_ID,name:SCHOOL_NAME,centre:'',location:'Manzini, Eswatini',type:'High School',fees:15000,status:'APPROVED',admission:'OPEN',admissionOpen:'2026-01-15',admissionClose:'2026-12-10',levels:defaultLevels(),subjects:SECONDARY_SUBJECTS,staff:[]};
const WEBSITE_DEFAULTS={
 siteName:SCHOOL_NAME,
 tagline:'Quality education. Christian values. Bright futures.',
 address:'P.O. Box 1747, Manzini, Eswatini',
 phone1:SCHOOL_PHONE_1, phone2:SCHOOL_PHONE_2, email:SCHOOL_EMAIL,
 motto:'Quality education in the nurture of God.',
 heroSlides:[
  {id:'H1',image:'./school-people.jpg',eyebrow:'WELCOME TO KA-SHALI',title:'Quality education. Strong character. Bright futures.',text:'A Christian school community where learners are encouraged to grow in knowledge, confidence, discipline and purpose.'},
  {id:'H2',image:'./gallery/school-group-1.jpg',eyebrow:'OUR SCHOOL COMMUNITY',title:'A place where learners grow together.',text:'School life is about learning, friendship, responsibility and becoming ready for the opportunities ahead.'},
  {id:'H3',image:'./gallery/school-group-2.jpg',eyebrow:'ACHIEVEMENT & PARTICIPATION',title:'We celebrate effort, talent and achievement.',text:'Learners are encouraged to participate, discover their strengths and take pride in their progress.'},
  {id:'H4',image:'./gallery/school-group-3.jpg',eyebrow:'LEARN • GROW • SERVE',title:'Learning extends beyond the classroom.',text:'A school community that values participation, teamwork, leadership and positive contribution.'},
  {id:'H5',image:'./gallery/school-group-4.jpg',eyebrow:'KA-SHALI PRO-LEARNING',title:'Preparing learners for tomorrow.',text:'A school experience built around quality education and the values expressed in our school motto.'}
 ],
 welcomeTitle:'A school that prepares learners for life.',
 welcomeText:'Choosing a school is about more than a classroom. Ka-Shali Pro-Learning Christian Academy presents a learning environment centred on quality education, Christian values, character and a sense of community.',
 reasons:[
  {title:'Quality Education',text:'Build a strong academic foundation through purposeful learning and continued progress.'},
  {title:'Christian Values',text:'Encourage discipline, integrity, responsibility and values that guide learners beyond school.'},
  {title:'School Community',text:'Give learners opportunities to participate, connect, grow in confidence and contribute.'}
 ],
 aboutTitle:'More than a school. A community for growth.',
 aboutText:'Ka-Shali Pro-Learning Christian Academy is presented through its people, its learning community and its commitment to quality education. Explore the school information, programmes and admissions options before choosing the next step for your child.',
 aboutDetails:'Our school combines academic learning, Christian values, participation and a supportive school community. Families can explore our programmes, contact the school and submit an enrolment application through this website.',
 admissionTitle:'Admissions are open.',
 admissionText:'Take the next step for your child. Explore our programmes and submit an application through the school platform.',
 courses:PROGRAMS.map(p=>({id:p.id,title:p.label,category:p.category,fee:p.fee,monthly:p.monthly||null,description:`${p.category} programme for ${p.level}.`,visible:true})),
 gallery:[
  {id:'G1',image:'./school-people.jpg',title:'Our school community',text:'Learners and school life at Ka-Shali.'},
  {id:'G2',image:'./gallery/school-group-1.jpg',title:'Our learners',text:'Learning and growing together.'},
  {id:'G3',image:'./gallery/school-group-2.jpg',title:'Achievement and participation',text:'Celebrating learner effort and teamwork.'},
  {id:'G4',image:'./gallery/school-group-3.jpg',title:'School community',text:'Learning, leadership and friendship.'},
  {id:'G5',image:'./gallery/school-group-4.jpg',title:'Ka-Shali identity',text:'Quality education and school values.'}
 ],
 announcements:[]
};
const BETHEL_WEBSITE_DEFAULTS={
 siteName:BETHEL_SCHOOL_NAME,
 tagline:'Quality education in the house of God.',
 address:'Ekupheleni, Makhwane area, past Motjane, Eswatini',
 phone1:'+268 7611 8139', phone2:'+268 7911 8139', email:'info@prolearningchristianacademy.com',
 motto:'Quality education in the house of God.',
 heroSlides:[
  {id:'B1',image:'./bethel-admissions.jpg',eyebrow:'WELCOME TO BETHEL PRO-LEARNING',title:'Quality education in the house of God.',text:'A Christian academy focused on Maths, Sciences, character, participation and balanced education.'},
  {id:'B2',image:'./bethel-logo.jpg',eyebrow:'BETHEL PRO-LEARNING CHRISTIAN ACADEMY',title:'A sister school with the same learning platform.',text:'Bethel is the sister school of the successful Ka-Shali Pro-Learning Christian Academy.'},
  {id:'B3',image:'./bethel-admissions.jpg',eyebrow:'2026 ADMISSIONS',title:'Admissions are now open.',text:'Grade 8–12, Form 4–5 and upgrading opportunities are available, with full-time and part-time classes.'}
 ],
 welcomeTitle:'Education for knowledge, character and purpose.',
 welcomeText:'Bethel Pro-Learning Christian Academy is a private school in Ekupheleni, Makhwane area, past Motjane, in the Kingdom of Eswatini.',
 reasons:[
  {title:'Maths & Sciences',text:'The academy builds on more than 20 years of quality education, with a strong emphasis on Maths and Sciences.'},
  {title:'Christian Community',text:'Scripture Union services and a compulsory Friday chapel support the spiritual life of the school community.'},
  {title:'Balanced Education',text:'Sports, Junior Achievement and other activities support learning beyond the classroom.'}
 ],
 aboutTitle:'A sister school built for quality education.',
 aboutText:'Bethel Pro-Learning Christian Academy is a private sister school of Ka-Shali Pro-Learning Christian Academy, situated in Ekupheleni, Makhwane area, past Motjane.',
 aboutDetails:'Bethel offers EGCSE and IEB/ISC pathways, strong Maths and Sciences education, extracurricular activities and spiritual programmes. Part-time and evening upgrading classes are also available.',
 admissionTitle:'2026 admissions are now open.',
 admissionText:'Enrol for Grade 8–12, Form 4–5 and upgrading programmes. Contact Bethel Pro-Learning Christian Academy for admissions and programme information.',
 courses:[
  {id:'BETHEL-G8',title:'Grade 8',category:'EGCSE',fee:12000,monthly:null,description:'Grade 8 curriculum including English, SiSwati, Mathematics, Natural Science, Geography, ICT, History and Economic & Management Science.',visible:true},
  {id:'BETHEL-G9',title:'Grade 9',category:'EGCSE',fee:12000,monthly:null,description:'Grade 9 curriculum with a broad academic foundation.',visible:true},
  {id:'BETHEL-G10',title:'Grade 10',category:'EGCSE / ISC',fee:13000,monthly:null,description:'Grade 10 programmes across science, commercial and arts pathways.',visible:true},
  {id:'BETHEL-G11',title:'Grade 11',category:'EGCSE / ISC',fee:14500,monthly:null,description:'Grade 11 programmes across science, commercial and arts pathways.',visible:true},
  {id:'BETHEL-G12',title:'Grade 12',category:'EGCSE / ISC',fee:18000,monthly:null,description:'Grade 12 programmes and final-year preparation.',visible:true},
  {id:'BETHEL-F4',title:'Form 4',category:'EGCSE',fee:13000,monthly:null,description:'Form 4 EGCSE programme.',visible:true},
  {id:'BETHEL-F5',title:'Form 5',category:'EGCSE',fee:14500,monthly:null,description:'Form 5 EGCSE programme.',visible:true},
  {id:'BETHEL-UP',title:'Form 5 / Grade 12 Upgrading',category:'Upgrading',fee:3000,monthly:null,description:'Part-time and evening upgrading classes are available.',visible:true}
 ],
 gallery:[
  {id:'BG1',image:'./bethel-admissions.jpg',title:'Bethel admissions',text:'2026 admissions and school identity.'},
  {id:'BG2',image:'./bethel-logo.jpg',title:'Bethel identity',text:'Bethel Pro-Learning Christian Academy.'}
 ], announcements:[]
};
const seedBethelSchool={id:BETHEL_SCHOOL_ID,name:BETHEL_SCHOOL_NAME,centre:'',location:'Ekupheleni, Makhwane area, past Motjane, Eswatini',type:'High School',fees:12000,status:'APPROVED',admission:'OPEN',admissionOpen:'2026-01-01',admissionClose:'2026-12-31',levels:defaultLevels(),subjects:SECONDARY_SUBJECTS,staff:[]};
const seed={website:WEBSITE_DEFAULTS,websites:{[SCHOOL_ID]:WEBSITE_DEFAULTS,[BETHEL_SCHOOL_ID]:BETHEL_WEBSITE_DEFAULTS},schools:[seedSchool,seedBethelSchool],pendingSchools:[],students:[],applications:[],payments:[],notifications:[{id:'N1',title:'Welcome to '+SCHOOL_NAME,body:'Your school learning platform keeps school records, teaching and learning resources together.',audience:'all',schoolId:SCHOOL_ID}],calendar:[],pendingUsers:[],feedback:[],suggestions:[],results:[],assignments:[],assignmentSubmissions:[],chats:[],resources:[]};
function uid(prefix='ID'){return prefix+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)}
function normalizeClassName(name){const raw=String(name||'');const m=raw.match(/^Form\s+([1-5])[ABC]$/i);if(m)return `EGCSE — Form ${m[1]}`;if(/^Form\s+5\s*[-—]\s*Science/i.test(raw))return 'EGCSE — Form 5 (Science Stream)';if(/^Form\s+5\s*[-—]\s*Commercial/i.test(raw))return 'EGCSE — Form 5 (Commercial Stream)';return raw}
function normalize(raw){
 const rawSchools=Array.isArray(raw?.schools)?raw.schools:[];
 const oldSchool=rawSchools.find(x=>x?.id===SCHOOL_ID)||rawSchools[0]||seedSchool;
 const oldBethel=rawSchools.find(x=>x?.id===BETHEL_SCHOOL_ID)||seedBethelSchool;
 function buildSchool(base, source, id, name, location, fees){
  const oldClasses=flattenClasses(source||{});
  const baseClasses=defaultLevels()[0].classes.map(c=>{const old=oldClasses.find(x=>x.name===c.name);return {...c,capacity:Number(old?.capacity||c.capacity||40),available:Number(old?.available??c.available??40)} });
  const school={...base,...source,id,name,status:'APPROVED',location:source?.location||location,fees:Number(source?.fees??fees),levels:[makeLevel('School programmes',baseClasses)],subjects:source?.subjects?.length?source.subjects:SECONDARY_SUBJECTS,staff:(source?.staff||[]).map(st=>({...st,schoolId:id,assignments:(st.assignments||[]).map(a=>({...a,className:normalizeClassName(a.className)}))}))};
  const classes=baseClasses.map(c=>({...c,available:Math.max(0,Number(c.capacity)-recordsFor('students',id).filter(st=>st.className===c.name).length)}));
  return {...school,levels:[makeLevel('School programmes',classes)]};
 }
 function schoolIdOf(x){return x?.schoolId===BETHEL_SCHOOL_ID?BETHEL_SCHOOL_ID:SCHOOL_ID}
 function recordsFor(key,id){const arr=Array.isArray(raw?.[key])?raw[key]:[];return arr.filter(x=>schoolIdOf(x)===id)}
 const kashali=buildSchool(seedSchool,oldSchool,SCHOOL_ID,SCHOOL_NAME,'Manzini, Eswatini',15000);
 const bethel=buildSchool(seedBethelSchool,oldBethel,BETHEL_SCHOOL_ID,BETHEL_SCHOOL_NAME,'Ekupheleni, Makhwane area, past Motjane, Eswatini',12000);
 const base={...seed,...raw,website:{...WEBSITE_DEFAULTS,...(raw?.website||{}),heroSlides:Array.isArray(raw?.website?.heroSlides)&&raw.website.heroSlides.length?raw.website.heroSlides:WEBSITE_DEFAULTS.heroSlides,reasons:Array.isArray(raw?.website?.reasons)&&raw.website.reasons.length?raw.website.reasons:WEBSITE_DEFAULTS.reasons,courses:Array.isArray(raw?.website?.courses)&&raw.website.courses.length?raw.website.courses:WEBSITE_DEFAULTS.courses,gallery:Array.isArray(raw?.website?.gallery)&&raw.website.gallery.length?raw.website.gallery:WEBSITE_DEFAULTS.gallery,announcements:Array.isArray(raw?.website?.announcements)?raw.website.announcements:[]}};
 const websites={...seed.websites,...(raw?.websites||{}),[SCHOOL_ID]:{...WEBSITE_DEFAULTS,...(raw?.websites?.[SCHOOL_ID]||raw?.website||{})},[BETHEL_SCHOOL_ID]:{...BETHEL_WEBSITE_DEFAULTS,...(raw?.websites?.[BETHEL_SCHOOL_ID]||{})}};
 function normaliseCollection(key, classField=true){return (Array.isArray(raw?.[key])?raw[key]:[]).map(x=>{const schoolId=schoolIdOf(x);return {...x,schoolId,...(classField&&x.className?{className:normalizeClassName(x.className)}:{})}})}
 let students=normaliseCollection('students');
 for(const id of [SCHOOL_ID,BETHEL_SCHOOL_ID]){
  const apps=(Array.isArray(raw?.applications)?raw.applications:[]).filter(a=>schoolIdOf(a)===id&&a?.status==='APPROVED');
  const approvedIds=new Set(apps.map(a=>a.id));
  const group=students.filter(st=>st.schoolId===id);
  const fixed=group.map(st=>{const className=normalizeClassName(st.className||st.form||'');return {...st,surname:st.surname||'',className,subjects:st.subjects?.length?st.subjects:subjectsForClass(id===SCHOOL_ID?kashali:bethel,className),assessments:st.assessments||[],attendanceRecords:st.attendanceRecords||[],applicationId:st.applicationId||'',parentEmail:st.parentEmail||'',userId:st.userId||''}});
  const dedup=[];
  for(const st of fixed){const key=`${String(st.name||'').trim().toLowerCase()}|${String(st.surname||'').trim().toLowerCase()}|${st.className}`;const same=fixed.filter(x=>`${String(x.name||'').trim().toLowerCase()}|${String(x.surname||'').trim().toLowerCase()}|${x.className}`===key);const approvedIdentity=apps.some(a=>approvedIds.has(a.id)&& (a.id===st.applicationId || ((a.childName||'').trim().toLowerCase()===(st.name||'').trim().toLowerCase()&&(a.childSurname||'').trim().toLowerCase()===(st.surname||'').trim().toLowerCase()&&a.className===st.className)));if(!approvedIdentity||dedup.some(x=>x.id===st.id)) { if(!dedup.some(x=>x.id===st.id))dedup.push(st); continue; } const linked=same.find(x=>x.applicationId&&approvedIds.has(x.applicationId)); if(!linked||linked.id===st.id) {if(!dedup.some(x=>x.id===st.id))dedup.push(st)}}
  students=students.filter(st=>st.schoolId!==id).concat(dedup);
 }
 const classesFor=(school,id)=>flattenClasses(school).map(c=>({...c,available:Math.max(0,Number(c.capacity)-students.filter(st=>st.schoolId===id&&st.className===c.name).length)}));
 const finalK={...kashali,levels:[makeLevel('School programmes',classesFor(kashali,SCHOOL_ID))]};
 const finalB={...bethel,levels:[makeLevel('School programmes',classesFor(bethel,BETHEL_SCHOOL_ID))]};
 const pendingUsers=normaliseCollection('pendingUsers').map(u=>({...u,className:normalizeClassName(u.className)}));
 const applications=normaliseCollection('applications').map(a=>{const sc=a.schoolId===BETHEL_SCHOOL_ID?finalB:finalK;const cls=normalizeClassName(a.className);return {...a,className:cls,programId:a.programId||programForClass(sc,cls)?.id||'',programLabel:a.programLabel||cls}});
 const notifications=(Array.isArray(raw?.notifications)?raw.notifications:seed.notifications).map(n=>({...n,schoolId:schoolIdOf(n)}));
 const extraSchools=rawSchools.filter(x=>x?.id&&x.id!==SCHOOL_ID&&x.id!==BETHEL_SCHOOL_ID).map(x=>({...x,schoolId:x.schoolId||x.id}));
 return {...base,websites,schools:[finalK,finalB,...extraSchools],pendingSchools:Array.isArray(raw?.pendingSchools)?raw.pendingSchools:[],pendingUsers,applications,students,notifications,payments:normaliseCollection('payments',false),calendar:normaliseCollection('calendar',false),feedback:normaliseCollection('feedback',false),suggestions:normaliseCollection('suggestions',false),results:normaliseCollection('results',false),assignments:normaliseCollection('assignments'),assignmentSubmissions:normaliseCollection('assignmentSubmissions'),chats:normaliseCollection('chats'),resources:normaliseCollection('resources')};
}
function scopeData(data,user){if(!user||user.role==='System Admin')return data;const sid=user.schoolId;const filter=(arr)=>Array.isArray(arr)?arr.filter(x=>!x?.schoolId||x.schoolId===sid):[];const school=data.schools?.find(s=>s.id===sid);return {...data,schools:school?[school]:[],pendingSchools:[],students:filter(data.students),applications:filter(data.applications),payments:filter(data.payments),notifications:filter(data.notifications),calendar:filter(data.calendar),pendingUsers:filter(data.pendingUsers),feedback:filter(data.feedback),suggestions:filter(data.suggestions),results:filter(data.results),assignments:filter(data.assignments),assignmentSubmissions:filter(data.assignmentSubmissions),chats:filter(data.chats),resources:filter(data.resources)};}
function loadData(){return normalize(seed)}
function useData(user){
 const [data,setData]=useState(loadData);
 const [cloudReady,setCloudReady]=useState(false);
 const [cloudError,setCloudError]=useState('');
 useEffect(()=>{
  let active=true;
  if(!user){setData(loadData());setCloudReady(false);setCloudError('');return ()=>{active=false};}
  setCloudReady(false);setCloudError('');
  (user.role==='System Admin'?loadPlatformData():loadSchoolData(user.schoolId)).then(remote=>{
    if(!active)return;
    const merged={...seed,...remote,schools:remote.schools?.length?remote.schools:seed.schools,websites:{...seed.websites,...(remote.websites||{})}};
    setData(normalize(merged));setCloudReady(true);
  }).catch(error=>{if(!active)return;setCloudError(error.message||'Unable to load authorised school data.');setCloudReady(false);});
  return ()=>{active=false};
 },[user?.id,user?.schoolId]);
 useEffect(()=>{
  if(!user||!cloudReady)return;
  const timer=setTimeout(()=>{const save = user.role==='System Admin' ? savePlatformData(data) : saveSchoolData(user.schoolId,data);save.then(()=>setCloudError('')).catch(e=>setCloudError(e.message||'Cloud save failed.'));},700);
  return ()=>clearTimeout(timer);
 },[data,user?.id,user?.schoolId,cloudReady]);
 return [data,setData,cloudError,cloudReady];
}
function Logo({dark=false,schoolId=SCHOOL_ID}){const bethel=schoolId===BETHEL_SCHOOL_ID;return <div className={'logoLockup schoolBrand '+(dark?'dark':'')}><img className="schoolLogoImg" src={bethel?'./bethel-logo.jpg':'./school-logo.png'} alt={bethel?BETHEL_SCHOOL_NAME:SCHOOL_NAME}/></div>}
function FlagWatermark(){return <div className="flagWatermark"/>}
function isSeriousNotification(n){const title=String(n?.title||'').toLowerCase();const body=String(n?.body||'').toLowerCase();if(/registration|registered|user approved|user approval|new learner enrolled|staff member removed|school approved|school removed/.test(title+' '+body))return false;return true}
function seriousNotificationsFor(user,data){return (Array.isArray(data?.notifications)?data.notifications:[]).filter(n=>(user.role==='System Admin'||n.schoolId===user.schoolId)&& (n.audience==='all'||n.audience===user.email||n.audience===user.schoolId||n.audience==='admissions'&&(user.role==='Principal'||user.role==='Deputy Principal')||n.audience==='admin'&&user.role==='System Admin'||n.audience==='students'&&user.role==='Student'||n.audience==='parents'&&user.role==='Parent'||n.audience==='teachers'&&user.role==='Teacher'||n.audience==='accountants'&&user.role==='Accountant')&&isSeriousNotification(n)&&!(Array.isArray(n.clearedBy)&&n.clearedBy.includes(user.email)))}
function App(){const [user,setUser]=useState(null);const [data,setData,cloudError,cloudReady]=useData(user);const [authLoading,setAuthLoading]=useState(true);const [recoveryMode,setRecoveryMode]=useState(()=>{const p=new URLSearchParams(location.search);return p.get('password-recovery')==='1'||location.hash.includes('type=recovery')});const [page,setPage]=useState(()=>{try{const u=JSON.parse(localStorage.getItem('edulink-session')||'null');return u?.role==='System Admin'?'dashboard':'dashboard'}catch{return 'dashboard'}});const [mobile,setMobile]=useState(false);const historyPop=useRef(false);const historyPage=useRef(null);useEffect(()=>{let alive=true;supabase.auth.getSession().then(async({data:{session}})=>{if(!alive)return;if(recoveryMode){if(alive)setAuthLoading(false);return}if(session?.user){try{const identity=await loadAppIdentity(session.user);if(alive)setUser(identity)}catch(e){console.error(e);await supabase.auth.signOut()}}if(alive)setAuthLoading(false)});const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'){setRecoveryMode(true);setAuthLoading(false);return}if(!session){setUser(null);setAuthLoading(false)}});return()=>{alive=false;subscription.unsubscribe()}},[]);useEffect(()=>{if(!user)return;const onPop=e=>{if(e.state?.edulinkViewer)return;const p=e.state?.edulinkPage;if(p){historyPop.current=true;setPage(p)}else{history.replaceState({edulinkPage:page},'',location.href)}};window.addEventListener('popstate',onPop);return()=>window.removeEventListener('popstate',onPop)},[user]);useEffect(()=>{if(!user)return;if(historyPage.current===null){history.replaceState({edulinkPage:page},'',location.href);historyPage.current=page;return}if(historyPage.current!==page){if(historyPop.current){historyPop.current=false}else{history.pushState({edulinkPage:page},'',location.href)}historyPage.current=page}},[page,user]);function login(u){const next={...u,schoolId:u.schoolId||SCHOOL_ID};setUser(next);setPage('dashboard')}async function logout(){await supabase.auth.signOut();setUser(null);setPage('dashboard')}useEffect(()=>{if(!user)return;const serious=seriousNotificationsFor(user,data);if(!serious.length)return;const seenKey='edulink-serious-notifications-'+user.email;let seen=[];let hasBaseline=false;try{const raw=localStorage.getItem(seenKey);hasBaseline=raw!==null;seen=JSON.parse(raw||'[]')}catch{}if(!hasBaseline){try{localStorage.setItem(seenKey,JSON.stringify(serious.map(n=>n.id).slice(-200)))}catch{}return}const fresh=serious.filter(n=>n?.id&&!seen.includes(n.id));if(!fresh.length)return;try{localStorage.setItem(seenKey,JSON.stringify([...seen,...fresh.map(n=>n.id)].slice(-200)))}catch{};(async()=>{try{if('Notification' in window){if(Notification.permission==='default')await Notification.requestPermission();if(Notification.permission==='granted')fresh.slice(-3).forEach((n,i)=>setTimeout(()=>new Notification(n.title||'EduLink notification',{body:n.body||'You have a new important school notification.'}),i*500))}}catch{}})();},[user?.email,(data?.notifications||[]).map(n=>n.id).join(',')]);if(recoveryMode)return <PasswordRecoveryPage onComplete={(role)=>{setRecoveryMode(false);setUser(null);const base=location.pathname;const q=role==='system_admin'?'?system-admin=1':role==='website_admin'?'?website-admin=1':'?portal-login=1';window.history.replaceState({},'',base+q);}}/>;if(authLoading)return <div className="public" style={{minHeight:'60vh',display:'grid',placeItems:'center'}}>Checking secure sign-in…</div>;if(!user)return <Public data={data} setData={setData} onLogin={login}/>;if(!cloudReady)return <div className='public' style={{minHeight:'60vh',display:'grid',placeItems:'center',padding:24,textAlign:'center'}}><div><h2>{cloudError?'School data could not be loaded':'Loading your authorised school records…'}</h2><p>{cloudError||'Please wait while EduLink securely connects to Supabase.'}</p><button className='primary' onClick={logout}>Sign out</button></div></div>;const safeData={...data,schools:Array.isArray(data?.schools)?data.schools:[],pendingUsers:Array.isArray(data?.pendingUsers)?data.pendingUsers:[],students:Array.isArray(data?.students)?data.students:[],applications:Array.isArray(data?.applications)?data.applications:[],notifications:Array.isArray(data?.notifications)?data.notifications:[],calendar:Array.isArray(data?.calendar)?data.calendar:[],feedback:Array.isArray(data?.feedback)?data.feedback:[],assignments:Array.isArray(data?.assignments)?data.assignments:[],assignmentSubmissions:Array.isArray(data?.assignmentSubmissions)?data.assignmentSubmissions:[],chats:Array.isArray(data?.chats)?data.chats:[],resources:Array.isArray(data?.resources)?data.resources:[],payments:Array.isArray(data?.payments)?data.payments:[]};const scoped=scopeData(safeData,user);const allowed=ROLES[user.role]||[];const currentPage=allowed.includes(page)?page:'dashboard';return <div className={'app '+(user.schoolId===BETHEL_SCHOOL_ID?'bethelApp':'kashaliApp')}><aside className={'sidebar '+(mobile?'open':'')}>{user.role==='System Admin'?<div className='logoLockup schoolBrand dark'><div className='appLogo'>PL</div><b>PRO LEARNING</b></div>:<Logo dark schoolId={user.schoolId}/>}<div className="roleBadge"><span>ACCOUNT TYPE</span>{user.role}</div><nav>{allowed.map(k=>{const [label,I]=NAV[k];return <button key={k} className={currentPage===k?'navActive':''} onClick={()=>{setPage(k);setMobile(false)}}><I size={18}/>{label}</button>})}</nav><button className="logout" onClick={logout}><LogOut size={18}/>Sign out</button></aside><main className="main"><header className="topbar"><button className="mobileBtn" onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button><div className="topIdentity"><div className="topAvatar">{(scoped.pendingUsers.find(u=>u.id===user.id)?.photo||scoped.schools.flatMap(s=>s.staff||[]).find(st=>st.email===user.email)?.photo)?<img src={scoped.pendingUsers.find(u=>u.id===user.id)?.photo||scoped.schools.flatMap(s=>s.staff||[]).find(st=>st.email===user.email)?.photo} alt=""/>:<UserRound size={18}/>}</div><div className="topIdentityText"><strong>{user.name}</strong><small>{user.role} • {user.role==='System Admin'?'Entire platform':(scoped.schools?.[0]?.name||user.schoolName||'School portal')}</small></div></div><div className="topRight"><span className="muted" title={cloudError||'Cloud connected'}>{cloudError?'Sync issue':'Cloud connected'}</span>{user.role!=='System Admin'&&<button type="button" className="notificationBell" onClick={()=>setPage('notifications')} aria-label="Notifications"><Bell size={18}/>{seriousNotificationsFor(user,safeData).length>0&&<span className="notificationBadge">{Math.min(99,seriousNotificationsFor(user,safeData).length)}</span>}</button>}</div></header><div className="content"><Page page={currentPage} user={user} data={scoped} setData={setData} setPage={setPage}/></div></main></div>}

function PasswordRecoveryPage({onComplete}){const params=new URLSearchParams(location.search);const role=params.get('recovery-role')==='system_admin'?'system_admin':params.get('recovery-role')==='website_admin'?'website_admin':'school';const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [done,setDone]=useState(false);async function save(){setError('');if(password.length<8)return setError('Use a password with at least 8 characters.');if(password!==confirm)return setError('The passwords do not match.');setBusy(true);try{const {error}=await supabase.auth.updateUser({password});if(error)throw error;setDone(true);await supabase.auth.signOut();}catch(e){setError(e.message||'Unable to update password. Request a new reset link and try again.')}finally{setBusy(false)}}return <div className="websiteAdminShell"><div className="websiteAdminLogin"><span className="eyebrow">SECURE ACCOUNT RECOVERY</span><h1>Set a new password</h1>{done?<><p>Your password has been updated. You can now sign in with your new password.</p><button className="primary full large" onClick={()=>onComplete(role)}>Continue to {role==='system_admin'?'System Admin':role==='website_admin'?'Website Admin':'Portal'} login <ChevronRight size={17}/></button></>:<><p>Choose a new password for your administrator or portal account.</p><label>New password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/></label><label>Confirm new password<input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="new-password" onKeyDown={e=>e.key==='Enter'&&save()}/></label><button className="primary full large" disabled={busy} onClick={save}>{busy?'Updating password…':'Save new password'} <ChevronRight size={17}/></button>{error&&<div className="error">{error}</div>}</>}</div></div>}

function Public({data,setData,onLogin}){
 const adminRoute=/\/website-admin\/?$/i.test(location.pathname)||/\/admin\/?$/i.test(location.pathname);
 const params=new URLSearchParams(location.search);
 const websiteAdminRoute=params.get('website-admin')==='1';
 const portalLoginRoute=params.get('portal-login')==='1';
 const systemAdminRoute=params.get('system-admin')==='1';
 const [schoolId,setSchoolId]=useState(()=>{try{return localStorage.getItem('edulink-public-school')||SCHOOL_ID}catch{return SCHOOL_ID}});
 const [view,setView]=useState(()=>{if(adminRoute||websiteAdminRoute)return 'website-admin-login';if(systemAdminRoute)return 'system-admin-login';if(portalLoginRoute)return 'login';return 'home'});
 const selectedSchool=data.schools?.find(s=>s.id===schoolId)||data.schools?.[0]||seedSchool;
 const site=(data.websites?.[schoolId]||data.website||WEBSITE_DEFAULTS);
 function switchSchool(id){setSchoolId(id);try{localStorage.setItem('edulink-public-school',id)}catch{}}
 function choose(id){switchSchool(id);setView('home')}
 const publicData=scopeData(data,{role:'Public',schoolId});
 const publicBase=()=>location.pathname.replace(/\/website-admin\/?$/i,'').replace(/\/admin\/?$/i,'')||'/';
 function leaveAdmin(){try{localStorage.removeItem('ka-shali-website-admin-session');localStorage.removeItem('prolearning-website-admin-session')}catch{};window.history.pushState({},'',publicBase());setView('home')}
 function openSystemAdmin(){window.open(publicBase()+'?system-admin=1','_blank','noopener,noreferrer')}
 if(view==='website-admin-login')return <WebsiteAdminLogin schoolId={schoolId} onBack={leaveAdmin} onSystemAdmin={openSystemAdmin} onSuccess={onLogin}/>;
 if(view==='system-admin-login')return <PublicFormPage title="System Administrator Login" onBack={()=>{window.history.replaceState({},'',publicBase());setView('home')}} schoolId={SCHOOL_ID}><LoginForm data={data} setData={setData} onLogin={onLogin} initialRole="System Admin" schoolId={SCHOOL_ID}/></PublicFormPage>;
 if(view==='login')return <PublicFormPage title="Welcome back" onBack={()=>setView('home')} schoolId={schoolId}><LoginForm data={data} setData={setData} onLogin={onLogin} schoolId={schoolId} onSchoolChange={switchSchool}/></PublicFormPage>;
 if(view==='register')return <PublicFormPage title="Create your school account" onBack={()=>setView('home')} schoolId={schoolId}><RegisterForm data={data} setData={setData} onDone={()=>setView('home')} schoolId={schoolId} onSchoolChange={switchSchool}/></PublicFormPage>;
 const common={site,school:selectedSchool,schoolId,onBack:()=>setView('home'),onLogin:()=>setView('login')};
 if(view==='find')return <div className={'public '+(schoolId===BETHEL_SCHOOL_ID?'bethelTheme':'kashaliTheme')}><FlagWatermark/><div className="dualSchoolBadges"><div><img src={schoolId===BETHEL_SCHOOL_ID?'./bethel-logo.jpg':'./school-logo.png'} alt=""/><span>{schoolId===BETHEL_SCHOOL_ID?'BETHEL':'KA-SHALI'}</span></div><div><img src={schoolId===BETHEL_SCHOOL_ID?'./school-logo.png':'./bethel-logo.jpg'} alt=""/><span>{schoolId===BETHEL_SCHOOL_ID?'KA-SHALI':'BETHEL'}</span></div></div><PublicHeader go={setView} schoolId={schoolId} onSchoolChange={choose}/><SchoolProfile {...common}/><PublicFooter site={site} go={setView} schoolId={schoolId}/></div>;
 if(view==='courses')return <div className={'public '+(schoolId===BETHEL_SCHOOL_ID?'bethelTheme':'kashaliTheme')}><FlagWatermark/><div className="dualSchoolBadges"><div><img src={schoolId===BETHEL_SCHOOL_ID?'./bethel-logo.jpg':'./school-logo.png'} alt=""/><span>{schoolId===BETHEL_SCHOOL_ID?'BETHEL':'KA-SHALI'}</span></div><div><img src={schoolId===BETHEL_SCHOOL_ID?'./school-logo.png':'./bethel-logo.jpg'} alt=""/><span>{schoolId===BETHEL_SCHOOL_ID?'KA-SHALI':'BETHEL'}</span></div></div><PublicHeader go={setView} schoolId={schoolId} onSchoolChange={choose}/><CoursesClasses site={site} go={setView} schoolId={schoolId}/><PublicFooter site={site} go={setView} schoolId={schoolId}/></div>;
 if(view==='gallery')return <div className={'public '+(schoolId===BETHEL_SCHOOL_ID?'bethelTheme':'kashaliTheme')}><FlagWatermark/><div className="dualSchoolBadges"><div><img src={schoolId===BETHEL_SCHOOL_ID?'./bethel-logo.jpg':'./school-logo.png'} alt=""/><span>{schoolId===BETHEL_SCHOOL_ID?'BETHEL':'KA-SHALI'}</span></div><div><img src={schoolId===BETHEL_SCHOOL_ID?'./school-logo.png':'./bethel-logo.jpg'} alt=""/><span>{schoolId===BETHEL_SCHOOL_ID?'KA-SHALI':'BETHEL'}</span></div></div><PublicHeader go={setView} schoolId={schoolId} onSchoolChange={choose}/><GalleryPage site={site} go={setView} schoolId={schoolId}/><PublicFooter site={site} go={setView} schoolId={schoolId}/></div>;
 return <div className={'public '+(schoolId===BETHEL_SCHOOL_ID?'bethelTheme':'kashaliTheme')}><FlagWatermark/><div className="dualSchoolBadges"><div><img src={schoolId===BETHEL_SCHOOL_ID?'./bethel-logo.jpg':'./school-logo.png'} alt=""/><span>{schoolId===BETHEL_SCHOOL_ID?'BETHEL':'KA-SHALI'}</span></div><div><img src={schoolId===BETHEL_SCHOOL_ID?'./school-logo.png':'./bethel-logo.jpg'} alt=""/><span>{schoolId===BETHEL_SCHOOL_ID?'KA-SHALI':'BETHEL'}</span></div></div><PublicHeader go={setView} schoolId={schoolId} onSchoolChange={choose}/><Home site={site} go={setView} schoolId={schoolId}/><PublicFooter site={site} go={setView} schoolId={schoolId}/></div>;
}
function PublicHeader({go,schoolId,onSchoolChange}){
 const scrollTo=id=>{const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});else{go('home');setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'}),80)}};
 const bethel=schoolId===BETHEL_SCHOOL_ID; const other=bethel?SCHOOL_ID:BETHEL_SCHOOL_ID;
 return <header className="ksSiteHeader"><div className="ksHeaderInner">
  <button className="ksBrand" onClick={()=>go('home')} aria-label={(bethel?BETHEL_SCHOOL_NAME:SCHOOL_NAME)+' home'}><img src={bethel?'./bethel-logo.jpg':'./school-logo.png'} alt={bethel?BETHEL_SCHOOL_NAME:SCHOOL_NAME}/><span><strong>{bethel?'BETHEL PRO-LEARNING':'KA-SHALI PRO-LEARNING'}</strong><small>CHRISTIAN ACADEMY</small></span></button>
  <nav className="ksMainNav" aria-label="Main navigation"><button className="active" onClick={()=>go('home')}>Home</button><button onClick={()=>go('find')}>About</button><button onClick={()=>go('courses')}>Courses</button><button onClick={()=>go('gallery')}>Gallery</button><button onClick={()=>scrollTo('ksContact')}>Contact</button></nav>
  <div className="ksHeaderActions"><button className="schoolSwitchBtn" onClick={()=>onSchoolChange(other)}>{other===BETHEL_SCHOOL_ID?'Switch to Bethel':'Switch to Ka-Shali'}</button><button className="ksLoginBtn" onClick={()=>go('login')}>Portal Login</button><button className="ksRegisterBtn" onClick={()=>go('register')}>Register</button></div>
 </div></header>}
function Home({site,go,schoolId}){
 const bethel=schoolId===BETHEL_SCHOOL_ID; const displayName=bethel?BETHEL_SCHOOL_NAME:SCHOOL_NAME; const displayShort=bethel?'BETHEL':'KA-SHALI';
 const slides=site.heroSlides?.length?site.heroSlides:WEBSITE_DEFAULTS.heroSlides; const [slide,setSlide]=useState(0);
 useEffect(()=>{const t=setInterval(()=>setSlide(x=>(x+1)%slides.length),6000);return()=>clearInterval(t)},[slides.length]); const current=slides[Math.min(slide,slides.length-1)];
 return <main className="ksProfessionalHome">
  <section className="ksHeroPro" aria-label="School highlights">
   {slides.map((item,i)=><div key={item.id||item.image+i} className={'ksHeroSlide '+(i===slide?'active':'')}><img src={item.image} alt={item.title||SCHOOL_NAME}/><div className="ksHeroOverlay"/></div>)}
   <button className="ksHeroArrow left" onClick={()=>setSlide(x=>(x-1+slides.length)%slides.length)} aria-label="Previous slide"><ChevronLeft size={25}/></button><button className="ksHeroArrow right" onClick={()=>setSlide(x=>(x+1)%slides.length)} aria-label="Next slide"><ChevronRight size={25}/></button>
   <div className="ksHeroContent"><span className="ksHeroEyebrow">{current.eyebrow}</span><h1>{current.title}</h1><p>{current.text}</p><div className="ksHeroButtons"><button className="ksGoldBtn" onClick={()=>go('register')}>Enrol at {displayShort} <ChevronRight size={17}/></button><button className="ksOutlineBtn" onClick={()=>go('find')}>Discover our school <ChevronRight size={17}/></button></div></div>
   <div className="ksHeroBadge"><img src={bethel?'./bethel-logo.jpg':'./school-logo.png'} alt={displayName}/></div><div className="ksHeroDots">{slides.map((_,i)=><button key={i} className={i===slide?'active':''} onClick={()=>setSlide(i)} aria-label={'Show slide '+(i+1)}/>)}</div>
  </section>
  <section className="ksWelcomeSection"><div className="ksSectionIntro"><span className="ksEyebrow">WELCOME TO {displayShort}</span><h2>{site.welcomeTitle}</h2><p>{site.welcomeText}</p></div><div className="ksReasonGrid">{(site.reasons||[]).slice(0,3).map((r,i)=><article key={r.title+i}><div className="ksReasonIcon">{i===0?<GraduationCap/>:i===1?<ShieldCheck/>:<Users/>}</div><h3>{r.title}</h3><p>{r.text}</p></article>)}</div></section>
  <section className="ksAboutHome"><div className="ksAboutImage"><img src="./gallery/school-group-1.jpg" alt={displayName+' school community'}/></div><div className="ksAboutCopy"><span className="ksEyebrow">ABOUT THE SCHOOL</span><h2>{site.aboutTitle}</h2><p>{site.aboutText}</p><div className="ksAboutActions"><button className="ksDarkBtn" onClick={()=>go('find')}>About the school <ChevronRight size={17}/></button><button className="ksTextBtn" onClick={()=>go('courses')}>View courses & classes <ChevronRight size={17}/></button></div></div></section>
  <section className="ksAdmissionBand"><div><span className="ksEyebrow light">ADMISSIONS</span><h2>{site.admissionTitle}</h2><p>{site.admissionText}</p></div><button className="ksGoldBtn" onClick={()=>go('register')}>Start an application <ChevronRight size={17}/></button></section>
  <section className="ksContactSection" id="ksContact"><div className="ksContactIntro"><span className="ksEyebrow">CONTACT THE SCHOOL</span><h2>Speak to {displayShort}.</h2><p>For admissions, programmes and school enquiries, contact the school directly.</p></div><div className="ksContactCards"><a href={`https://wa.me/${String(site.phone1||'').replace(/\D/g,'')}`} target="_blank" rel="noreferrer"><MessageCircle/><span><b>WhatsApp / Call</b><strong>{site.phone1}</strong></span></a><a href={`https://wa.me/${String(site.phone2||'').replace(/\D/g,'')}`} target="_blank" rel="noreferrer"><MessageCircle/><span><b>WhatsApp / Call</b><strong>{site.phone2}</strong></span></a><a href={`mailto:${site.email}`}><Mail/><span><b>Email</b><strong>{site.email}</strong></span></a></div></section>
 </main>}
function SchoolProfile({site,school,onBack,onLogin,schoolId}){const s=school||seedSchool;const bethel=schoolId===BETHEL_SCHOOL_ID;const name=bethel?BETHEL_SCHOOL_NAME:SCHOOL_NAME;return <main className="schoolProfilePage"><section className="profileHero"><button className="backBtn" onClick={onBack}>← Back to home</button><img src={bethel?'./bethel-logo.jpg':'./school-logo.png'} alt={name}/><span className="ksEyebrow light">ABOUT THE SCHOOL</span><h1>{site.aboutTitle}</h1><p>{site.aboutText}</p></section><section className="profileBody"><div className="profileCopy"><h2>About {s.name}</h2><p>{site.aboutDetails}</p><p><b>Location:</b> {site.address||s.location}</p><p><b>Admissions:</b> {s.admission==='OPEN'?'Open for applications':'Contact the school for current admissions information.'}</p></div><div className="profileMotto"><img src={bethel?'./bethel-logo.jpg':'./school-logo.png'} alt={name}/><span>OUR MOTTO</span><h3>{site.motto}</h3></div></section><section className="profileCta"><h2>Ready to learn more?</h2><p>Explore the programmes or start an application.</p><div><button className="ksGoldBtn" onClick={()=>onLogin?.()}>Portal Login <ChevronRight size={17}/></button></div></section></main>}
function CoursesClasses({site,go,schoolId}){const bethel=schoolId===BETHEL_SCHOOL_ID;const displayShort=bethel?'BETHEL':'KA-SHALI';const courses=(site.courses||[]).filter(c=>c.visible!==false);return <main className="coursesPage"><section className="coursesHero"><button className="backBtn" onClick={()=>go('home')}>← Back to home</button><span className="ksEyebrow light">PROGRAMMES & COURSES</span><h1>Explore our learning programmes.</h1><p>Browse the programmes offered through {displayShort} Pro-Learning Christian Academy.</p></section><section className="coursesGridPro">{courses.map(c=><article key={c.id}><span>{c.category||'Programme'}</span><h2>{c.title}</h2><p>{c.description}</p>{c.fee!=null&&<strong>School fee: E {Number(c.fee).toLocaleString()}</strong>}{c.monthly!=null&&<small>Monthly option: E {Number(c.monthly).toLocaleString()}</small>}<button className="ksTextBtn" onClick={()=>go('register')}>Apply for this programme <ChevronRight size={16}/></button></article>)}</section></main>}
function GalleryPage({site,go,schoolId}){const bethel=schoolId===BETHEL_SCHOOL_ID;const displayShort=bethel?'BETHEL':'KA-SHALI';const photos=site.gallery||[];return <main className="galleryPage"><section className="galleryHero"><button className="backBtn" onClick={()=>go('home')}>← Back to home</button><span className="ksEyebrow light">GALLERY</span><h1>Life at {displayShort}.</h1><p>Explore photographs from the school website and see the people and community behind the school.</p></section><section className="galleryGridPro">{photos.map(p=><figure key={p.id||p.image}><img src={p.image} alt={p.title}/><figcaption><b>{p.title}</b><span>{p.text}</span></figcaption></figure>)}</section></main>}
function PublicFooter({site=WEBSITE_DEFAULTS,go,schoolId=SCHOOL_ID}){const bethel=schoolId===BETHEL_SCHOOL_ID;const name=bethel?BETHEL_SCHOOL_NAME:SCHOOL_NAME;return <footer className="ksSiteFooter"><div className="ksFooterContact"><a href={`https://wa.me/${String(site.phone1||'').replace(/\D/g,'')}`} target="_blank" rel="noreferrer"><MessageCircle/><span><b>WhatsApp</b><small>{site.phone1}</small></span></a><a href={`mailto:${site.email}`}><Mail/><span><b>Email</b><small>{site.email}</small></span></a></div><div className="ksFooterBrand"><img src={bethel?'./bethel-logo.jpg':'./school-logo.png'} alt={name}/><strong>{site.siteName||SCHOOL_NAME}</strong><span>{site.motto}</span></div><div className="ksFooterLinks"><button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>Back to top ↑</button><button onClick={()=>go?.('login')}>EduLink Portal</button><small>{site.address}</small></div></footer>}

function WebsiteAdminLogin({schoolId=SCHOOL_ID,onBack,onSystemAdmin,onSuccess}){const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');async function submit(){setError('');if(!email.trim()||!password)return setError('Enter your registered email and password.');setBusy(true);try{const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;const identity=await loadAppIdentity(data.user,schoolId,'Website Admin');onSuccess(identity)}catch(e){setError(e.message||'Website administrator sign-in failed.');try{await supabase.auth.signOut()}catch{}}finally{setBusy(false)}}async function forgotPassword(){setError('');if(!email.trim())return setError('Enter your registered email first.');setBusy(true);try{const url=new URL(location.href);url.search='?password-recovery=1&recovery-role=website_admin&school='+encodeURIComponent(schoolId);url.hash='';const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:url.toString()});if(error)throw error;setError('If this email belongs to a Website Admin account, a password-reset link has been sent. Check your inbox and spam folder.')}catch(e){setError(e.message||'Unable to request password reset.')}finally{setBusy(false)}}return <div className="websiteAdminShell"><div className="websiteAdminLogin"><button className="backBtn" onClick={onBack}>← Back to website</button><img src={schoolId===BETHEL_SCHOOL_ID?'./bethel-logo.jpg':'./school-logo.png'} alt="School logo"/><span className="eyebrow">WEBSITE ADMINISTRATION</span><h1>Website Control Panel</h1><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" onKeyDown={e=>e.key==='Enter'&&submit()}/></label><button className="primary full large" disabled={busy} onClick={submit}>{busy?'Signing in…':'Sign in to Website CMS'} <ChevronRight size={17}/></button><button type="button" className="textButton" disabled={busy||!email.trim()} onClick={forgotPassword}>Forgot Website Admin password?</button>{error&&<div className="error">{error}</div>}<button className="outline full" onClick={onSystemAdmin}>System Admin Login</button></div></div>}

function WebsiteAdmin({data,setData,onExit,onSystemAdmin,schoolId=SCHOOL_ID}){const site=data.websites?.[schoolId]||data.website||WEBSITE_DEFAULTS;const [tab,setTab]=useState('dashboard');const [msg,setMsg]=useState('');const [form,setForm]=useState(()=>JSON.parse(JSON.stringify(site)));const update=(patch)=>setForm(x=>({...x,...patch}));function save(patch=form){setData(prev=>({...prev,websites:{...(prev.websites||{}),[schoolId]:{...(prev.websites?.[schoolId]||{}),...patch}},...(schoolId===SCHOOL_ID?{website:{...prev.website,...patch}}:{})}));setMsg('Website changes saved successfully.');setTimeout(()=>setMsg(''),2500)}function reset(){if(confirm('Reset public website content to the V25 default content?')){const defaults=schoolId===BETHEL_SCHOOL_ID?BETHEL_WEBSITE_DEFAULTS:WEBSITE_DEFAULTS;setForm(JSON.parse(JSON.stringify(defaults)));save(defaults)}}function uploadImage(e,cb){const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>cb(reader.result);reader.readAsDataURL(file);e.target.value=''}
 const nav=[['dashboard','Overview'],['home','Home & Hero'],['about','About School'],['courses','Courses'],['gallery','Gallery'],['contact','Contact'],['admissions','Admissions'],['security','Security']];
 return <div className="websiteAdminShell"><aside className="websiteAdminSide"><div className="websiteAdminBrand"><img src={schoolId===BETHEL_SCHOOL_ID?'./bethel-logo.jpg':'./school-logo.png'} alt=""/><div><b>Website Admin</b><small>{schoolId===BETHEL_SCHOOL_ID?BETHEL_SCHOOL_NAME:SCHOOL_NAME}</small></div></div>{nav.map(([k,l])=><button key={k} className={tab===k?'active':''} onClick={()=>setTab(k)}>{l}</button>)}<div className="websiteAdminSideBottom"><button onClick={()=>{const base=location.pathname.replace(/\/website-admin\/?$/i,'').replace(/\/admin\/?$/i,'')||'/';window.open(base,'_blank','noopener,noreferrer')}}>View public website</button><button onClick={onSystemAdmin}><ShieldCheck size={16}/> System Admin Login</button><button onClick={onExit}>Sign out</button></div></aside><main className="websiteAdminMain"><header className="websiteAdminTop"><div><span className="eyebrow">PUBLIC WEBSITE MANAGEMENT</span><h1>{nav.find(n=>n[0]===tab)?.[1]||'Website Admin'}</h1></div><button className="outline" onClick={()=>save()}>Save all changes <Save size={16}/></button></header>{msg&&<div className="successBox">{msg}</div>}
 {tab==='dashboard'&&<WebsiteAdminOverview site={form} setTab={setTab}/>}
 {tab==='home'&&<WebsiteHomeEditor form={form} update={update} uploadImage={uploadImage} save={save}/>}
 {tab==='about'&&<WebsiteAboutEditor form={form} update={update} save={save}/>}
 {tab==='courses'&&<WebsiteCoursesEditor form={form} setForm={setForm} save={save}/>}
 {tab==='gallery'&&<WebsiteGalleryEditor form={form} setForm={setForm} uploadImage={uploadImage} save={save}/>}
 {tab==='contact'&&<WebsiteContactEditor form={form} update={update} save={save}/>}
 {tab==='admissions'&&<WebsiteAdmissionsEditor form={form} update={update} save={save}/>}
 {tab==='security'&&<WebsiteAdminSecurity schoolId={schoolId}/>}
 </main></div>}
function WebsiteAdminSecurity(){return <div className="websiteEditor"><Panel title="Website administrator security"><p className="muted">Website CMS security settings will be restored after the CMS is connected to Supabase permissions. Browser-only password storage has been removed.</p></Panel></div>}

function WebsiteAdminOverview({site,setTab}){const cards=[['home','Home','Hero slides, welcome message and school highlights.'],['about','About School','School description, details and motto.'],['courses','Courses','Programme names, fees, descriptions and visibility.'],['gallery','Gallery','Public gallery photographs and captions.'],['contact','Contact','WhatsApp, email and school address.'],['admissions','Admissions','Public admissions message and call-to-action.']];return <div className="websiteAdminCards">{cards.map(([k,t,d])=><button key={k} onClick={()=>setTab(k)}><span>{t}</span><small>{d}</small><ChevronRight/></button>)}</div>}
function WebsiteHomeEditor({form,update,uploadImage,save}){const slides=form.heroSlides||[];function changeSlide(i,patch){update({heroSlides:slides.map((x,n)=>n===i?{...x,...patch}:x)})}function add(){update({heroSlides:[...slides,{id:uid('H'),image:'./school-people.jpg',eyebrow:'KA-SHALI',title:'New school highlight',text:'Add a message for visitors.'}]})}function remove(i){if(slides.length<=1)return;update({heroSlides:slides.filter((_,n)=>n!==i)})}return <div className="websiteEditor"><Panel title="Home content"><label>Welcome heading<input value={form.welcomeTitle||''} onChange={e=>update({welcomeTitle:e.target.value})}/></label><label>Welcome text<textarea rows="4" value={form.welcomeText||''} onChange={e=>update({welcomeText:e.target.value})}/></label></Panel><Panel title="Hero slides"><div className="adminSlideList">{slides.map((s,i)=><div className="adminSlide" key={s.id||i}><div className="adminSlideImage"><img src={s.image} alt=""/></div><div className="adminSlideFields"><label>Eyebrow<input value={s.eyebrow||''} onChange={e=>changeSlide(i,{eyebrow:e.target.value})}/></label><label>Title<input value={s.title||''} onChange={e=>changeSlide(i,{title:e.target.value})}/></label><label>Message<textarea rows="3" value={s.text||''} onChange={e=>changeSlide(i,{text:e.target.value})}/></label><label>Image<input type="file" accept="image/*" onChange={e=>uploadImage(e,v=>changeSlide(i,{image:v}))}/></label><button className="small danger" onClick={()=>remove(i)}><Trash2 size={14}/> Remove slide</button></div></div>)}</div><button className="primary" onClick={add}><Plus size={16}/> Add hero slide</button><button className="outline" onClick={()=>save()}>Save Home changes <Save size={16}/></button></Panel></div>}
function WebsiteAboutEditor({form,update,save}){return <div className="websiteEditor"><Panel title="About the school"><label>Page title<input value={form.aboutTitle||''} onChange={e=>update({aboutTitle:e.target.value})}/></label><label>Introduction<textarea rows="5" value={form.aboutText||''} onChange={e=>update({aboutText:e.target.value})}/></label><label>Full details<textarea rows="8" value={form.aboutDetails||''} onChange={e=>update({aboutDetails:e.target.value})}/></label><label>School motto<input value={form.motto||''} onChange={e=>update({motto:e.target.value})}/></label><button className="primary" onClick={()=>save()}><Save size={16}/> Save About changes</button></Panel></div>}
function WebsiteCoursesEditor({form,setForm,save}){const list=form.courses||[];function change(i,patch){setForm(x=>({...x,courses:list.map((c,n)=>n===i?{...c,...patch}:c)}))}return <div className="websiteEditor"><Panel title="Public courses & programmes"><p className="muted">These are the programmes visitors see on the public Courses page. EduLink academic functions are not changed by this editor.</p><div className="adminCourseList">{list.map((c,i)=><div className="adminCourse" key={c.id||i}><label>Programme<input value={c.title||''} onChange={e=>change(i,{title:e.target.value})}/></label><label>Category<input value={c.category||''} onChange={e=>change(i,{category:e.target.value})}/></label><label>Description<textarea rows="3" value={c.description||''} onChange={e=>change(i,{description:e.target.value})}/></label><label>Fee<input type="number" value={c.fee??''} onChange={e=>change(i,{fee:e.target.value===''?null:Number(e.target.value)})}/></label><label className="checkLine"><input type="checkbox" checked={c.visible!==false} onChange={e=>change(i,{visible:e.target.checked})}/> Display publicly</label></div>)}</div><button className="primary" onClick={()=>save()}><Save size={16}/> Save Courses</button></Panel></div>}
function WebsiteGalleryEditor({form,setForm,uploadImage,save}){const list=form.gallery||[];function change(i,patch){setForm(x=>({...x,gallery:list.map((g,n)=>n===i?{...g,...patch}:g)}))}function add(){setForm(x=>({...x,gallery:[...list,{id:uid('G'),image:'./school-people.jpg',title:'New school photo',text:'Add a caption for visitors.'}]}))}return <div className="websiteEditor"><Panel title="Public gallery"><div className="adminGalleryList">{list.map((g,i)=><div className="adminGalleryItem" key={g.id||i}><img src={g.image} alt=""/><label>Title<input value={g.title||''} onChange={e=>change(i,{title:e.target.value})}/></label><label>Caption<textarea rows="2" value={g.text||''} onChange={e=>change(i,{text:e.target.value})}/></label><label>Replace image<input type="file" accept="image/*" onChange={e=>uploadImage(e,v=>change(i,{image:v}))}/></label><button className="small danger" onClick={()=>setForm(x=>({...x,gallery:list.filter((_,n)=>n!==i)}))}><Trash2 size={14}/> Remove</button></div>)}</div><button className="primary" onClick={add}><Plus size={16}/> Add photo</button><button className="outline" onClick={()=>save()}><Save size={16}/> Save Gallery</button></Panel></div>}
function WebsiteContactEditor({form,update,save}){return <div className="websiteEditor"><Panel title="Contact details"><label>School name<input value={form.siteName||''} onChange={e=>update({siteName:e.target.value})}/></label><label>Address<input value={form.address||''} onChange={e=>update({address:e.target.value})}/></label><label>WhatsApp / Call 1<input value={form.phone1||''} onChange={e=>update({phone1:e.target.value})}/></label><label>WhatsApp / Call 2<input value={form.phone2||''} onChange={e=>update({phone2:e.target.value})}/></label><label>Email<input type="email" value={form.email||''} onChange={e=>update({email:e.target.value})}/></label><button className="primary" onClick={()=>save()}><Save size={16}/> Save Contact details</button></Panel></div>}
function WebsiteAdmissionsEditor({form,update,save}){return <div className="websiteEditor"><Panel title="Admissions content"><label>Heading<input value={form.admissionTitle||''} onChange={e=>update({admissionTitle:e.target.value})}/></label><label>Public message<textarea rows="5" value={form.admissionText||''} onChange={e=>update({admissionText:e.target.value})}/></label><button className="primary" onClick={()=>save()}><Save size={16}/> Save Admissions</button></Panel></div>}

function PublicFormPage({title,onBack,children,schoolId=SCHOOL_ID}){return <div className={"public publicFull "+(schoolId===BETHEL_SCHOOL_ID?"bethelTheme":"kashaliTheme")}><FlagWatermark/><header className="publicHeader"><button className="backBtn" onClick={onBack}>← Back</button><Logo schoolId={schoolId}/><span className="offlineBadge">{schoolId===BETHEL_SCHOOL_ID?'BETHEL':'KA-SHALI'} WEB PORTAL</span></header><main className="fullFormWrap"><div className="fullFormCard"><span className="eyebrow">{schoolId===BETHEL_SCHOOL_ID?BETHEL_SCHOOL_NAME:SCHOOL_NAME}</span><h1>{title}</h1>{children}</div></main><PublicFooter schoolId={schoolId}/></div>}

const PUBLIC_LOGIN_ROLES=['Principal','Deputy Principal','Teacher','Accountant','Secretary','Parent','Student'];

function LoginForm({onLogin,initialRole=null,schoolId=SCHOOL_ID,onSchoolChange}){
 const [role,setRole]=useState(initialRole||'Student');const [email,setEmail]=useState('');const [pw,setPw]=useState('');const [err,setErr]=useState('');const [busy,setBusy]=useState(false);
 async function submit(){setErr('');if(!email.trim()||!pw)return setErr('Enter your email address and password.');setBusy(true);try{const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password:pw});if(error)throw error;const identity=await loadAppIdentity(data.user,schoolId,role);onLogin(identity)}catch(e){setErr(e.message||'Sign-in failed. Check your email and password.');try{await supabase.auth.signOut()}catch{}}finally{setBusy(false)}}
 return <>{!initialRole&&<label className="schoolSelectField">School<select value={schoolId} onChange={e=>onSchoolChange?.(e.target.value)}><option value={SCHOOL_ID}>Ka-Shali Pro-Learning Christian Academy</option><option value={BETHEL_SCHOOL_ID}>Bethel Pro-Learning Christian Academy</option></select></label>}{!initialRole&&<div className="roleSelectGrid">{PUBLIC_LOGIN_ROLES.map(r=><button type="button" key={r} className={role===r?'roleChoice active':'roleChoice'} onClick={()=>setRole(r)}>{r}</button>)}</div>}<label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Your registered email" autoComplete="username"/></label><label>Password<input type="password" value={pw} onChange={e=>setPw(e.target.value)} autoComplete="current-password" onKeyDown={e=>e.key==='Enter'&&submit()}/></label><button className="primary full large" disabled={busy} onClick={submit}>{busy?'Signing in…':'Sign in securely'} <ChevronRight size={17}/></button><button type="button" className="textButton" disabled={busy||!email.trim()} onClick={async()=>{setErr('');setBusy(true);try{const url=new URL(location.href);url.search=initialRole==='System Admin'?'?password-recovery=1&recovery-role=system_admin':'?password-recovery=1&recovery-role=school';url.hash='';const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:url.toString()});if(error)throw error;setErr('If this email belongs to an account, a password-reset link has been sent. Check your inbox and spam folder.')}catch(e){setErr(e.message||'Unable to request password reset.')}finally{setBusy(false)}}}>Forgot password?</button><p className="muted" style={{fontSize:'.85rem'}}>Sign-in and password recovery are handled securely by Supabase.</p>{err&&<div className="error">{err}</div>}</>}

function RegisterForm({onDone,schoolId=SCHOOL_ID}){return <div className="successBox"><div><b>Online account registration is temporarily paused.</b><p>We are moving account creation and approval to secure Supabase authentication. Please contact the school office to request an account while this setup is completed.</p></div><button className="primary full" onClick={onDone}>Return to website</button></div>}

async function persistLocalFile(value){return value}
function compressImage(file,maxSize=900,quality=.66){
  return new Promise(resolve=>{
    if(!file?.type?.startsWith('image/')) return resolve(null);
    const img=new Image();
    const reader=new FileReader();
    let settled=false;
    const done=value=>{if(!settled){settled=true;resolve(value)}};
    reader.onerror=()=>done(null);
    img.onerror=()=>done(null);
    img.onload=()=>{
      try{
        const w=Number(img.naturalWidth||img.width||0),h=Number(img.naturalHeight||img.height||0);
        if(!w||!h)return done(null);
        const scale=Math.min(1,maxSize/Math.max(w,h));
        const c=document.createElement('canvas');
        c.width=Math.max(1,Math.round(w*scale));
        c.height=Math.max(1,Math.round(h*scale));
        const ctx=c.getContext('2d');
        if(!ctx)return done(null);
        ctx.drawImage(img,0,0,c.width,c.height);
        done(c.toDataURL('image/jpeg',quality));
      }catch{done(null)}
    };
    reader.onload=()=>{try{img.src=reader.result}catch{done(null)}};
    try{reader.readAsDataURL(file)}catch{done(null)}
  });
}

function PhotoCapture({label='Photo',value,onValue,camera=false}){
  const cameraInput=useRef();
  const fileInput=useRef();
  async function readFile(file){
    if(!file)return;
    const compressed=await compressImage(file,900,.66);
    if(compressed){
      onValue(compressed);
      return;
    }
    const reader=new FileReader();
    reader.onload=()=>{
      if(reader.result)onValue(reader.result);
    };
    reader.onerror=()=>alert('The selected photo could not be read. Please choose the photo again.');
    reader.readAsDataURL(file);
  }
  return <label className="uploadField">{label}<div className="scanField"><div className="fileStatus">{value?<><Paperclip size={15}/><span>Photo selected</span></>:<span>Nothing attached yet</span>}</div><div className="scanActions">{camera&&<button type="button" className="captureBtn" onClick={()=>cameraInput.current?.click()}><Camera size={15}/> Camera</button>}<button type="button" className="captureBtn" onClick={()=>fileInput.current?.click()}><Upload size={15}/> Choose photo</button></div><input ref={cameraInput} className="fileOverlay" type="file" accept="image/*" capture="environment" onChange={e=>{readFile(e.target.files?.[0]);e.target.value=''}}/><input ref={fileInput} className="fileOverlay" type="file" accept="image/*" onChange={e=>{readFile(e.target.files?.[0]);e.target.value=''}}/></div></label>
}

function FileCapture({label,accept='image/*,.pdf',value,onValue,camera=false}){
  const cameraInput=useRef(null),fileInput=useRef(null);
  function readFile(file){
    if(!file)return;
    const reader=new FileReader();
    reader.onload=()=>{
      const result=String(reader.result||'');
      if(result)onValue(result);
    };
    reader.onerror=()=>alert('The selected document could not be read. Please choose it again.');
    reader.readAsDataURL(file);
  }
  return <label className="uploadField">
    {label}
    <div className="scanField">
      <div className="fileStatus">
        {value?<><Paperclip size={15}/><span>{value.startsWith('data:image')?'Image/document selected':'Document selected'}</span></>:<span>Nothing attached yet</span>}
      </div>
      <div className="scanActions">
        {camera&&<button type="button" className="captureBtn" onClick={()=>cameraInput.current?.click()}><Camera size={15}/> Camera</button>}
        <button type="button" className="captureBtn" onClick={()=>fileInput.current?.click()}><Upload size={15}/> Choose</button>
      </div>
      <input ref={cameraInput} className="fileOverlay" type="file" accept="image/*" capture="environment" onChange={e=>{readFile(e.target.files?.[0]);e.target.value=''}}/>
      <input ref={fileInput} className="fileOverlay" type="file" accept={accept} onChange={e=>{readFile(e.target.files?.[0]);e.target.value=''}}/>
    </div>
  </label>
}

function DocumentViewer({title,items,onClose}){const list=(Array.isArray(items)?items:items?[items]:[]).filter(Boolean);const [index,setIndex]=useState(0);if(!list.length)return null;const item=list[index];const isImage=item.startsWith('data:image')||item.match(/\.(png|jpe?g|webp)$/i);return <div className="documentViewer" role="dialog" aria-modal="true"><div className="documentViewerCard"><div className="documentViewerHead"><div><span className="eyebrow">SCHOOL DOCUMENT</span><h2>{title}</h2><small>Document {index+1} of {list.length}</small></div><button className="close" onClick={onClose}><X/></button></div><div className="documentPreview">{isImage?<img src={item} alt={title}/>:<iframe title={title} src={item}/>}</div><div className="documentViewerActions">{list.length>1&&<><button className="outline" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>Previous</button><button className="outline" disabled={index===list.length-1} onClick={()=>setIndex(i=>i+1)}>Next</button></>}<button className="primary" onClick={onClose}>Close document</button></div></div></div>}

function Profile({user,data,setData}){const staff=data.schools.flatMap(s=>s.staff||[]).find(st=>st.email===user.email);const current=data.pendingUsers.find(u=>u.id===user.id)||{...user,...staff};const [photo,setPhoto]=useState(current.photo||staff?.photo||'');const [details,setDetails]=useState({email:current.email||'',phone:current.phone||'',idNumber:current.idNumber||''});const [pw,setPw]=useState({current:'',newPassword:'',confirm:''});const [detailPw,setDetailPw]=useState('');const [msg,setMsg]=useState('');const [detailMsg,setDetailMsg]=useState('');const photoInput=useRef();function updateUser(patch){const users=data.pendingUsers.map(u=>u.id===current.id?{...u,...patch}:u);const schools=data.schools.map(s=>({...s,staff:(s.staff||[]).map(st=>st.email===current.email&&st.schoolId===user.schoolId?{...st,...patch}:st)}));setData({...data,pendingUsers:users,schools})}async function file(e){const file=e.target.files?.[0];if(!file)return;const compressed=await compressImage(file,1000,.8);if(compressed){setPhoto(compressed);updateUser({photo:compressed})}else{const r=new FileReader();r.onload=()=>{setPhoto(r.result);updateUser({photo:r.result})};r.readAsDataURL(file)}e.target.value=''}function changePassword(){setMsg('');if(pw.current!==current.password)return setMsg('Current password is incorrect.');if(!pw.newPassword||pw.newPassword!==pw.confirm)return setMsg('Enter a matching new password.');updateUser({password:pw.newPassword});setPw({current:'',newPassword:'',confirm:''});setMsg('Password changed successfully.')}function changeDetails(){setDetailMsg('');if(detailPw!==current.password)return setDetailMsg('Current password is incorrect.');if(!details.email)return setDetailMsg('Email is required.');updateUser(details);setDetailPw('');setDetailMsg('Profile details updated successfully.')}return <><HeaderBlock eyebrow="PROFILE" title="My Profile" text="Manage your account details, profile photo and security settings."/><div className="profileSettingsGrid profileSettingsPro"><Panel title="Profile photo"><div className="profilePhotoBox">{photo?<img src={photo} alt="Profile"/>:<div className="profilePhotoPlaceholder"><UserRound size={52}/></div>}<div className="profilePhotoMeta"><b>{current.name} {current.surname}</b><span>{current.role}</span></div><button className="outline" onClick={()=>photoInput.current?.click()}><Camera size={16}/> Change photo</button><input ref={photoInput} className="fileOverlay" type="file" accept="image/*" capture="user" onChange={file}/></div></Panel><Panel title="Change password"><div className="formStack"><label>Current password<input type="password" value={pw.current} onChange={e=>setPw({...pw,current:e.target.value})}/></label><label>New password<input type="password" value={pw.newPassword} onChange={e=>setPw({...pw,newPassword:e.target.value})}/></label><label>Confirm new password<input type="password" value={pw.confirm} onChange={e=>setPw({...pw,confirm:e.target.value})}/></label></div><button className="primary" onClick={changePassword}><LockKeyhole size={16}/> Change password</button>{msg&&<div className={msg.includes('successfully')?'successBox':'error'}>{msg}</div>}</Panel><Panel title="Change account details"><div className="formStack"><label>Email<input value={details.email} onChange={e=>setDetails({...details,email:e.target.value})}/></label><label>Mobile phone<input value={details.phone} onChange={e=>setDetails({...details,phone:e.target.value})}/></label><label>ID Number<input value={details.idNumber} onChange={e=>setDetails({...details,idNumber:e.target.value})}/></label><label>Current password to verify<input type="password" value={detailPw} onChange={e=>setDetailPw(e.target.value)} placeholder="Required for security"/></label></div><button className="primary" onClick={changeDetails}><ShieldCheck size={16}/> Save verified changes</button>{detailMsg&&<div className={detailMsg.includes('successfully')?'successBox':'error'}>{detailMsg}</div>}</Panel></div></>}

function Page({page,user,data,setData,setPage}){switch(page){case 'dashboard':return user.role==='System Admin'?<AdminControlCentre user={user} data={data} setPage={setPage}/>:<Dashboard user={user} data={data} setPage={setPage}/>;case 'website':return <WebsiteAdmin data={data} setData={setData} onExit={()=>supabase.auth.signOut()} onSystemAdmin={()=>setPage('dashboard')} schoolId={user.schoolId}/>;case 'schools':return <AdminSchools user={user} data={data} setData={setData}/>;case 'admissions':return <Admissions user={user} data={data} setData={setData}/>;case 'students':return <Students user={user} data={data}/>;case 'teachers':return <Teachers user={user} data={data} setData={setData}/>;case 'attendance':return <Attendance user={user} data={data} setData={setData}/>;case 'marks':return <Marks user={user} data={data} setData={setData}/>;case 'finance':return <Finance user={user} data={data} setData={setData}/>;case 'spaces':return <Spaces user={user} data={data} setData={setData}/>;case 'assignments':return <Assignments user={user} data={data} setData={setData}/>;case 'classroom':return <Classroom user={user} data={data} setData={setData}/>;case 'resources':return <Resources user={user} data={data} setData={setData}/>;case 'notifications':return <Notifications user={user} data={data} setData={setData}/>;case 'calendar':return <Calendar user={user} data={data} setData={setData}/>;case 'applications':return <ParentApplications user={user} data={data} setData={setData}/>;case 'fees':return <ParentFees user={user} data={data} setData={setData}/>;case 'reports':return <Reports user={user} data={data}/>;case 'feedback':return <Feedback user={user} data={data} setData={setData}/>;case 'results':return <AnnualResults user={user} data={data}/>;case 'users':return <UserApprovals user={user} data={data} setData={setData}/>;case 'profile':return <Profile user={user} data={data} setData={setData}/>;case 'settings':return <SettingsPage/>;default:return <Dashboard user={user} data={data} setPage={setPage}/>}}
function HeaderBlock({eyebrow,title,text,actions}){return <div className="pageHead"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{text&&<p>{text}</p>}</div>{actions}</div>}
function Panel({title,children}){return <section className="panel"><div className="panelTitle"><h2>{title}</h2></div>{children}</section>}
function Stat({label,value,icon:Icon}){return <div className="statCard"><div className="statIcon"><Icon size={20}/></div><div><strong>{value}</strong><span>{label}</span></div></div>}
function AdminControlCentre({user,data,setPage}){
 const schools=(data.schools||[]).filter(Boolean);
 const pending=(data.pendingSchools||[]).filter(Boolean);
 return <><HeaderBlock eyebrow="PLATFORM SYSTEM ADMIN" title="Pro-Learning platform administration" text="One platform-wide administrator account for school registration and verification across all Pro Learning schools."/><div className="statGrid"><Stat label="Registered schools" value={schools.length} icon={School}/><Stat label="Pending school registrations" value={pending.length} icon={Clock}/></div><Panel title="Platform administration"><div className="quickActions"><button className="outline" onClick={()=>setPage('schools')}><School/>School registration & verification</button><button className="outline" onClick={()=>setPage('profile')}><UserRound/>Admin profile</button></div></Panel><Panel title="Registered schools"><div className="activity">{schools.length?schools.map(s=><span key={s.id}><Building2/> {s.name||s.id} — {s.status||'Registered'}</span>):<span>No school registrations are currently visible.</span>}</div></Panel><Panel title="Access boundary"><div className="activity"><span><ShieldCheck/> This account can review school registration records across the platform.</span><span><LockKeyhole/> Learner, attendance, assessment, parent and finance records remain outside System Admin access.</span></div></Panel></>
}
function Dashboard({user,data,setPage}){const s=data.schools.find(x=>x.id===user.schoolId);const students=user.role==='Parent'?parentAcceptedStudents(user,data):user.role==='Student'?data.students.filter(x=>x.userId===user.id||x.email===user.email):data.students.filter(x=>x.schoolId===user.schoolId);const pending=s?data.applications.filter(a=>a.schoolId===s.id&&a.status==='PENDING').length:0;const avg=students.length?Math.round(students.reduce((a,x)=>a+avgStudent(x),0)/students.length):0;return <><HeaderBlock eyebrow={user.role.toUpperCase()} title={s?.name||'EduLink Control Centre'} text={user.role==='System Admin'?'Approve users before access is granted.':user.role==='Student'?'Your learning dashboard gives you quick access to marks, assignments, classroom chat and school events.':'Your role-based workspace is connected to school records.'}/><div className="statGrid"><Stat label="Learners" value={students.length} icon={Users}/>{['Principal','Deputy Principal'].includes(user.role)&&<Stat label="Pending applications" value={pending} icon={FileText}/>}<Stat label="Average performance" value={avg+'%'} icon={BarChart3}/><Stat label="Available spaces" value={s?totalSpaces(s):data.schools.length} icon={Boxes}/></div>{['Principal','Deputy Principal'].includes(user.role)&&<Panel title="Leadership workflow"><div className="quickActions"><button className="outline" onClick={()=>setPage('admissions')}><FileText/>Review applications</button><button className="outline" onClick={()=>setPage('teachers')}><UserCog/>Assign staff</button><button className="outline" onClick={()=>setPage('students')}><Users/>View learner tables</button><button className="outline" onClick={()=>setPage('attendance')}><CalendarCheck/>Attendance</button></div></Panel>}{user.role==='System Admin'&&<Panel title="Administration"><div className="quickActions"><button className="outline" onClick={()=>setPage('users')}><UserCheck/>Approve users</button></div></Panel>}<Panel title="Platform capabilities"><div className="activity"><span><ShieldCheck/> School records, teaching, learning and communication are protected by role-based access.</span><span><ScanLine/> Camera and document features are available where permitted.</span><span><LockKeyhole/> EduLink is delivered as a responsive web portal and uses browser storage for this frontend build.</span></div></Panel></>}
function AdminSchools({data,setData}){const [docs,setDocs]=useState(null);function approve(p){const school={...p,id:p.id,schoolId:p.id,status:'APPROVED',admission:'OPEN',subjects:p.subjects?.length?p.subjects:subjectsForType(p.type),staff:[],resources:[]};setData(prev=>({...prev,schools:[...prev.schools,school],pendingSchools:prev.pendingSchools.filter(x=>x.id!==p.id),notifications:[...prev.notifications,{id:uid('N'),title:'School approved',body:`${p.name} is now available to parents.`,audience:'all'}]}))}return <><HeaderBlock eyebrow="SCHOOL MANAGEMENT" title="School verification" text="Review school details and verification documents before approval."/><Panel title="Pending schools">{data.pendingSchools.length?<Table headers={['School','Type','Centre','Structure','Verification','Action']} rows={data.pendingSchools.map(p=>[p.name,p.type,p.centre,(p.levels||[]).map(l=>l.name+' ('+l.classes.map(c=>c.name).join(', ')+')').join(' • '),p.document?<button className="small" onClick={()=>setDocs({title:p.name+' — verification document',items:p.document})}><Eye size={14}/> View</button>:<span className="muted">Missing</span>,<div className="rowActions"><button className="small good" onClick={()=>approve(p)}>Approve</button><button className="small danger" onClick={()=>setData(prev=>({...prev,pendingSchools:prev.pendingSchools.filter(x=>x.id!==p.id)}))}>Reject</button></div>])}/>:<Empty text="No pending school registrations."/>}</Panel><Panel title="Approved schools"><Table headers={['School','Centre','Type','Grades / Forms','Action']} rows={data.schools.map(s=>[s.name,s.centre,s.type,(s.levels||[]).map(l=>l.name).join(', '),<button className="small danger" onClick={()=>{if(confirm(`Remove ${s.name} from registered schools?`))setData(prev=>({...prev,schools:prev.schools.filter(x=>x.id!==s.id),students:prev.students.filter(x=>x.schoolId!==s.id),notifications:[...prev.notifications,{id:uid('N'),title:'School removed',body:`${s.name} was removed by System Admin.`,audience:'all'}]}))}}>Remove</button>])}/></Panel>{docs&&<DocumentViewer title={docs.title} items={docs.items} onClose={()=>setDocs(null)}/>}</>}

function UserApprovals({user,data,setData}){
 const pendingUsers=Array.isArray(data?.pendingUsers)?data.pendingUsers.filter(Boolean).filter(u=>user.role==='System Admin'||u.schoolId===user.schoolId):[];
 const notifications=Array.isArray(data?.notifications)?data.notifications:[];
 const [docs,setDocs]=useState(null);
 function decide(u,status){
  if(!u||!u.id)return;
  const canApprove= user.role==='System Admin' || ['Principal','Deputy Principal'].includes(user.role) && ['Deputy Principal','Teacher','Secretary','Accountant','Parent','Student'].includes(u.role);
  if(!canApprove){alert('You do not have permission to approve this role.');return;}
  setData(prev=>{
   const users=Array.isArray(prev?.pendingUsers)?prev.pendingUsers:[];
   const schools=Array.isArray(prev?.schools)?prev.schools:[];
   const students=Array.isArray(prev?.students)?prev.students:[];
   const notes=Array.isArray(prev?.notifications)?prev.notifications:[];
   let next={...prev,pendingUsers:users.map(x=>x&&x.id===u.id?{...x,status}:x),notifications:[...notes,{id:uid('N'),title:'User registration '+String(status).toLowerCase(),body:`${u.name||''} ${u.surname||''} is ${String(status).toLowerCase()}.`,audience:u.email||'',schoolId:u.schoolId}]};
   if(status==='APPROVED'&&u.role==='Student'){
    const school=schools.find(s=>s?.id===u.schoolId)||null;
    const approvedApp=(prev.applications||[]).find(a=>a.schoolId===u.schoolId&&a.status==='APPROVED'&&a.className===u.className&&String(a.childName||'').trim().toLowerCase()===String(u.name||'').trim().toLowerCase()&&String(a.childSurname||'').trim().toLowerCase()===String(u.surname||'').trim().toLowerCase());
    if(approvedApp){
      const existing=students.find(st=>st.applicationId===approvedApp.id || (st.name||'').trim().toLowerCase()===String(u.name||'').trim().toLowerCase() && (st.surname||'').trim().toLowerCase()===String(u.surname||'').trim().toLowerCase() && st.className===u.className);
      const linked=existing?{...existing,userId:u.id,email:u.email||existing.email||'',photo:u.photo||existing.photo||'',documents:u.idDocument?[u.idDocument]:existing.documents||[]}:{id:uid('ST'),applicationId:approvedApp.id,userId:u.id,name:approvedApp.childName||u.name||'',surname:approvedApp.childSurname||u.surname||'',email:u.email||'',parentEmail:approvedApp.parentEmail||'',parentName:approvedApp.parentName||'',schoolId:u.schoolId,className:approvedApp.className||u.className||'',form:school?levelOfClass(school,approvedApp.className||u.className||''):'',photo:u.photo||approvedApp.photo||'',documents:u.idDocument?[u.idDocument]:(approvedApp.documents||[]),subjects:school?subjectsForClass(school,approvedApp.className||u.className||''):[],programId:school?(programForClass(school,approvedApp.className||u.className||'')?.id||''):'',assessments:[],attendanceRecords:[]};
      next.students=[...students.filter(st=>st.id!==existing?.id && st.userId!==u.id),linked];
    }
   }
   if(status==='APPROVED'&&u.role!=='Parent'&&u.role!=='Student'&&u.role!=='System Admin'){
    next.schools=schools.map(s=>s&&s.id===u.schoolId?{...s,staff:[...(Array.isArray(s.staff)?s.staff:[]).filter(st=>st&&st.email!==u.email),{id:u.id,name:u.name||'',surname:u.surname||'',role:u.role,email:u.email||'',phone:u.phone||'',assignments:[],photo:u.photo||'',idDocument:u.idDocument||''}]}:s);
   }
   return next;
  });
 }
 function removeStaff(st){
  if(!st||!confirm(`Remove ${st.name||''} ${st.surname||''} from the school?`))return;
  setData(prev=>({...prev,pendingUsers:(Array.isArray(prev?.pendingUsers)?prev.pendingUsers:[]).map(u=>u&&u.id===st.id?{...u,status:'REMOVED'}:u),schools:(Array.isArray(prev?.schools)?prev.schools:[]).map(s=>({...s,staff:(Array.isArray(s.staff)?s.staff:[]).filter(x=>x&&x.id!==st.id)})),notifications:[...(Array.isArray(prev?.notifications)?prev.notifications:[]),{id:uid('N'),title:'Staff member removed',body:`${st.name||''} ${st.surname||''} was removed by System Admin.`,audience:st.email||''}]}));
 }
 const pending=pendingUsers.filter(u=>u.status==='PENDING');
 return <>
  <HeaderBlock eyebrow="USER APPROVALS" title="Account approval" text="System Admin can approve all accounts. Once authorized, the Principal and Deputy Principal can approve operational school users."/>
  <Panel title="Pending registrations">
   {pending.length?<div className="tableWrap"><table><thead><tr><th>Name</th><th>School</th><th>Role</th><th>Email</th><th>Class</th><th>Verification</th><th>Actions</th></tr></thead><tbody>
    {pending.map(u=><tr key={u.id||u.email||Math.random()}>
     <td>{(u.name||'')+' '+(u.surname||'')}</td><td>{data.schools.find(s=>s.id===u.schoolId)?.name||u.schoolId||'—'}</td><td>{u.role||'—'}</td><td>{u.email||'—'}</td><td>{u.role==='Student'?(u.className||'—'):'—'}</td>
     <td><div className="rowActions">{u.idDocument&&<button className="small" onClick={()=>setDocs({title:(u.name||'User')+' — ID document',items:u.idDocument})}><Eye size={14}/> ID</button>}{u.photo&&<button className="small" onClick={()=>setDocs({title:(u.name||'User')+' — photo',items:u.photo})}><Eye size={14}/> Photo</button>}</div></td>
     <td><div className="rowActions">{(user.role==='System Admin'||(['Principal','Deputy Principal'].includes(user.role)&&['Deputy Principal','Teacher','Secretary','Accountant','Parent','Student'].includes(u.role)))?<><button className="small good" onClick={()=>decide(u,'APPROVED')}>Approve</button><button className="small danger" onClick={()=>decide(u,'DECLINED')}>Decline</button></>:<span className="muted">Not authorized</span>}</div></td>
    </tr>)}
   </tbody></table></div>:<Empty text="No pending user registrations."/>}
  </Panel>
  {docs&&<DocumentViewer title={docs.title} items={docs.items} onClose={()=>setDocs(null)}/>} 
 </>;
}
function ParentSchools({user,data,setData}){const [q,setQ]=useState('');const [school,setSchool]=useState(null);const list=data.schools.filter(s=>s.status==='APPROVED'&&(`${s.name} ${s.centre} ${s.location}`.toLowerCase().includes(q.toLowerCase())));return <><HeaderBlock eyebrow="SCHOOL DIRECTORY" title="Find a school" text="Approved schools only. The application uses each school's own grades, forms and classes."/><div className="searchBox"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="School name, Centre Number or location"/></div><div className="schoolGrid">{list.map(s=><div className="schoolCardPro signed" key={s.id}><div className="schoolCardTop"><div className="schoolLogoMini"><School/></div><span className="status approved">APPROVED</span></div><h3>{s.name}</h3><p>Centre {s.centre} • {s.location}</p><div className="cardMeta"><span>{totalSpaces(s)} available</span><span>E {Number(s.fees||0).toLocaleString()}</span></div><button className="primary smallWide" onClick={()=>setSchool(s)}>Start application</button></div>)}</div>{school&&<ParentApplicationForm user={user} school={school} data={data} setData={setData} onDone={()=>setSchool(null)}/>}</>}
function ParentApplicationForm({user,school,data,setData,onDone}){const [f,setF]=useState({childName:'',childSurname:'',className:'',photo:'',documents:[]});const levels=school.levels||[];const [msg,setMsg]=useState('');const [submitted,setSubmitted]=useState(false);function submit(){setMsg('');if(!f.childName.trim()||!f.childSurname.trim()||!f.className)return setMsg('Enter the learner name and choose the class.');const c=flattenClasses(school).find(x=>x.name===f.className);if(!c||Number(c.available)<=0)return setMsg('That class has no available space.');const selected=c;const a={id:uid('APP'),parentEmail:user.email,parentName:user.name,childName:f.childName.trim(),childSurname:f.childSurname.trim(),schoolId:user.schoolId,programId:selected?.programId||'',programLabel:selected?.name||f.className,form:selected?.level||levelOfClass(school,f.className),className:f.className,photo:f.photo,documents:Array.isArray(f.documents)?f.documents:[],status:'PENDING',createdAt:new Date().toISOString()};setData(prev=>{const applications=Array.isArray(prev?.applications)?prev.applications:[];const notifications=Array.isArray(prev?.notifications)?prev.notifications:[];const leaders=(Array.isArray(prev?.pendingUsers)?prev.pendingUsers:[]).filter(u=>u?.status==='APPROVED'&&(u.role==='Principal'||u.role==='Deputy Principal')&&u.schoolId===user.schoolId).map(u=>u.email).filter(Boolean);return {...prev,applications:[...applications,a],notifications:[...notifications,{id:uid('N'),title:'New learner application',body:`${user.name} applied for ${a.childName} at ${school.name}.`,audience:'admissions',schoolId:user.schoolId},...leaders.map(email=>({id:uid('N'),title:'New learner application',body:`${a.childName} has a new admission application for review.`,audience:email,schoolId:user.schoolId}))]}});setSubmitted(true)}if(submitted)return <div className="formPageOverlay"><div className="applicationCard applicationFormPro"><div className="successBox"><CheckCircle/><div><b>Application submitted.</b><p>Your learner application has been submitted to the school for review.</p></div></div><button className="primary full" onClick={onDone}>Done</button></div></div>;return <div className="formPageOverlay"><div className="applicationCard applicationFormPro"><div className="formPageHeader"><div><span className="eyebrow">ADMISSION APPLICATION</span><h2>{school.name}</h2><p className="muted">Complete the learner information and attach the required documents.</p></div><button className="close" onClick={onDone}><X/></button></div><div className="formSection"><h3>Learner information</h3><div className="formGrid"><label>Learner first name*<input value={f.childName} onChange={e=>setF({...f,childName:e.target.value})}/></label><label>Learner surname*<input value={f.childSurname} onChange={e=>setF({...f,childSurname:e.target.value})}/></label><label className="wide">Grade / Form and class*<select value={f.className} onChange={e=>setF({...f,className:e.target.value})}><option value="">Select class</option>{flattenClasses(school).map(c=><option key={c.name} value={c.name}>{c.name} — {c.available} spaces</option>)}</select></label></div></div><div className="formSection"><h3>Documents & photo</h3><div className="formGrid"><FileCapture label="Learner photo" accept="image/*" value={f.photo} onValue={v=>setF({...f,photo:v})} camera/><label>Previous report / transcript / supporting documents<div className="documentDropZone"><div><Paperclip size={18}/><span>{f.documents.length?`${f.documents.length} document${f.documents.length>1?'s':''} attached`:'Attach report, transcript or other document'}</span></div><button type="button" className="captureBtn" onClick={()=>document.getElementById('parent-doc-input').click()}><Upload size={15}/> Choose document</button><input id="parent-doc-input" className="fileOverlay" type="file" accept="image/*,.pdf" multiple onChange={e=>Array.from(e.target.files||[]).forEach(async file=>{const compressed=await compressImage(file);if(compressed)setF(x=>({...x,documents:[...x.documents,compressed]}));else{const r=new FileReader();r.onload=()=>setF(x=>({...x,documents:[...x.documents,r.result]}));r.readAsDataURL(file)}})}/></div></label></div></div>{msg&&<div className="error">{msg}</div>}<div className="formActions"><button className="outline" onClick={onDone}>Cancel</button><button className="primary" onClick={submit}>Submit application <ChevronRight size={17}/></button></div></div></div>}

function Admissions({user,data,setData}){const list=data.applications.filter(a=>a.schoolId===user.schoolId);const [selectedClass,setSelectedClass]=useState({});const [docs,setDocs]=useState(null);function decide(a,status,className=a.className){if(status!=='APPROVED'){setData(prev=>({...prev,applications:prev.applications.map(x=>x.id===a.id?{...x,status}:x),notifications:[...prev.notifications,{id:uid('N'),title:'Application decision',body:`${a.childName} application was ${status.toLowerCase()}.`,audience:a.parentEmail}]}));return}const school=data.schools.find(s=>s.id===user.schoolId);const c=flattenClasses(school).find(x=>x.name===className);if(!c||c.available<=0)return alert('No space in the selected class.');const already=data.students.some(st=>st.applicationId===a.id || (st.name||'').trim().toLowerCase()===(a.childName||'').trim().toLowerCase() && (st.surname||'').trim().toLowerCase()===(a.childSurname||'').trim().toLowerCase() && st.className===className);if(already)return setData(prev=>({...prev,applications:prev.applications.map(x=>x.id===a.id?{...x,status:'APPROVED',className}:x)}));const student={id:uid('ST'),applicationId:a.id,name:a.childName,surname:a.childSurname,parentEmail:a.parentEmail,parentName:a.parentName,schoolId:school.id,className,form:levelOfClass(school,className),photo:a.photo,documents:a.documents,subjects:subjectsForClass(school,className),programId:a.programId||programForClass(school,className)?.id||'',assessments:[],attendanceRecords:[]};const levels=school.levels.map(l=>({...l,classes:l.classes.map(x=>x.name===className?{...x,available:Math.max(0,Number(x.available)-1)}:x)}));setData(prev=>({...prev,applications:prev.applications.map(x=>x.id===a.id?{...x,status:'APPROVED',className,approvedBy:user.email,approvedAt:new Date().toISOString()}:x),schools:prev.schools.map(s=>s.id===school.id?{...s,levels}:s),students:[...prev.students,student],notifications:[...prev.notifications,{id:uid('N'),title:'Application accepted',body:`${a.childName} was accepted into ${className}.`,audience:a.parentEmail},{id:uid('N'),title:'New learner enrolled',body:`${a.childName} is now on the ${className} register.`,audience:school.id}]}))}return <><HeaderBlock eyebrow="ADMISSIONS" title="Applications" text="Review learner applications, verify documents and assign accepted learners to an actual class."/><Panel title="Applications">{list.length?<Table headers={['Parent','Learner','Applied class','Documents','Status','Decision']} rows={list.map(a=>[a.parentName,a.childName+' '+a.childSurname,a.className,<>{a.documents?.length?<button className="small" onClick={()=>setDocs({title:a.childName+' '+a.childSurname+' — application documents',items:a.documents})}><Eye size={14}/> View</button>:<span className="muted">None</span>}{a.photo&&<button className="small" onClick={()=>setDocs({title:a.childName+' '+a.childSurname+' — learner photo',items:a.photo})}><Eye size={14}/> Photo</button>}</>,<Status status={a.status}/>,a.status==='PENDING'?<div className="rowActions"><select value={selectedClass[a.id]||a.className} onChange={e=>setSelectedClass({...selectedClass,[a.id]:e.target.value})}>{flattenClasses(data.schools.find(s=>s.id===user.schoolId)).filter(c=>Number(c.available)>0).map(c=><option value={c.name} key={c.name}>{c.name}</option>)}</select><button className="small good" onClick={()=>decide(a,'APPROVED',selectedClass[a.id]||a.className)}>Accept & assign</button><button className="small" onClick={()=>decide(a,'WAITLIST')}>Waitlist</button><button className="small danger" onClick={()=>decide(a,'DECLINED')}>Decline</button></div>:'—'])}/>:<Empty text="No applications yet."/>}</Panel>{docs&&<DocumentViewer title={docs.title} items={docs.items} onClose={()=>setDocs(null)}/>}</>}

function Students({user,data}){
 const schools=Array.isArray(data?.schools)?data.schools:[];const all=Array.isArray(data?.students)?data.students.filter(Boolean):[];const school=schools.find(s=>s?.id===user.schoolId)||schools[0];
 const teacherClasses=user.role==='Teacher'?teacherAssignments(school,user).filter(Boolean).map(a=>a.className).filter(Boolean):[];
 const list=user.role==='Teacher'?all.filter(s=>teacherClasses.includes(s.className)):all.filter(s=>s.schoolId===school?.id);
 const classes=[...new Set(list.map(s=>s.className).filter(Boolean))];
 return <><HeaderBlock eyebrow="LEARNER REGISTER" title="Learners by class" text="Learners are shown according to your role and teaching assignments."/>{classes.map(cls=><Panel key={cls} title={cls}><div className="tableWrap"><table><thead><tr><th>Learner</th><th>Class</th><th>Subjects</th><th>Average</th><th>Attendance</th></tr></thead><tbody>{list.filter(s=>s.className===cls).map(st=><tr key={st.id}><td><b>{st.name||''} {st.surname||''}</b></td><td>{st.className||'—'}</td><td>{Array.isArray(st.subjects)?st.subjects.join(', '):'—'}</td><td>{avgStudent(st)}%</td><td>{attendanceRate(st)}%</td></tr>)}</tbody></table></div></Panel>)}{!classes.length&&<Empty text="No enrolled learners are available for your account."/>}</>}

function LearnerMarksTable({user,data,setData,students,leadership=false}){const school=(data?.schools||[]).find(s=>s?.id===user.schoolId)||(data?.schools||[])[0];const subs=schoolSubjects(school);const rows=Array.isArray(students)?students.filter(Boolean):[];return <div className="tableWrap"><table><thead><tr><th>Learner</th>{subs.map(s=><th key={s}>{s}</th>)}<th>Aggregate</th><th>Class Teacher Comment</th><th>Principal Comment</th></tr></thead><tbody>{rows.map(st=><tr key={st.id}><td><b>{st.name||''} {st.surname||''}</b></td>{subs.map(sub=>{const a=latestAssessment(st,sub);return <td key={sub}>{a?.mark??'—'}</td>})}<td>{aggregate(st)}</td><td>{st.classTeacherComment||'—'}</td><td>{st.principalComment||'—'}</td></tr>)}</tbody></table></div>}
function Teachers({user,data,setData}){
 const school=data.schools.find(s=>s.id===user.schoolId);
 const canManage=['Principal','Deputy Principal'].includes(user.role);
 const staff=school?.staff||[];
 const [editing,setEditing]=useState(null);
 const [docs,setDocs]=useState(null);
 const [f,setF]=useState({className:'',classTeacher:false,subjects:[]});
 function removeStaff(st){
  if(st.email===user.email)return alert('You cannot remove your own account.');
  if(!confirm(`Remove ${st.name} ${st.surname} from ${school?.name||'this school'}?`))return;
  setData(prev=>({...prev,pendingUsers:prev.pendingUsers.map(u=>u.id===st.id?{...u,status:'REMOVED'}:u),schools:prev.schools.map(s=>s.id===school.id?{...s,staff:(s.staff||[]).filter(x=>x.id!==st.id)}:s),notifications:[...prev.notifications,{id:uid('N'),title:'Staff member removed',body:`${st.name} ${st.surname} was removed by ${user.role}.`,audience:st.email}]}));
 }
 function startEdit(st){
  setEditing(st);
  const first=(st.assignments||[])[0];
  setF({className:first?.className||flattenClasses(school)[0]?.name||'',classTeacher:!!first?.classTeacher,subjects:first?.subjects||[]});
 }
 function save(){
  if(!editing||!f.className)return;
  setData(prev=>({...prev,schools:prev.schools.map(s=>s.id===school.id?{...s,staff:s.staff.map(st=>st.id===editing.id?{...st,assignments:[...(st.assignments||[]).filter(a=>a.className!==f.className),{className:f.className,classTeacher:f.classTeacher,subjects:f.subjects}]}:st)}:s)}));
  setEditing(null);
 }
 function removeAssignment(className){
  if(!editing)return;
  setData(prev=>({...prev,schools:prev.schools.map(s=>s.id===school.id?{...s,staff:s.staff.map(st=>st.id===editing.id?{...st,assignments:(st.assignments||[]).filter(a=>a.className!==className)}:st)}:s)}));
  setEditing(prev=>prev?{...prev,assignments:(prev.assignments||[]).filter(a=>a.className!==className)}:prev);
 }
 function chooseClass(v){
  const existing=(editing?.assignments||[]).find(a=>a.className===v);
  setF({className:v,classTeacher:!!existing?.classTeacher,subjects:existing?.subjects||[]});
 }
 return <>
  <HeaderBlock eyebrow="STAFF & ASSIGNMENTS" title="Staff & teaching assignments" text={canManage?"Build each teacher's teaching timetable. A teacher may teach multiple classes and may be the class teacher for multiple classes.":'Your approved assignments determine what you can edit.'}/>
  <Panel title="School staff">
   <div className="staffDirectory">
    {staff.map(st=><article className="staffAssignmentCard" key={st.id}>
     <div className="staffCardTop">
      <div className="staffIdentity"><div className="avatar">{st.photo?<img src={st.photo} alt=""/>:<UserRound size={19}/>}</div><div><b>{st.name} {st.surname}</b><small>{st.role}</small></div></div>
      <div className="staffCardActions">
       {st.idDocument&&<button className="small" onClick={()=>setDocs({title:st.name+' '+st.surname+' — ID document',items:st.idDocument})}><Eye size={14}/> ID</button>}
       {st.photo&&<button className="small" onClick={()=>setDocs({title:st.name+' '+st.surname+' — profile photo',items:st.photo})}><Eye size={14}/> Photo</button>}
       {canManage&&st.role==='Teacher'&&<button className="small assignModern" onClick={()=>startEdit(st)}><UserCog size={14}/> Manage classes</button>}
       {canManage&&st.id!==user.id&&<button className="small danger" onClick={()=>removeStaff(st)}><Trash2 size={14}/> Remove</button>}
      </div>
     </div>
     <div className="assignmentSummary">
      {(st.assignments||[]).length>0 ? (st.assignments||[]).map(a=><div className="assignmentChip" key={a.className}><div><b>{a.className}</b><span>{a.classTeacher?'Class Teacher':'Subject Teacher'}{a.subjects?.length?' • '+a.subjects.join(', '):' • No subjects selected'}</span></div></div>) : <div className="assignmentEmpty">No teaching assignments have been configured.</div>}
     </div>
    </article>)}
   </div>
   {!staff.length&&<Empty text="No approved staff members yet."/>}
  </Panel>
  {canManage&&editing&&<div className="formPageOverlay">
   <div className="staffAssignmentEditor">
    <header className="staffEditorHeader"><div><span className="eyebrow">TEACHING SETUP</span><h2>{editing.name} {editing.surname}</h2><p>Assign as many classes as needed. You can make this teacher a class teacher in more than one class and choose different subjects for each class.</p></div><button className="viewerClose" onClick={()=>setEditing(null)}><X/></button></header>
    <div className="staffEditorGrid">
     <section className="staffExisting"><div className="editorSectionTitle"><div><b>Current assignments</b><span>{(editing.assignments||[]).length} class{(editing.assignments||[]).length===1?'':'es'} assigned</span></div></div>
      {(editing.assignments||[]).length>0 ? (editing.assignments||[]).map(a=><div className="existingAssignment" key={a.className}><div><b>{a.className}</b><span>{a.classTeacher?'Class Teacher':'Subject Teacher'}</span><small>{a.subjects?.length?a.subjects.join(' • '):'No subjects selected'}</small></div><button className="small danger" onClick={()=>removeAssignment(a.className)}><Trash2 size={14}/></button></div>) : <div className="editorEmpty">No assignments yet.</div>}
     </section>
     <section className="staffNewAssignment"><div className="editorSectionTitle"><div><b>Add / update class</b><span>Select a class and configure this teacher's responsibility.</span></div></div>
      <label>Class / Form<select value={f.className} onChange={e=>chooseClass(e.target.value)}><option value="">Select class</option>{flattenClasses(school).map(c=><option key={c.name} value={c.name}>{c.name}</option>)}</select></label>
      <label className="classTeacherToggle"><input type="checkbox" checked={f.classTeacher} onChange={e=>setF({...f,classTeacher:e.target.checked})}/><span><b>Class Teacher</b><small>This teacher can be the class teacher for this class. This can be enabled for multiple classes.</small></span></label>
      <div className="subjectSection"><div><b>Subjects this teacher can teach/edit</b><small>Choose only the subjects assigned to this teacher in the selected class.</small></div><div className="choiceList">{f.className ? subjectsForClass(school,f.className).map(sub=><label className="checkChoice" key={sub}><input type="checkbox" checked={f.subjects.includes(sub)} onChange={e=>setF({...f,subjects:e.target.checked?[...f.subjects,sub]:f.subjects.filter(x=>x!==sub)})}/>{sub}</label>) : <div className="editorEmpty">Select a class first.</div>}</div></div>
      <button className="primary full" onClick={save}><Save size={16}/> Save this class assignment</button>
     </section>
    </div>
    <footer className="staffEditorFooter"><span>Changes are saved automatically.</span><button className="outline" onClick={()=>setEditing(null)}>Close</button></footer>
   </div>
  </div>}
  {docs&&<DocumentViewer title={docs.title} items={docs.items} onClose={()=>setDocs(null)}/>} 
 </>;
}
const ASSESSMENTS=[
  {key:'t1_test1',label:'Test 1'},{key:'t1_test2',label:'Test 2'},{key:'t1_exam',label:'Exam'},
  {key:'t2_test1',label:'Test 1'},{key:'t2_test2',label:'Test 2'},{key:'t2_exam',label:'Exam'},
  {key:'t3_test1',label:'Test 1'},{key:'t3_test2',label:'Test 2'},{key:'t3_exam',label:'Exam'}
];
const TERMS=[{key:'t1',label:'Term 1',items:ASSESSMENTS.slice(0,3)},{key:'t2',label:'Term 2',items:ASSESSMENTS.slice(3,6)},{key:'t3',label:'Term 3',items:ASSESSMENTS.slice(6,9)}];
function getMark(st,subject,key){const found=(st.assessments||[]).filter(a=>a.subject===subject && a.assessmentKey===key);if(found.length)return found[found.length-1];return null}
function markValue(st,subject,key){const a=getMark(st,subject,key);return a?.mark??''}
function parentAcceptedStudents(user,data){
 const apps=Array.isArray(data?.applications)?data.applications.filter(a=>a&&a.schoolId===user.schoolId&&String(a.parentEmail||'').toLowerCase()===String(user?.email||'').toLowerCase()&&a.status==='APPROVED'):[];
 const students=Array.isArray(data?.students)?data.students.filter(Boolean):[];
 return students.filter(st=>apps.some(a=>a.id===st.applicationId || (a.childName===st.name&&a.childSurname===st.surname&&a.className===st.className)));
}
function parentCanAccessStudent(user,data,studentId){return user.role==='Parent'&&parentAcceptedStudents(user,data).some(s=>s.id===studentId)}

function Attendance({user,data,setData}){
 const schools=Array.isArray(data?.schools)?data.schools:[];const students=Array.isArray(data?.students)?data.students:[];
 const school=schools.find(s=>s?.id===user.schoolId)||schools[0];
 const parentList=user.role==='Parent'?parentAcceptedStudents(user,data):[];
 const student=students.find(s=>s?.userId===user.id||s?.email===user.email);
 const teacherClasses=user.role==='Teacher'?teacherAssignments(school,user).filter(Boolean).map(a=>a.className).filter(Boolean):[];
 const list=user.role==='Parent'
  ?parentList
  :user.role==='Student'
   ?(student?[student]:[])
   :user.role==='Teacher'
    ?students.filter(s=>teacherClasses.includes(s?.className))
    :students.filter(s=>s?.schoolId===school?.id);
 const canEdit=user.role==='Teacher';
 const [date,setDate]=useState(new Date().toISOString().slice(0,10));
 const [className,setClassName]=useState(user.role==='Teacher'?teacherClasses[0]:(list[0]?.className||''));
 const visible=list.filter(s=>!className||s.className===className);
 function toggle(st){
  if(!canEdit)return;
  const records=[...(st.attendanceRecords||[])];
  const idx=records.findIndex(r=>r.date===date);
  const rec=idx>=0
   ?{...records[idx],absent:!records[idx].absent}
   :{date,absent:true,markedBy:user.email};
  if(idx>=0)records[idx]=rec;else records.push(rec);
  setData(prev=>({...prev,students:(Array.isArray(prev?.students)?prev.students:[]).map(x=>x.id===st.id?{...x,attendanceRecords:records}:x)}));
 }
 const classOptions=[...new Set((user.role==='Teacher'?teacherClasses:(school?flattenClasses(school):[]).map(c=>c?.name).filter(Boolean)))];
 return <>
  <HeaderBlock eyebrow="ATTENDANCE" title={user.role==='Parent'?'My children — Attendance':'Attendance register'} text={user.role==='Parent'?'Only learners accepted through your applications are shown.':'Attendance is controlled by class and teacher assignment.'}/>
  {user.role!=='Student'&&user.role!=='Parent'&&<Panel title="Register controls">
   <div className="formGrid">
    <label>Class<select value={className} onChange={e=>setClassName(e.target.value)}>{classOptions.map(c=><option key={c}>{c}</option>)}</select></label>
    <label>Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
   </div>
  </Panel>}
  <Panel title={date}>
   {visible.length>0
    ?<div className="tableWrap"><table className="modernAttendanceTable"><thead><tr><th>Learner</th><th>Class</th><th>Status</th><th>Attendance rate</th></tr></thead><tbody>
      {visible.map(st=>{
       const rec=(st.attendanceRecords||[]).find(r=>r.date===date);
       return <tr key={st.id}>
        <td><b>{st.name} {st.surname}</b></td>
        <td>{st.className}</td>
        <td>{user.role==='Parent'||user.role==='Student'
         ?<span className={rec?.absent?'status rejected':'status approved'}>{rec?.absent?'Absent':'Present'}</span>
         :<button className={'small '+(rec?.absent?'danger':'good')} onClick={()=>toggle(st)}>{rec?.absent?'Mark present':'Mark absent'}</button>}
        </td>
        <td>{attendanceRate(st)}%</td>
       </tr>;
      })}
    </tbody></table></div>
    :<Empty text={user.role==='Parent'?'No accepted learners are linked to this parent.':'No learners are available for this class.'}/>
   }
  </Panel>
 </>;
}

function Marks({user,data,setData}){
 const school=data.schools.find(s=>s.id===user.schoolId);
 const student=user.role==='Student'?data.students.find(s=>s.userId===user.id||s.email===user.email):null;
 const allStudents=user.role==='Parent'?parentAcceptedStudents(user,data):data.students.filter(s=>s.schoolId===school?.id);
 const teacherClasses=user.role==='Teacher'?teacherAssignments(school,user).map(a=>a.className):[];
 const availableClasses=user.role==='Teacher'?[...new Set(teacherClasses)]:user.role==='Parent'?[...new Set(allStudents.map(s=>s.className))]:user.role==='Student'?[student?.className].filter(Boolean):[...new Set(allStudents.map(s=>s.className).filter(Boolean))];
 const [selectedClass,setSelectedClass]=useState(availableClasses[0]||'');
 const classStudents=(student?[student]:allStudents).filter(s=>!selectedClass||s.className===selectedClass);
 const subjects=[...new Set(classStudents.flatMap(s=>s.subjects||schoolSubjects(school)))];
 const [selectedSubject,setSelectedSubject]=useState(subjects[0]||'');
 const [activeTerm,setActiveTerm]=useState('t1'); const [query,setQuery]=useState(''); const [page,setPage]=useState(1);
 const [editing,setEditing]=useState(null); const [draft,setDraft]=useState({}); const pageSize=15;
 useEffect(()=>{if(!availableClasses.includes(selectedClass))setSelectedClass(availableClasses[0]||'')},[availableClasses.join('|')]);
 useEffect(()=>{if(!subjects.includes(selectedSubject))setSelectedSubject(subjects[0]||'')},[subjects.join('|'),selectedClass]);
 useEffect(()=>setPage(1),[selectedClass,selectedSubject,activeTerm,query]);
 function allowed(st){return user.role==='Teacher'&&teacherAssignments(school,user).some(a=>a.className===st.className&&(a.subjects||[]).includes(selectedSubject));}
 function openMark(st,key){if(!allowed(st))return;const a=getMark(st,selectedSubject,key);setEditing({studentId:st.id,key});setDraft({mark:a?.mark??'',comment:a?.comment??''});}
 function saveMark(){if(!editing)return;const mark=Number(draft.mark);if(draft.mark===''||!Number.isFinite(mark)||mark<0||mark>100)return alert('Enter a mark from 0 to 100.');setData(prev=>({...prev,students:prev.students.map(st=>{if(st.id!==editing.studentId)return st;const arr=[...(st.assessments||[])];const idx=arr.findIndex(a=>a.subject===selectedSubject&&a.assessmentKey===editing.key);const item={id:idx>=0?arr[idx].id:uid('ASM'),subject:selectedSubject,assessmentKey:editing.key,name:editing.key,date:new Date().toISOString().slice(0,10),mark,comment:draft.comment||''};if(idx>=0)arr[idx]=item;else arr.push(item);return {...st,assessments:arr}})}));setEditing(null);}
 const term=TERMS.find(t=>t.key===activeTerm)||TERMS[0];
 const filtered=classStudents.filter(st=>`${st.name||''} ${st.surname||''}`.toLowerCase().includes(query.trim().toLowerCase()));
 const totalPages=Math.max(1,Math.ceil(filtered.length/pageSize)); const pageRows=filtered.slice((page-1)*pageSize,page*pageSize);
 const rows=pageRows.map((st,i)=>{
  const vals=term.items.map(item=>getMark(st,selectedSubject,item.key)?.mark).filter(v=>Number.isFinite(Number(v))).map(Number);
  const avg=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length)+'%':'—';
  return <tr key={st.id}><td>{(page-1)*pageSize+i+1}</td><td className="learnerCol"><div className="learnerMarkCell"><div className="learnerAvatar">{(st.name||'?').charAt(0)}{(st.surname||'').charAt(0)}</div><div><b>{st.name} {st.surname}</b><small>{st.className}</small></div></div></td>{term.items.map(item=>{const a=getMark(st,selectedSubject,item.key);const can=allowed(st);return <td key={item.key}><button type="button" className={'markChip '+(can?'editable':'readonly')+(a?' filled':'')} onClick={()=>can&&openMark(st,item.key)}><strong>{a?.mark??'—'}</strong>{can&&<span>{a?'Edit':'Enter'}</span>}</button></td>})}<td><strong className="termAverage">{avg}</strong></td></tr>;
 });
 const gradebook=selectedSubject&&pageRows.length ? <div className="marksTableWrap"><table className="marksTablePro gradebookTable"><thead><tr><th>#</th><th className="learnerCol">Learner</th>{term.items.map(item=><th key={item.key}>{item.label}</th>)}<th>Term average</th></tr></thead><tbody>{rows}</tbody></table></div> : <Empty text={selectedSubject?'No learners match this class/search.':'No subject is available for this class.'}/>;
 return <><HeaderBlock eyebrow="MARKS & PERFORMANCE" title={user.role==='Student'?'My Marks':'Class Gradebook'} text="One learner appears once in the gradebook. Select a term and subject to enter or review Test 1, Test 2 and Exam marks."/><Panel title="Gradebook"><div className="marksToolbarPro gradebookToolbar"><label>Class<select value={selectedClass} onChange={e=>setSelectedClass(e.target.value)}>{availableClasses.map(c=><option key={c}>{c}</option>)}</select></label><label>Subject<select value={selectedSubject} onChange={e=>setSelectedSubject(e.target.value)}>{subjects.map(sub=><option key={sub}>{sub}</option>)}</select></label><label className="marksSearch">Search learner<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name or surname"/></label><div className="termTabsPro">{TERMS.map(t=><button key={t.key} className={activeTerm===t.key?'active':''} onClick={()=>setActiveTerm(t.key)}>{t.label}</button>)}</div></div><div className="gradebookSummary"><span><b>{filtered.length}</b> learners</span><span>{term.label} • {selectedSubject||'No subject selected'}</span><span>Showing {filtered.length?((page-1)*pageSize+1):0}–{Math.min(page*pageSize,filtered.length)}</span></div>{gradebook}<div className="gradebookPagination"><button className="outline" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page} of {totalPages}</span><button className="outline" disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)}>Next</button></div></Panel>{editing&&<div className="formPageOverlay"><div className="markEditModalPro"><button className="close" onClick={()=>setEditing(null)}><X/></button><span className="ksEyebrow">EDIT MARK</span><h2>{selectedSubject}</h2><p>{editing.key.replace(/^t(\d)_/,'Term $1 • ').replace('test1','Test 1').replace('test2','Test 2').replace('exam','Exam')}</p><label>Mark<input autoFocus type="number" min="0" max="100" value={draft.mark} onChange={e=>setDraft({...draft,mark:e.target.value})}/></label><label>Teacher comment<textarea rows="4" value={draft.comment} onChange={e=>setDraft({...draft,comment:e.target.value})}/></label><div className="markEditActions"><button className="outline" onClick={()=>setEditing(null)}>Cancel</button><button className="primary" onClick={saveMark}>Save changes</button></div></div></div>}</>;}
function Finance({user,data,setData}){
 const school=data.schools.find(s=>s.id===user.schoolId);const students=data.students.filter(s=>s.schoolId===school?.id);const canApprove=user.role==='Accountant';const [receipt,setReceipt]=useState(null);
 async function viewReceipt(p){const key=p.receiptKey||p.fileKey;if(!key){alert('No receipt file is attached to this payment.');return}const blob=await getLocalBlob(key);if(!blob){alert('The receipt file is no longer available.');return}setReceipt({payment:p,url:URL.createObjectURL(blob),storageKey:key})}
 function closeReceipt(){if(receipt?.url)URL.revokeObjectURL(receipt.url);setReceipt(null)}
 function approve(p){setData(prev=>({...prev,payments:(prev.payments||[]).map(x=>x.id===p.id?{...x,status:'APPROVED',approvedBy:user.email,approvedAt:new Date().toISOString()}:x),notifications:[...(prev.notifications||[]),{id:uid('N'),title:'Payment approved',body:`Payment proof for ${p.parentEmail||'a parent'} was approved.`,audience:p.parentEmail||''}]}))}
 return <><HeaderBlock eyebrow="FINANCE" title="Fee ledger" text="Parents submit receipts; the Accountant reviews, downloads and approves them."/><Table headers={['Learner','Parent','Total fees','Paid','Balance','Receipt','Action']} rows={students.map(st=>{const pays=data.payments.filter(p=>p.studentId===st.id);const paid=pays.filter(p=>p.status==='APPROVED').reduce((a,p)=>a+Number(p.amount),0);const pending=pays.filter(p=>p.status==='PENDING');return [st.name+' '+st.surname,st.parentEmail,'E '+Number(programForClass(data.schools[0],st.className)?.fee||school.fees||0).toLocaleString(),'E '+paid.toLocaleString(),'E '+Math.max(0,Number(programForClass(data.schools[0],st.className)?.fee||school.fees||0)-paid).toLocaleString(),pending.length?<button className="small" onClick={()=>viewReceipt(pending[0])}><Eye size={14}/> View receipt</button>:'—',canApprove&&pending.length?<div className="rowActions"><button className="small good" onClick={()=>approve(pending[0])}>Approve</button><button className="small" onClick={()=>viewReceipt(pending[0])}><Download size={14}/> View / download</button></div>:'—']})}/>{receipt&&<AssignmentFileViewer file={{url:receipt.url,fileName:receipt.payment.fileName||'payment-receipt',fileType:receipt.payment.fileType||'application/pdf',title:'Payment receipt'}} onClose={closeReceipt}/>}</>}
function ParentApplicationFormMini(){return null}
function ParentApplications({user,data,setData}){const [apply,setApply]=useState(false);const list=data.applications.filter(a=>a.parentEmail===user.email);const school=data.schools[0];return <><HeaderBlock eyebrow="MY APPLICATIONS" title="Applications" text="Apply to this school and track your learner applications." actions={<button className="primary" onClick={()=>setApply(true)}>Start new application</button>}/><Panel title={school.name}><p className="muted">Submit a learner admission application to the school administration.</p><button className="outline" onClick={()=>setApply(true)}>Apply for admission</button></Panel><Panel title="My applications">{list.length?<Table headers={['Learner','Class','Status']} rows={list.map(a=>[a.childName+' '+a.childSurname,a.className,<Status status={a.status}/>])}/>:<Empty text="No applications submitted yet."/>}</Panel>{apply&&<ParentApplicationForm user={user} school={school} data={data} setData={setData} onDone={()=>setApply(false)}/>}</>}
function ParentFees({user,data,setData}){
 const learners=parentAcceptedStudents(user,data);
 const [files,setFiles]=useState({});
 const [msg,setMsg]=useState('');
 async function submitProof(st){
  const amount=String(files[st.id]?.amount||'').trim();
  const file=files[st.id]?.file;
  if(!amount||Number(amount)<=0){setMsg('Enter the payment amount first.');return}
  if(!file){setMsg('Choose a PDF or picture of the receipt.');return}
  if(file.type!=='application/pdf'&&!file.type.startsWith('image/')){setMsg('Payment proof must be a PDF or picture.');return}
  try{
   const key=uid('RECEIPT');
   await saveLocalBlob(key,file);
   const payment={id:uid('PAY'),studentId:st.id,parentEmail:user.email,schoolId:st.schoolId,amount:Number(amount),status:'PENDING',receiptKey:key,fileName:file.name,fileType:file.type,submittedAt:new Date().toISOString()};
   setData(prev=>({...prev,payments:[...(prev.payments||[]),payment],notifications:[...(prev.notifications||[]),{id:uid('N'),title:'Payment proof submitted',body:`A payment proof for ${st.name} ${st.surname} is ready for Accountant review.`,audience:'accountants',schoolId:st.schoolId,createdAt:new Date().toISOString()}]}));
   setFiles(prev=>({...prev,[st.id]:{}}));
   setMsg('Payment proof submitted successfully. The Accountant can now review it.');
  }catch(e){setMsg('The payment proof could not be saved. Please try again.')}
 }
 return <>
  <HeaderBlock eyebrow="SCHOOL FEES" title="Fees & balances" text="Submit proof of payment for each accepted learner."/>
  {msg&&<div className={msg.includes('successfully')?'successBox':'error'}>{msg}</div>}
  {learners.length ? learners.map(st=>{
   const school=data.schools.find(x=>x.id===st.schoolId);
   const paid=data.payments.filter(p=>p.studentId===st.id&&p.status==='APPROVED').reduce((a,p)=>a+Number(p.amount),0);
   const total=Number(programForClass(school,st.className)?.fee||school?.fees||0);
   const balance=Math.max(0,total-paid);
   const pending=data.payments.filter(p=>p.studentId===st.id&&p.status==='PENDING');
   return <Panel key={st.id} title={st.name+' '+st.surname}>
    <div className="feeSummary">
     <span><b>School</b>{school?.name||'—'}</span>
     <span><b>Total</b>E {total.toLocaleString()}</span>
     <span><b>Paid</b>E {paid.toLocaleString()}</span>
     <span><b>Balance</b>E {balance.toLocaleString()}</span>
    </div>
    {pending.length ? <div className="successBox">Payment proof is awaiting Accountant review.</div> : null}
    <div className="paymentProofBox">
     <h3>Submit payment proof</h3>
     <div className="formGrid">
      <label>Amount paid*
       <input type="number" min="1" value={files[st.id]?.amount||''} onChange={e=>setFiles(prev=>({...prev,[st.id]:{...(prev[st.id]||{}),amount:e.target.value}}))}/>
      </label>
      <label>Receipt PDF / picture*
       <input type="file" accept="application/pdf,image/*" onChange={e=>setFiles(prev=>({...prev,[st.id]:{...(prev[st.id]||{}),file:e.target.files?.[0]||null}}))}/>
      </label>
     </div>
     <button className="primary" onClick={()=>submitProof(st)}><Upload size={16}/> Submit payment proof</button>
    </div>
   </Panel>
  }) : <Empty text="No accepted learners are linked to this parent."/>}
 </>
}

function Children({user,data}){const list=parentAcceptedStudents(user,data);return <><HeaderBlock eyebrow="MY CHILDREN" title="Children" text="Only learners linked to your approved applications appear here."/><Panel title="My children"><Table headers={['Learner','School','Class','Attendance','Average']} rows={list.map(s=>[s.name+' '+s.surname,data.schools.find(x=>x.id===s.schoolId)?.name,s.className,attendanceRate(s)+'%',avgStudent(s)+'%'])}/></Panel></>}
function attendanceRate(st){const r=st.attendanceRecords||[];const a=r.filter(x=>x.absent).length;return r.length?Math.round((r.length-a)/r.length*100):100}
function Notifications({user,data,setData}){
 const list=seriousNotificationsFor(user,data);const canCreate=['Secretary','Principal','Deputy Principal'].includes(user.role);const [f,setF]=useState({title:'',body:'',audience:'all'});
 function add(){if(!f.title.trim()||!f.body.trim())return;setData(prev=>({...prev,notifications:[...(prev.notifications||[]),{id:uid('N'),title:f.title.trim(),body:f.body.trim(),audience:f.audience,schoolId:user.schoolId,createdBy:user.email,createdAt:new Date().toISOString()}]}));setF({title:'',body:'',audience:'all'})}
 function clearOne(id){setData(prev=>({...prev,notifications:(prev.notifications||[]).map(n=>n.id===id?{...n,clearedBy:[...(Array.isArray(n.clearedBy)?n.clearedBy:[]),user.email]}:n)}))}
 function clearAll(){if(!list.length)return;setData(prev=>({...prev,notifications:(prev.notifications||[]).map(n=>list.some(x=>x.id===n.id)?{...n,clearedBy:[...(Array.isArray(n.clearedBy)?n.clearedBy:[]),user.email]}:n)}))}
 return <><HeaderBlock eyebrow="NOTIFICATIONS" title="Notifications" text="School notices and important account messages." actions={list.length?<button className="outline" onClick={clearAll}><Trash2 size={15}/> Clear all</button>:null}/>{canCreate&&<Panel title="Create school notice"><div className="formGrid"><label>Title*<input value={f.title} onChange={e=>setF({...f,title:e.target.value})}/></label><label>Audience<select value={f.audience} onChange={e=>setF({...f,audience:e.target.value})}><option value="all">All school users</option><option value="students">Students</option><option value="parents">Parents</option><option value="teachers">Teachers</option></select></label><label className="wide">Notice*<textarea rows="5" value={f.body} onChange={e=>setF({...f,body:e.target.value})}/></label></div><button className="primary" onClick={add}><Bell size={16}/> Publish notice</button></Panel>}<Panel title="Messages">{list.length?list.map(n=><div className="notification" key={n.id}><Bell/><div><b>{n.title}</b><p>{n.body}</p></div><button type="button" className="small danger" onClick={()=>clearOne(n.id)} aria-label="Clear notification"><Trash2 size={14}/></button></div>):<Empty text="No notifications."/>}</Panel></>}
function Calendar({user,data,setData}){const can=['Principal','Secretary'].includes(user.role);const [f,setF]=useState({title:'',date:'',details:'',type:'School Event'});function add(){if(!f.title||!f.date)return;setData({...data,calendar:[...data.calendar,{...f,id:uid('CAL'),schoolId:user.schoolId,createdBy:user.email||user.username}]});setF({title:'',date:'',details:'',type:'School Event'})}const events=data.calendar.filter(c=>c.schoolId===user.schoolId);return <><HeaderBlock eyebrow="SCHOOL CALENDAR" title="School Events & Calendar" text="A modern school calendar for official events, activities and important dates."/>{can&&<Panel title="Publish a school event"><div className="eventFormModern eventFormPro"><div className="eventFormIcon"><CalendarPlus size={28}/></div><div className="formGrid"><label>Event title*<input value={f.title} onChange={e=>setF({...f,title:e.target.value})} placeholder="e.g. Sports Day"/></label><label>Date*<input type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})}/></label><label>Event type<select value={f.type} onChange={e=>setF({...f,type:e.target.value})}><option>School Event</option><option>Academic</option><option>Sports</option><option>Meeting</option><option>Examination</option><option>Holiday</option></select></label><label className="wide">Details<textarea value={f.details} onChange={e=>setF({...f,details:e.target.value})} placeholder="Add event details..."/></label></div></div><button className="primary" onClick={add}>Publish event</button></Panel>}<div className="modernCalendarGrid">{events.sort((a,b)=>a.date.localeCompare(b.date)).map(c=><article className="eventCardModern" key={c.id}><div className="eventDateModern"><b>{new Date(c.date+'T00:00:00').getDate()}</b><span>{new Date(c.date+'T00:00:00').toLocaleDateString(undefined,{month:'short'})}</span></div><div className="eventBodyModern"><span className="eventType">{c.type}</span><h3>{c.title}</h3><p>{c.details||'School event'}</p><small>{c.date}</small></div></article>)}{!events.length&&<Empty text="No school events have been published yet."/>}</div></>}
function Spaces({user,data,setData}){const s=data.schools.find(x=>x.id===user.schoolId);const can=['Principal','Deputy Principal'].includes(user.role);function change(level,className,v){setData({...data,schools:data.schools.map(x=>x.id===s.id?{...x,levels:x.levels.map(l=>l.name===level?{...l,classes:l.classes.map(c=>c.name===className?{...c,capacity:Number(v),available:Number(v)}:c)}:l)}:x)})}return <><HeaderBlock eyebrow="ADMISSIONS CAPACITY" title="Available spaces" text="Capacity follows the school's registered classes."/><Panel title={s?.name}>{s?.levels.map(l=><div key={l.name}><h3>{l.name}</h3>{l.classes.map(c=><label className="spaceEdit" key={c.name}><span>{c.name}</span><input type="number" value={c.available} disabled={!can} onChange={e=>change(l.name,c.name,e.target.value)}/><b>{c.available} available / {c.capacity}</b></label>)}</div>)}</Panel></>}
function openFileDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('edulink-learning-files',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('files'))req.result.createObjectStore('files')};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function saveLocalBlob(key,file){const db=await openFileDB();await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').put(file,key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}
async function getLocalBlob(key){try{const db=await openFileDB();const value=await new Promise((resolve,reject)=>{const tx=db.transaction('files','readonly');const req=tx.objectStore('files').get(key);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)});db.close();return value}catch{return null}}

function useLocalFiles(){const [urls,setUrls]=useState({});useEffect(()=>()=>Object.values(urls).forEach(u=>URL.revokeObjectURL(u)),[urls]);async function load(key){if(!key||urls[key])return urls[key];const blob=await getLocalBlob(key);if(!blob)return null;const url=URL.createObjectURL(blob);setUrls(prev=>({...prev,[key]:url}));return url}return {urls,load}}
async function blobToBase64(blob){const buffer=await blob.arrayBuffer();let binary='';const bytes=new Uint8Array(buffer);const chunk=0x8000;for(let i=0;i<bytes.length;i+=chunk)binary+=String.fromCharCode(...bytes.subarray(i,i+chunk));return btoa(binary)}
async function browserDownloadBlob(blob,name){const safe=(name||'download').replace(/[^a-z0-9._-]+/gi,'_');const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=safe;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);return `Downloaded ${safe}`}
async function downloadResource(resource){const blob=await getLocalBlob(resource.storageKey);if(!blob)throw new Error('The saved material is not available.');return browserDownloadBlob(blob,resource.fileName||'learning-material')}
function Resources({user,data,setData}){const school=data.schools[0];const teacher=user.role==='Teacher';const leadership=['Principal','Deputy Principal'].includes(user.role);const student=user.role==='Student';const studentRecord=student?data.students.find(s=>s.userId===user.id||s.email===user.email):null;const allowedClasses=student?[studentRecord?.className].filter(Boolean):teacher?teacherAssignments(school,user).map(a=>a.className):flattenClasses(school).map(c=>c.name);const list=data.resources.filter(r=>r.schoolId===user.schoolId&&(student?!!studentRecord&&r.className===studentRecord.className:leadership||allowedClasses.includes(r.className)));const {urls,load}=useLocalFiles();const [f,setF]=useState({title:'',description:'',className:'',subject:'',file:null,fileName:''});const [uploadMsg,setUploadMsg]=useState('');const fileInput=useRef();async function upload(){setUploadMsg('');const targetClass=f.className||classes[0]||'';if(!f.title.trim()||!targetClass||!f.file)return setUploadMsg('Enter a title, select a class and choose a video, PDF or picture.');const type=f.file.type||'';const isAllowed=type.startsWith('video/')||type.startsWith('image/')||type==='application/pdf'||/\.(mp4|webm|ogg|mov|m4v|pdf|png|jpe?g|gif|webp)$/i.test(f.file.name||'');if(!isAllowed)return setUploadMsg('Unsupported file. Choose a video, PDF or picture.');try{const key=uid('FILE');await saveLocalBlob(key,f.file);const saved=await getLocalBlob(key);if(!saved)throw new Error('File verification failed');const r={id:uid('RES'),storageKey:key,title:f.title.trim(),description:f.description.trim(),className:targetClass,subject:f.subject,schoolId:user.schoolId,fileName:f.file.name||f.fileName||'Learning material',fileType:type||'application/octet-stream',size:f.file.size||0,uploadedBy:user.email||user.username,uploadedByName:user.name,createdAt:new Date().toISOString()};setData(prev=>({...prev,resources:[...prev.resources,r]}));setF({title:'',description:'',className:targetClass,subject:'',file:null,fileName:''});if(fileInput.current)fileInput.current.value='';setUploadMsg('Learning material posted successfully and is ready to view.')}catch(e){console.error(e);setUploadMsg('The file could not be saved. Please check storage permission and try again.')}}function pickFile(e){const file=e.target.files?.[0];if(file){setF(prev=>({...prev,file,fileName:file.name}));setUploadMsg('')}e.target.value=''}const classes=teacher?teacherAssignments(school,user).map(a=>a.className):flattenClasses(school).map(c=>c.name);return <><HeaderBlock eyebrow="LEARNING MATERIALS" title={student?'My learning materials':'Learning materials'} text="Videos, PDFs and pictures can be shared for learners to study at school or at home."/>{(teacher||leadership)&&<Panel title="Post learning material"><div className="formGrid materialFormPro"><label>Title*<input value={f.title} onChange={e=>setF({...f,title:e.target.value})} placeholder="Lesson video / worksheet"/></label><label>Class*<select value={f.className||classes[0]||''} onChange={e=>setF({...f,className:e.target.value})}>{classes.map(c=><option key={c}>{c}</option>)}</select></label><label>Subject<select value={f.subject} onChange={e=>setF({...f,subject:e.target.value})}><option value="">Select subject</option>{subjectsForClass(school,f.className).map(sub=><option key={sub}>{sub}</option>)}</select></label><label className="wide">Description<textarea value={f.description} onChange={e=>setF({...f,description:e.target.value})} placeholder="Write a full description of the lesson or material. You can write multiple lines." rows={5}/></label><div className="wide materialPicker"><span>Learning file*</span><div className="materialPickerRow"><div className="selectedFile">{f.fileName||'No file selected'}</div><button type="button" className="outline" onClick={()=>fileInput.current?.click()}><Upload size={16}/> Choose video / PDF / picture</button><input ref={fileInput} className="fileOverlay" type="file" accept="video/mp4,video/webm,video/ogg,video/*,application/pdf,image/*" onChange={pickFile}/></div><small>Video files are supported, including MP4, WebM and other device-supported video formats.</small></div></div><button className="primary" onClick={upload}><Upload size={16}/> Post material</button>{uploadMsg&&<div className={uploadMsg.includes('successfully')?'successBox':'error'}>{uploadMsg}</div>}</Panel>}<div className="resourceGrid">{list.map(r=><ResourceCard key={r.id} resource={r} url={urls[r.storageKey]} load={load}/>)}</div>{!list.length&&<Empty text="No learning materials are available for your class yet."/>}</>}
function MaterialViewer({resource,url,onClose}){const [notice,setNotice]=useState('');const viewerRef=useRef();const videoRef=useRef();const video=resource.fileType?.startsWith('video/');const image=resource.fileType?.startsWith('image/');const pdf=resource.fileType==='application/pdf'||/\.pdf$/i.test(resource.fileName||'');useEffect(()=>{const onKey=e=>{if(e.key==='Escape')onClose()};document.addEventListener('keydown',onKey);history.pushState({...history.state,edulinkViewer:true},'',location.href);const onPop=()=>onClose();window.addEventListener('popstate',onPop);return()=>{document.removeEventListener('keydown',onKey);window.removeEventListener('popstate',onPop)}},[onClose]);async function full(){try{const target=videoRef.current||viewerRef.current;await target?.requestFullscreen?.();if(video&&screen.orientation?.lock){try{await screen.orientation.lock('landscape')}catch{}}}catch{setNotice('Fullscreen is not available on this device; use the media controls instead.')}}async function download(){try{setNotice(await downloadResource(resource))}catch(e){setNotice(e.message||'Download failed.')}}return <div className="materialViewerOverlay" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="materialViewer" ref={viewerRef}><header className="materialViewerHeader"><div><span>{resource.className}</span><h2>{resource.title}</h2><small>{resource.subject||'Learning material'} • {resource.fileName}</small></div><div className="materialViewerActions"><button className="viewerAction" onClick={download}><DownloadCloud size={17}/> Download</button><button className="viewerAction" onClick={full}><PlayCircle size={17}/> Full screen</button><button className="viewerClose" onClick={onClose}><X size={20}/></button></div></header><div className={'materialViewerBody '+(pdf?'pdfViewer':'')}>{video&&<video ref={videoRef} src={url} controls playsInline autoPlay preload="metadata"/>}{image&&<img src={url} alt={resource.title}/>} {pdf&&<PdfDocumentViewer url={url} fileName={resource.fileName}/>} {!video&&!image&&!pdf&&<iframe title={resource.title} src={url}/>}</div><div className="materialViewerFooter"><p>{resource.description||'Learning material'}</p>{notice&&<span>{notice}</span>}</div></div></div>}
function ResourceCard({resource,url,load}){
 const [error,setError]=useState('');
 const [viewer,setViewer]=useState(false);
 useEffect(()=>{if(!url)load(resource.storageKey)},[resource.storageKey,url]);
 const image=resource.fileType?.startsWith('image/');
 const video=resource.fileType?.startsWith('video/');
 const pdf=resource.fileType==='application/pdf'||/\.pdf$/i.test(resource.fileName||'');
 let preview;
 if(!url) preview=<div className="resourcePlaceholder">{video?<Video/>:image?<ImageIcon/>:<FileText/>}<span>Loading material…</span></div>;
 else if(image) preview=<img src={url} alt={resource.title}/>;
 else if(video) preview=<video src={url} controls playsInline preload="metadata" onClick={e=>e.stopPropagation()} onError={()=>setError('This video could not be played on this device.')}/>;
 else preview=<iframe title={resource.title} src={url} onLoad={e=>e.currentTarget.blur()}/>;
 return <>
  <article className="resourceCard">
   <button type="button" className="resourcePreview resourcePreviewButton" onClick={()=>url&&setViewer(true)} aria-label={`View ${resource.title}`}>{preview}</button>
   <div className="resourceBody"><div className="resourceMetaRow"><span className="status approved">{resource.className}</span><span className="resourceType">{video?'VIDEO':image?'IMAGE':pdf?'PDF':'FILE'}</span></div><h3>{resource.title}</h3><p>{resource.description||resource.fileName}</p><small>{resource.subject||'Learning material'} • {resource.uploadedByName}</small>{error&&<div className="error">{error}</div>}{url&&<button type="button" className="resourceOpenBtn" onClick={()=>setViewer(true)}><Eye size={15}/> Open / view material</button>}</div>
  </article>
  {viewer&&url&&<MaterialViewer resource={resource} url={url} onClose={()=>setViewer(false)}/>} 
 </>;
}
function teacherAssignments(school,user){return school?.staff.find(st=>st.email===user.email)?.assignments||[]}
function ClassSelection({classes,value,onChange}){return <label>Class<select value={value||classes[0]?.name||classes[0]||''} onChange={e=>onChange(e.target.value)}>{classes.map(c=><option key={c.name||c}>{c.name||c}</option>)}</select></label>}
function Assignments({user,data,setData}){
 const school=data.schools?.[0]||{};
 const student=data.students?.find(s=>s.userId===user.id||s.email===user.email);
 const isStudent=user.role==='Student';
 const classes=isStudent
  ? [student?.className].filter(Boolean)
  : user.role==='Teacher'
   ? teacherAssignments(school,user).map(a=>a.className)
   : flattenClasses(school).map(c=>c.name);
 const visible=(data.assignments||[]).filter(a=>a.schoolId===user.schoolId && (isStudent ? a.className===student?.className : user.role==='Teacher' ? classes.includes(a.className) : true));
 const canManage=['Teacher','Principal','Deputy Principal'].includes(user.role);
 const [editing,setEditing]=useState(null);
 const [msg,setMsg]=useState('');
 const [viewer,setViewer]=useState(null);
 const [selectedFiles,setSelectedFiles]=useState({});
 const [returnFiles,setReturnFiles]=useState({});
 const [f,setF]=useState({title:'',description:'',className:classes[0]||'',subject:'',dueDate:'',file:null,fileName:'',fileType:'',fileKey:''});
 const fileRef=useRef(null);
 async function chooseFile(e){
  const file=e.target.files?.[0]; e.target.value=''; if(!file)return;
  if(file.type!=='application/pdf'&&!file.type.startsWith('image/')){setMsg('Choose a PDF or picture for the assignment.');return;}
  try{const key=uid('ASGFILE');await saveLocalBlob(key,file);setF(prev=>({...prev,fileName:file.name,fileType:file.type,fileKey:key,file:null}));setMsg('Assignment file attached.');}
  catch{setMsg('The assignment file could not be saved.');}
 }
 function resetForm(){setF({title:'',description:'',className:classes[0]||'',subject:'',dueDate:'',file:null,fileName:'',fileType:'',fileKey:''});}
 function add(){
  if(!f.title.trim()||!f.className){setMsg('Enter a title and choose a class.');return;}
  setData(prev=>({...prev,assignments:[...(prev.assignments||[]),{...f,id:uid('ASG'),schoolId:user.schoolId,createdBy:user.email,createdByName:user.name,createdAt:new Date().toISOString()}]}));
  resetForm(); setMsg('Assignment published successfully.');
 }
 function save(){
  if(!editing||!f.title.trim())return;
  setData(prev=>({...prev,assignments:(prev.assignments||[]).map(a=>a.id===editing.id?{...a,...f,updatedAt:new Date().toISOString()}:a)}));
  setEditing(null); resetForm(); setMsg('Assignment updated successfully.');
 }
 function remove(a){if(!confirm('Delete this assignment?'))return;setData(prev=>({...prev,assignments:(prev.assignments||[]).filter(x=>x.id!==a.id)}));}
 function edit(a){setEditing(a);setF({title:a.title||'',description:a.description||'',className:a.className||classes[0]||'',subject:a.subject||'',dueDate:a.dueDate||'',file:null,fileName:a.fileName||'',fileType:a.fileType||'',fileKey:a.fileKey||''});setMsg('');}
 async function openStored(key,meta={}){const blob=await getLocalBlob(key);if(!blob){alert('This file is no longer available.');return;}const url=URL.createObjectURL(blob);setViewer({url,fileName:meta.fileName||'assignment-file',fileType:meta.fileType||blob.type||'application/pdf',title:meta.title||meta.fileName||'Assignment file',storageKey:key});}
 async function downloadStored(key,name){const blob=await getLocalBlob(key);if(!blob){alert('This file is no longer available.');return;}try{await browserDownloadBlob(blob,name||'assignment-file')}catch{alert('The browser could not start the download. Please try again.')}}
async function submitWork(a,file){
  if(!file)return;
  if(file.type!=='application/pdf'&&!file.type.startsWith('image/')){alert('Choose a PDF or picture.');return;}
  const key=uid('SUB'); await saveLocalBlob(key,file);
  setData(prev=>({...prev,assignmentSubmissions:[...(prev.assignmentSubmissions||[]),{id:uid('SUBM'),assignmentId:a.id,schoolId:user.schoolId,className:a.className,studentId:student?.id,studentName:(student?.name||user.name)+' '+(student?.surname||''),studentEmail:student?.email||user.email,teacherEmail:a.createdBy,fileKey:key,fileName:file.name,fileType:file.type,status:'SUBMITTED',mark:'',returnedFileKey:'',returnedFileName:'',submittedAt:new Date().toISOString()}]}));
  setMsg('Assignment submitted successfully.');
 }
 async function resendSubmission(sub,file){if(!file)return; if(file.type!=='application/pdf'&&!file.type.startsWith('image/')){alert('Return file must be a PDF or picture.');return;}const key=uid('RETURN');await saveLocalBlob(key,file);setData(prev=>({...prev,assignmentSubmissions:(prev.assignmentSubmissions||[]).map(x=>x.id===sub.id?{...x,returnedFileKey:key,returnedFileName:file.name,returnedFileType:file.type,status:'RETURNED',returnedAt:new Date().toISOString(),returnedBy:user.email}:x),notifications:[...(prev.notifications||[]),{id:uid('N'),title:'Assignment returned',body:'Your marked assignment has been returned by your teacher.',audience:sub.studentEmail||''}]}));setReturnFiles(prev=>({...prev,[sub.id]:null}));}
 return (
  <div className="pageStack">
   <HeaderBlock eyebrow="ASSIGNMENTS" title={isStudent?'My Assignments':'Assignments'} text={isStudent?'View work assigned to your class and submit your homework.':'Create, edit and manage class assignments.'}/>
   {canManage ? (
    <Panel title={editing?'Edit assignment':'Create assignment'}>
     <div className="formGrid assignmentFormPro">
      <label>Title*<input value={f.title} onChange={e=>setF({...f,title:e.target.value})}/></label>
      <ClassSelection classes={classes} value={f.className} onChange={v=>setF({...f,className:v})}/>
      <label>Subject<select value={f.subject} onChange={e=>setF({...f,subject:e.target.value})}><option value="">Select subject</option>{subjectsForClass(school,f.className).map(sub=><option key={sub}>{sub}</option>)}</select></label>
      <label>Due date<input type="date" value={f.dueDate} onChange={e=>setF({...f,dueDate:e.target.value})}/></label>
      <label className="wide">Instructions<textarea rows="5" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/></label>
      <div className="wide assignmentFilePicker"><span>Assignment file (optional)</span><div className="rowActions"><button type="button" className="outline" onClick={()=>fileRef.current?.click()}><Paperclip size={15}/> Choose PDF / picture</button><span>{f.fileName||'No file selected'}</span></div><input ref={fileRef} className="fileOverlay" type="file" accept="application/pdf,image/*" onChange={chooseFile}/></div>
     </div>
     <div className="rowActions"><button className="primary" onClick={editing?save:add}>{editing?<Save size={16}/>:<ClipboardList size={16}/>} {editing?'Save changes':'Publish assignment'}</button>{editing&&<button className="outline" onClick={()=>{setEditing(null);resetForm();}}>Cancel</button>}</div>
     {msg&&<div className={msg.includes('successfully')||msg.includes('attached')?'successBox':'error'}>{msg}</div>}
    </Panel>
   ) : null}
   {canManage ? (
    <Panel title="Student submissions">
     <div className="tableWrap"><table><thead><tr><th>Student</th><th>Assignment</th><th>Status</th><th>Submitted file</th><th>Mark</th><th>Return marked work</th></tr></thead><tbody>
      {submissions.filter(x=>classes.includes(x.className)||(user.role!=='Teacher'&&x.schoolId===user.schoolId)).map(x=>{const a=(data.assignments||[]).find(y=>y.id===x.assignmentId);return <tr key={x.id}><td>{x.studentName||'—'}</td><td>{a?.title||'Assignment'}</td><td>{x.status||'SUBMITTED'}</td><td><div className="rowActions"><button type="button" className="small" onClick={()=>openStored(x.fileKey,{fileName:x.fileName,fileType:x.fileType,title:a?.title||'Submitted assignment'})}><Eye size={14}/> View</button><button type="button" className="small" onClick={()=>downloadStored(x.fileKey,x.fileName||'submitted-assignment')}><Download size={14}/> Download</button></div></td><td><input className="markInput" type="number" min="0" max="100" value={x.mark||''} onChange={e=>setData(prev=>({...prev,assignmentSubmissions:(prev.assignmentSubmissions||[]).map(z=>z.id===x.id?{...z,mark:e.target.value,status:'MARKED'}:z)}))}/></td><td><div className="rowActions"><input id={'return-'+x.id} className="fileOverlay" type="file" accept="application/pdf,image/*" onChange={e=>{const file=e.target.files?.[0]||null;e.target.value='';setReturnFiles(prev=>({...prev,[x.id]:file}))}}/><button type="button" className="outline" onClick={()=>document.getElementById('return-'+x.id)?.click()}><Paperclip size={14}/> Choose</button><button type="button" className="small good" disabled={!returnFiles[x.id]} onClick={()=>resendSubmission(x,returnFiles[x.id])}><Send size={14}/> Resend</button></div></td></tr>})}
     </tbody></table></div>
    </Panel>
   ) : null}
   <div className="assignmentGrid">
    {visible.map(a=><article className="assignmentCard" key={a.id}>
     <div className="assignmentTop"><span>{a.className}</span><small>{a.dueDate?'Due '+a.dueDate:'No due date'}</small></div>
     <h3>{a.title}</h3><p>{a.description||'No additional instructions.'}</p>
     <div className="assignmentMeta"><span>{a.subject||'General'}</span><b>By {a.createdByName}</b></div>
     {a.fileKey ? <div className="rowActions assignmentActions"><button type="button" className="small" onClick={()=>openStored(a.fileKey,{fileName:a.fileName,fileType:a.fileType,title:a.title})}><Eye size={14}/> View attached file</button><button type="button" className="small" onClick={()=>downloadStored(a.fileKey,a.fileName||a.title)}><Download size={14}/> Download</button></div> : null}
     {isStudent ? <div className="assignmentSubmit"><div><strong>Submit your work</strong><small>{selectedFiles[a.id]?.name||'Choose a PDF or picture, then press Submit assignment.'}</small></div><input id={'submission-'+a.id} className="fileOverlay" type="file" accept="application/pdf,image/*" onChange={e=>{const file=e.target.files?.[0]||null;e.target.value='';setSelectedFiles(prev=>({...prev,[a.id]:file}))}}/><button type="button" className="outline" onClick={()=>document.getElementById('submission-'+a.id)?.click()}><Paperclip size={15}/> Choose file</button><button type="button" className="primary" disabled={!selectedFiles[a.id]} onClick={async()=>{await submitWork(a,selectedFiles[a.id]);setSelectedFiles(prev=>({...prev,[a.id]:null}))}}><Send size={15}/> Submit assignment</button></div> : null}{isStudent&&submissions.filter(x=>x.assignmentId===a.id&&x.studentId===student?.id&&x.returnedFileKey).map(x=><div className="assignmentReturned" key={x.id}><strong>Marked work returned</strong><div className="rowActions"><button type="button" className="small" onClick={()=>openStored(x.returnedFileKey,{fileName:x.returnedFileName,fileType:x.returnedFileType,title:'Returned marked assignment'})}><Eye size={14}/> View marked work</button><button type="button" className="small" onClick={()=>downloadStored(x.returnedFileKey,x.returnedFileName||'marked-assignment')}><Download size={14}/> Download</button></div></div>)}
     {canManage ? <div className="rowActions"><button className="small" onClick={()=>edit(a)}><Save size={14}/> Edit</button><button className="small danger" onClick={()=>remove(a)}><Trash2 size={14}/> Delete</button></div> : null}
    </article>)}
   </div>
   {!visible.length ? <Empty text={isStudent?'No assignments have been posted for your class.':'No assignments have been posted.'} /> : null}
   {viewer&&<AssignmentFileViewer file={viewer} onClose={()=>{URL.revokeObjectURL(viewer.url);setViewer(null)}}/>}
  </div>
 );
}

function canAccessClass(user,school,className){if(['Principal','Deputy Principal'].includes(user.role))return true;if(user.role==='Student')return user.className===className;if(user.role==='Teacher')return teacherAssignments(school,user).some(a=>a.className===className);return false}
function Classroom({user,data,setData}){
 const school=data.schools[0];const student=data.students.find(s=>s.userId===user.id||s.email===user.email);const classes=user.role==='Student'?[student?.className].filter(Boolean):['Principal','Deputy Principal'].includes(user.role)?flattenClasses(school).map(c=>c.name):teacherAssignments(school,user).map(a=>a.className);const unique=[...new Set(classes.filter(Boolean))];const [selected,setSelected]=useState(unique[0]||'');const [text,setText]=useState('');const [recording,setRecording]=useState(false);const recorderRef=useRef(null);const chunksRef=useRef([]);const fileRef=useRef();const messages=(data.chats.find(c=>c.schoolId===user.schoolId&&c.className===selected)?.messages)||[];const canMedia=['Teacher','Principal','Deputy Principal'].includes(user.role);
 function writeMessage(m){const chats=data.chats.some(c=>c.className===selected&&c.schoolId===user.schoolId)?data.chats.map(c=>c.className===selected&&c.schoolId===user.schoolId?{...c,messages:[...(c.messages||[]),m]}:c):[...data.chats,{id:uid('CHAT'),schoolId:user.schoolId,className:selected,messages:[m]}];setData(prev=>({...prev,chats}))}
 function send(){if(!selected||!text.trim())return;writeMessage({id:uid('MSG'),senderId:user.id,senderName:user.name,senderRole:user.role,text:text.trim(),sentAt:new Date().toISOString(),type:'text'});setText('')}
 async function toggleRecord(){if(recording){recorderRef.current?.stop();return}try{if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){alert('Voice recording is not supported on this device.');return}const stream=await navigator.mediaDevices.getUserMedia({audio:true});const rec=new MediaRecorder(stream);chunksRef.current=[];rec.ondataavailable=e=>e.data.size&&chunksRef.current.push(e.data);rec.onerror=()=>{stream.getTracks().forEach(t=>t.stop());setRecording(false);alert('Voice recording failed. Please try again.')};rec.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());setRecording(false);if(!chunksRef.current.length)return;const blob=new Blob(chunksRef.current,{type:rec.mimeType||'audio/webm'});const key=uid('VOICE');await saveLocalBlob(key,blob);writeMessage({id:uid('MSG'),senderId:user.id,senderName:user.name,senderRole:user.role,voiceKey:key,fileName:'Voice note.webm',fileType:blob.type||'audio/webm',sentAt:new Date().toISOString(),type:'voice'})};recorderRef.current=rec;rec.start();setRecording(true)}catch(err){console.error(err);alert('Microphone permission is required for voice notes. Please allow Microphone permission for EduLink in Android Settings and try again.')}}
 async function attach(e){const file=e.target.files?.[0];e.target.value='';if(!file||!canMedia||!selected)return;const ok=file.type==='application/pdf'||file.type.startsWith('video/')||file.type.startsWith('image/');if(!ok)return alert('Teachers and school leadership can send PDF, picture or video files here.');const key=uid('CHATFILE');await saveLocalBlob(key,file);writeMessage({id:uid('MSG'),senderId:user.id,senderName:user.name,senderRole:user.role,fileKey:key,fileName:file.name,fileType:file.type,sentAt:new Date().toISOString(),type:'file'});}
 return <><HeaderBlock eyebrow="CLASSROOM" title="Classroom Chat" text="Class conversations, voice notes and learning files."/>{unique.length?<><div className="chatClassTabs">{unique.map(c=><button key={c} className={selected===c?'active':''} onClick={()=>setSelected(c)}>{c}</button>)}</div><div className="chatPanel"><div className="chatHeader"><div><b>{selected}</b><span>{canMedia?'Teacher & leadership media enabled':'Learner access'}</span></div><MessageCircle/></div><div className="chatMessages">{messages.length?messages.map(m=><ChatMessage key={m.id} message={m}/>):<Empty text="No messages yet. Start the class conversation."/>}</div><div className="chatComposer"><input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')send()}} placeholder="Write to your class…"/><button className={recording?'small danger':'small'} onClick={toggleRecord}>{recording?'Stop recording':'Voice note'}</button>{canMedia&&<><button className="small" onClick={()=>fileRef.current?.click()}><Paperclip size={15}/> PDF / Video</button><input ref={fileRef} className="fileOverlay" type="file" accept="application/pdf,image/*,video/*" onChange={attach}/></>}<button className="primary" onClick={send}><Send size={17}/> Send</button></div></div></>:<Empty text="No class has been assigned to this account yet."/>}</>}
function AssignmentFileViewer({file,onClose}){const type=file?.fileType||'';const isVideo=type.startsWith('video/');const isImage=type.startsWith('image/');const isPdf=type==='application/pdf'||/\.pdf$/i.test(file?.fileName||'');async function download(){try{const blob=file?.storageKey?await getLocalBlob(file.storageKey):await (await fetch(file.url)).blob();if(!blob)throw new Error('File unavailable');await browserDownloadBlob(blob,file.fileName||'file')}catch(err){alert('The browser could not download this file.')}}return <div className="materialViewerOverlay"><div className="materialViewer"><header className="materialViewerHeader"><div><span>FILE VIEWER</span><h2>{file?.title||file?.fileName||'File'}</h2><small>{file?.fileName||''}</small></div><div className="materialViewerActions"><button type="button" className="viewerAction" onClick={download}><DownloadCloud size={17}/> Download</button><button type="button" className="viewerClose" onClick={onClose}><X size={20}/></button></div></header><div className="materialViewerBody">{isVideo?<video src={file.url} controls playsInline autoPlay style={{width:'100%',height:'100%',objectFit:'contain'}}/>:isImage?<img src={file.url} alt={file.fileName||'file'} style={{maxWidth:'100%',maxHeight:'100%',objectFit:'contain'}}/>:isPdf?<PdfDocumentViewer url={file.url} fileName={file.fileName}/>:<div className="empty"><FileText size={30}/><p>Preview is not available for this file type. Use Download.</p></div>}</div></div></div>}
function PdfDocumentViewer({url,fileName}){return <div className='pdfViewerScroll'><iframe title={fileName||'PDF document'} src={url} className='pdfNativeFrame'/></div>}
function ChatMessage({message}){const [url,setUrl]=useState('');const [viewer,setViewer]=useState(false);useEffect(()=>{let live=true;let objectUrl='';(async()=>{const key=message.voiceKey||message.fileKey;if(!key)return;const blob=await getLocalBlob(key);if(live&&blob){objectUrl=URL.createObjectURL(blob);setUrl(objectUrl)}})();return()=>{live=false;if(objectUrl)URL.revokeObjectURL(objectUrl)}},[message.voiceKey,message.fileKey]);const media=message.fileType||'';async function download(){if(!url)return;try{const blob=await getLocalBlob(message.voiceKey||message.fileKey);if(!blob)throw new Error();await browserDownloadBlob(blob,message.fileName||'classroom-file')}catch{alert('The browser could not download this file.')}}return <div className="chatMessage"><div className="chatBubble"><b>{message.senderName}</b><span>{message.senderRole}</span>{message.type==='voice'&&url?<div className="chatMedia"><audio controls src={url}/><button type="button" className="small" onClick={download}><Download size={14}/> Download voice note</button></div>:message.type==='file'&&url?(media.startsWith('video/')?<div className="chatMedia"><video controls playsInline src={url}/><div className="chatFileActions"><button type="button" className="outline" onClick={()=>setViewer(true)}><Eye size={14}/> View video</button><button type="button" className="small" onClick={download}><Download size={14}/> Download</button></div></div>:media.startsWith('image/')?<div className="chatMedia"><img src={url} alt={message.fileName}/><div className="chatFileActions"><button type="button" className="outline" onClick={()=>setViewer(true)}><Eye size={14}/> View picture</button><button type="button" className="small" onClick={download}><Download size={14}/> Download</button></div></div>:<div className="chatFileActions"><button type="button" className="outline" onClick={()=>setViewer(true)}><Eye size={14}/> View PDF</button><button type="button" className="small" onClick={download}><Download size={14}/> Download PDF</button></div>):<p>{message.text}</p>}<small>{new Date(message.sentAt).toLocaleString()}</small></div>{viewer&&url&&<AssignmentFileViewer file={{url,fileName:message.fileName,fileType:media,title:message.fileName,storageKey:message.voiceKey||message.fileKey}} onClose={()=>setViewer(false)}/>}</div>}

function Reports({user,data}){const list=data.students.filter(s=>s.schoolId===user.schoolId);const av={};list.forEach(s=>(s.assessments||[]).forEach(a=>{av[a.subject]??=[];av[a.subject].push(Number(a.mark))}));return <><HeaderBlock eyebrow="PERFORMANCE REPORTS" title="Performance"/><Panel title="Average by subject"><Table headers={['Subject','Average']} rows={Object.entries(av).map(([k,v])=>[k,Math.round(v.reduce((a,b)=>a+b,0)/v.length)+'%'])}/></Panel></>}
function Feedback({user,data,setData}){const leadership=['Principal','Deputy Principal'].includes(user.role);const [text,setText]=useState('');function submit(){const body=text.trim();if(!body)return;const leaders=(Array.isArray(data?.pendingUsers)?data.pendingUsers:[]).filter(u=>u?.status==='APPROVED'&&(u.role==='Principal'||u.role==='Deputy Principal')&&u.schoolId===user.schoolId).map(u=>u.email).filter(Boolean);const feedbackItem={id:uid('F'),schoolId:user.schoolId,parentEmail:user.email,parentName:user.name||'',text:body,date:new Date().toISOString()};const notes=[...(Array.isArray(data?.notifications)?data.notifications:[]),...leaders.map(email=>({id:uid('N'),title:'New parent feedback',body:`${user.name||'A parent'} submitted new feedback.`,audience:email,schoolId:user.schoolId,feedbackId:feedbackItem.id}))];setData(prev=>({...prev,feedback:[...(prev.feedback||[]),feedbackItem],notifications:notes}));setText('')}return <><HeaderBlock eyebrow="PARENT VOICE" title="Feedback" text={leadership?'Review feedback submitted by parents.':'Send private feedback to the school leadership team.'}/><Panel title={leadership?'Parent feedback':'Submit feedback'}>{leadership?<Table headers={['Parent','Comment','Date']} rows={data.feedback.filter(f=>f.schoolId===user.schoolId).map(f=>[f.parentName||f.parentEmail,f.text,new Date(f.date).toLocaleDateString()])}/>:<><textarea className="feedbackBox" value={text} onChange={e=>setText(e.target.value)} placeholder="Write feedback..."/><button className="primary" onClick={submit}>Submit privately</button></>}</Panel></>}
function resultSymbol(mark){const n=Number(mark);if(!Number.isFinite(n))return '—';if(n>=80)return 'A';if(n>=70)return 'B';if(n>=60)return 'C';if(n>=50)return 'D';if(n>=40)return 'E';return 'F'}
function examResultFor(st,subject,termKey){const a=getMark(st,subject,`${termKey}_exam`);return a?.mark??null}
function AnnualResults({user,data}){
 const isStudent=user.role==='Student';
 const students=isStudent
  ? data.students.filter(s=>s.userId===user.id||s.email===user.email)
  : parentAcceptedStudents(user,data);
 const [termKey,setTermKey]=useState('t1');
 const label=TERMS.find(t=>t.key===termKey)?.label||'Term 1';
 return <>
  <HeaderBlock eyebrow="EXAM RESULTS" title={isStudent?'My Results':'Children’s Results'} text="Final results show exam marks only. Test 1 and Test 2 remain in the teacher gradebook but are not displayed here."/>
  <Panel title="Exam period">
   <div className="marksToolbarPro gradebookToolbar">
    <label>Term
     <select value={termKey} onChange={e=>setTermKey(e.target.value)}>
      {TERMS.map(t=><option key={t.key} value={t.key}>{t.label}</option>)}
     </select>
    </label>
   </div>
  </Panel>
  {students.length===0 ? (
   <Empty text={isStudent?'No learner record is linked to this account.':'No approved learners are linked to this parent.'}/>
  ) : (
   students.map(st=>{
    const subjectRows=(st.subjects||[]).map(subject=>{
     const mark=examResultFor(st,subject,termKey);
     return [subject,mark??'—',resultSymbol(mark)];
    });
    const studentMarks=subjectRows.map(r=>Number(r[1])).filter(Number.isFinite);
    const total=studentMarks.reduce((a,b)=>a+b,0);
    const avg=studentMarks.length?Math.round(total/studentMarks.length):null;
    return <Panel key={st.id} title={`${st.name} ${st.surname} — ${st.className}`}>
     <div className="resultsSummaryPro">
      <span><b>{label}</b></span>
      <span>Subjects: <b>{studentMarks.length}/{subjectRows.length}</b></span>
      <span>Aggregate: <b>{studentMarks.length?total:'—'}</b></span>
      <span>Average: <b>{avg!==null?avg+'%':'—'}</b></span>
     </div>
     <Table headers={['Subject','Exam mark','Symbol']} rows={subjectRows}/>
    </Panel>;
   })
  )}
 </>;
}
function SettingsPage(){return <><HeaderBlock eyebrow="SETTINGS" title="Application settings" text="Manage application preferences and account access."/><Panel title="School platform"><div className="activity"><span><ShieldCheck/> EduLink supports school records, teaching, learning and communication.</span><span><Camera/> Camera and document features are available where permitted.</span><span><Paperclip/> Learning materials and school documents can be accessed according to your role.</span></div></Panel></>}
function Status({status}){const map={PENDING:['PENDING','pending'],APPROVED:['APPROVED','approved'],DECLINED:['DECLINED','rejected'],WAITLIST:['WAIT LIST','waitlist']};const x=map[status]||[status,'pending'];return <span className={'status '+x[1]}>{x[0]}</span>}
function Table({headers,rows}){return <div className="tableWrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table></div>}
function Empty({text}){return <div className="empty"><ClipboardList size={30}/><p>{text}</p></div>}

class ErrorBoundary extends React.Component{constructor(props){super(props);this.state={error:null}}static getDerivedStateFromError(error){return {error}}componentDidCatch(error,info){console.error('EduLink render error',error,info)}render(){if(this.state.error)return <div className="safeError"><ShieldCheck size={42}/><h1>EduLink is still running</h1><p>This screen encountered an error. Your school records are still protected.</p><button className="primary" onClick={()=>this.setState({error:null})}>Return to application</button></div>;return this.props.children}}

createRoot(document.getElementById('root')).render(<ErrorBoundary><App/></ErrorBoundary>);
