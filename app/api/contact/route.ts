import { NextRequest, NextResponse } from 'next/server';
import { contactSchema, subjectLabels } from '@/lib/contact';
export const runtime='nodejs';
export async function POST(request:NextRequest){
 const origin=request.headers.get('origin');
 if(origin&&origin!==new URL(request.url).origin&&origin!=='https://otapexe.com'&&origin!=='https://www.otapexe.com')return NextResponse.json({error:'Request not allowed.'},{status:403});
 if(!request.headers.get('content-type')?.includes('application/json'))return NextResponse.json({error:'Invalid request.'},{status:415});
 if(Number(request.headers.get('content-length')||0)>24000)return NextResponse.json({error:'Message too large.'},{status:413});
 let input:unknown;
 try{const body=await request.text();if(body.length>24000)return NextResponse.json({error:'Message too large.'},{status:413});input=JSON.parse(body);}catch{return NextResponse.json({error:'Invalid request.'},{status:400});}
 const parsed=contactSchema.safeParse(input);
 if(!parsed.success)return NextResponse.json({error:'Please check your message details.'},{status:400});
 const data=parsed.data;
 if(data.website)return NextResponse.json({success:true});
 const key=process.env.RESEND_API_KEY;
 const from=process.env.CONTACT_FROM_EMAIL;
 if(!key||!from)return NextResponse.json({error:'Email delivery is currently unavailable. Please email us directly.'},{status:503});
 try{
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:['info@otapexe.com'],reply_to:data.email,subject:`Website enquiry: ${subjectLabels[data.subject]}`,text:`Name: ${data.name}\nEmail: ${data.email}\nCompany: ${data.company}\nSubject: ${subjectLabels[data.subject]}\n\n${data.message}`}),signal:AbortSignal.timeout(15000)});
 if(!response.ok)return NextResponse.json({error:'Unable to deliver your message. Please try again.'},{status:502});
 const result=await response.json();
 if(typeof result.id!=='string')return NextResponse.json({error:'Unable to confirm delivery.'},{status:502});
 return NextResponse.json({success:true});
 }catch{return NextResponse.json({error:'Email delivery is temporarily unavailable.'},{status:502});}
}
