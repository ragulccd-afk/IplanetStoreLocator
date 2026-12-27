import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function buildWhere(userId: string, role: string, sp: URLSearchParams): Prisma.CallDispositionWhereInput {
  const and: Prisma.CallDispositionWhereInput[] = [];
  if (role !== 'ADMIN') {
    and.push({ createdById: userId });
  }
  const issueType = sp.get('type')?.trim();
  if (issueType === 'DISPOSITION' || issueType === 'NETWORK_ISSUE' || issueType === 'OTHER_NUMBER_BILLING') {
    and.push({ issueType });
  }
  const q = sp.get('q')?.trim();
  if (q) {
    and.push({
      OR: [
        { cxName: { contains: q, mode: 'insensitive' } },
        { mobileNumber: { contains: q, mode: 'insensitive' } },
        { altMobileNumber: { contains: q, mode: 'insensitive' } },
        { storeCode: { contains: q, mode: 'insensitive' } },
        { model: { contains: q, mode: 'insensitive' } },
        { requirement: { contains: q, mode: 'insensitive' } },
        { agentName: { contains: q, mode: 'insensitive' } },
      ],
    });
  }
  return and.length > 0 ? { AND: and } : {};
}

export async function GET(request: NextRequest) {
  const auth = await requireUser(request);
  if (!auth.ok) return auth.response;

  try {
    const where = buildWhere(auth.user.id, auth.user.role, request.nextUrl.searchParams);
    const items = await prisma.callDisposition.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 300,
    });
    return NextResponse.json({ items });
  } catch (error) {
    console.error('GET /api/dispositions error:', (error as Error)?.message);
    return NextResponse.json({ error: 'Could not load disposition records.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireUser(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }
    const raw = body as Record<string, unknown>;
    const cxName = typeof raw.cxName === 'string' ? raw.cxName.trim() : '';
    const mobileNumber = typeof raw.mobileNumber === 'string' ? raw.mobileNumber.trim() : '';
    const altMobileNumber = typeof raw.altMobileNumber === 'string' ? raw.altMobileNumber.trim() : '';
    const storeCode = typeof raw.storeCode === 'string' ? raw.storeCode.trim() : '';
    const model = typeof raw.model === 'string' ? raw.model.trim() : '';
    const requirement = typeof raw.requirement === 'string' ? raw.requirement.trim() : '';
    const issueType =
      raw.issueType === 'NETWORK_ISSUE'
        ? 'NETWORK_ISSUE'
        : raw.issueType === 'OTHER_NUMBER_BILLING'
        ? 'OTHER_NUMBER_BILLING'
        : 'DISPOSITION';
    const networkQuality = typeof raw.networkQuality === 'string' ? raw.networkQuality.trim().slice(0, 24) : null;
    const networkInfo = typeof raw.networkInfo === 'string' ? raw.networkInfo.trim().slice(0, 64) : null;

    if (!cxName) return NextResponse.json({ error: 'Customer name is required.' }, { status: 400 });
    if (!mobileNumber) return NextResponse.json({ error: 'Mobile number is required.' }, { status: 400 });
    if (!requirement) return NextResponse.json({ error: 'Requirement / network issue is required.' }, { status: 400 });

    const item = await prisma.callDisposition.create({
      data: {
        cxName: cxName.slice(0, 120),
        mobileNumber: mobileNumber.slice(0, 32),
        altMobileNumber: altMobileNumber ? altMobileNumber.slice(0, 32) : null,
        storeCode: storeCode ? storeCode.slice(0, 40) : null,
        model: model ? model.slice(0, 120) : null,
        requirement: requirement.slice(0, 1000),
        issueType,
        networkQuality: networkQuality || null,
        networkInfo: networkInfo || null,
        agentName: auth.user.name,
        createdById: auth.user.id,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('POST /api/dispositions error:', (error as Error)?.message);
    return NextResponse.json({ error: 'Could not save disposition record.' }, { status: 500 });
  }
}
