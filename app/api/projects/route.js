import { NextResponse } from 'next/server';
import { connectToDatabase, mapId } from '@/lib/db';

export async function GET() {
  try {
    const { db } = await connectToDatabase();
    const projects = await db.collection('projects').find({}).toArray();
    return NextResponse.json(projects.map(mapId));
  } catch (error) {
    console.error('Failed to get projects:', error);
    return NextResponse.json({ error: 'Failed to connect to database' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { db } = await connectToDatabase();
    
    const newProject = {
      projectName: body.projectName || 'Unnamed Project',
      clientName: body.clientName || 'N/A',
      budget: Number(body.budget) || 0,
      startDate: body.startDate || new Date().toISOString().split('T')[0],
      endDate: body.endDate || new Date().toISOString().split('T')[0],
      status: body.status || 'Planning',
      completion: Number(body.completion) || 0
    };

    const result = await db.collection('projects').insertOne(newProject);
    const savedProject = {
      id: result.insertedId.toString(),
      ...newProject
    };

    return NextResponse.json(savedProject, { status: 201 });
  } catch (error) {
    console.error('Failed to create project:', error);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 400 });
  }
}
