import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { todayIST } from '@/lib/leads';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const auth = await requireUser(request);
  if (!auth.ok) return auth.response;

  try {
    const sp = request.nextUrl.searchParams;
    const and: Prisma.CallDispositionWhereInput[] = [];
    if (auth.user.role !== 'ADMIN') {
      and.push({ createdById: auth.user.id });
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

    const rows = await prisma.callDisposition.findMany({
      where: and.length > 0 ? { AND: and } : {},
      orderBy: { createdAt: 'desc' },
      take: 5000,
    });

    const header = [
      'Date & Time (IST)',
      'Agent Name',
      'Type',
      'CX Name',
      'Mobile Number',
      'Alt Mobile Number',
      'Store Code',
      'Model',
      'Requirement / Network Issue',
      'Network Quality',
      'Network Speed / Latency',
    ];
    const aoa: unknown[][] = [header];
    for (const r of rows) {
      const istTime = new Date(r.createdAt).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      aoa.push([
        istTime,
        r.agentName,
        r.issueType === 'NETWORK_ISSUE'
          ? 'Network Issue'
          : r.issueType === 'OTHER_NUMBER_BILLING'
          ? 'Other Number Billing'
          : 'Disposition',
        r.cxName,
        r.mobileNumber,
        r.altMobileNumber ?? '',
        r.storeCode ?? '',
        r.model ?? '',
        r.requirement,
        r.networkQuality ?? '',
        r.networkInfo ?? '',
      ]);
    }

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [22, 18, 15, 22, 16, 16, 14, 20, 44, 15, 22].map((wch) => ({ wch }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Dispositions');
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="Disposition_Network_Issues_${todayIST()}.xlsx"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('GET /api/dispositions/export error:', (error as Error)?.message);
    return NextResponse.json({ error: 'Could not export disposition records.' }, { status: 500 });
  }
}
