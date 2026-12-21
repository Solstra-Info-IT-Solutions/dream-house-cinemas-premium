import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
const schema = z.object({
  status: z.enum(["NEW","CONTACTED","IN_PROGRESS","CLOSED"]).optional(),
  adminNotes: z.string().max(5000).optional(),
  followUpAt: z.string().datetime().nullable().optional(),
});
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}) {
  const denied=await requireAdmin(); if(denied)return denied;
  const {id}=await params; const parsed=schema.safeParse(await req.json());
  if(!parsed.success)return NextResponse.json({error:"Invalid enquiry update"},{status:400});
  const data={...parsed.data,...(parsed.data.followUpAt!==undefined?{followUpAt:parsed.data.followUpAt?new Date(parsed.data.followUpAt):null}:{})};
  try{return NextResponse.json({enquiry:await db.enquiry.update({where:{id},data,include:{equipment:{include:{equipment:true}}}})});}
  catch{return NextResponse.json({error:"Enquiry not found"},{status:404});}
}
