import { NextResponse } from 'next/server';
import { connectToDatabase, mapId } from '@/lib/db';
import fs from 'fs';
import path from 'path';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('project_id');
    
    const { db } = await connectToDatabase();
    
    let query = {};
    if (projectId) {
      query.projectId = projectId;
    }
    
    const logs = await db.collection('progress').find(query).toArray();
    
    // Sort logs by date descending
    logs.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    return NextResponse.json(logs.map(mapId));
  } catch (error) {
    console.error('Failed to get progress logs:', error);
    return NextResponse.json({ error: 'Failed to connect to database' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    let projectId, notes, imageUrl, date;

    const { db } = await connectToDatabase();

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      projectId = formData.get('projectId');
      notes = formData.get('notes');
      date = formData.get('date') || new Date().toISOString().split('T')[0];
      
      const file = formData.get('image');
      if (file && typeof file === 'object' && file.name) {
        // Ensure uploads folder exists
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        
        const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
        const filePath = path.join(uploadsDir, filename);
        
        const buffer = Buffer.from(await file.arrayBuffer());
        fs.writeFileSync(filePath, buffer);
        imageUrl = `/uploads/${filename}`;
      } else {
        imageUrl = formData.get('imageUrl') || 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80';
      }
    } else {
      const body = await request.json();
      projectId = body.projectId;
      notes = body.notes;
      imageUrl = body.imageUrl || 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80';
      date = body.date || new Date().toISOString().split('T')[0];
    }

    if (!projectId || !notes) {
      return NextResponse.json({ error: 'Project ID and Progress Notes are required' }, { status: 400 });
    }

    const newLog = {
      projectId: String(projectId),
      notes: String(notes),
      imageUrl: String(imageUrl),
      date: String(date)
    };

    const result = await db.collection('progress').insertOne(newLog);
    const savedLog = {
      id: result.insertedId.toString(),
      ...newLog
    };

    return NextResponse.json(savedLog, { status: 201 });
  } catch (error) {
    console.error('Error in progress upload:', error);
    return NextResponse.json({ error: 'Failed to create progress log' }, { status: 500 });
  }
}
