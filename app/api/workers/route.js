import { NextResponse } from 'next/server';
import { connectToDatabase, mapId } from '@/lib/db';

export async function GET() {
  try {
    const { db } = await connectToDatabase();
    const workers = await db.collection('workers').find({}).toArray();
    return NextResponse.json(workers.map(mapId));
  } catch (error) {
    console.error('Failed to get workers:', error);
    return NextResponse.json({ error: 'Failed to load workers from database' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { db } = await connectToDatabase();

    const newWorker = {
      name: body.name || 'Unnamed Worker',
      phone: body.phone || '',
      dailyWage: Number(body.dailyWage) || 0,
      role: body.role || 'General Laborer'
    };

    const result = await db.collection('workers').insertOne(newWorker);
    const savedWorker = {
      id: result.insertedId.toString(),
      ...newWorker
    };

    return NextResponse.json(savedWorker, { status: 201 });
  } catch (error) {
    console.error('Failed to add worker:', error);
    return NextResponse.json({ error: 'Failed to create worker profile' }, { status: 400 });
  }
}
