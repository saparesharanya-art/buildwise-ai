import { NextResponse } from 'next/server';
import { connectToDatabase, mapId } from '@/lib/db';
import { ObjectId } from 'mongodb';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const { db } = await connectToDatabase();
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid Project ID' }, { status: 400 });
    }

    const project = await db.collection('projects').findOne({ _id: new ObjectId(id) });
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    return NextResponse.json(mapId(project));
  } catch (error) {
    console.error('Failed to get project details:', error);
    return NextResponse.json({ error: 'Database operations error' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { db } = await connectToDatabase();

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid Project ID' }, { status: 400 });
    }

    const updateFields = {};
    if (body.projectName !== undefined) updateFields.projectName = body.projectName;
    if (body.clientName !== undefined) updateFields.clientName = body.clientName;
    if (body.budget !== undefined) updateFields.budget = Number(body.budget);
    if (body.startDate !== undefined) updateFields.startDate = body.startDate;
    if (body.endDate !== undefined) updateFields.endDate = body.endDate;
    if (body.status !== undefined) updateFields.status = body.status;
    if (body.completion !== undefined) updateFields.completion = Number(body.completion);

    const result = await db.collection('projects').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateFields },
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json(mapId(result));
  } catch (error) {
    console.error('Failed to update project:', error);
    return NextResponse.json({ error: 'Failed to update project' }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const { db } = await connectToDatabase();

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid Project ID' }, { status: 400 });
    }

    const result = await db.collection('projects').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Cascade delete progress logs matching this project ID (can be either string or ObjectId depending on seed/creation)
    await db.collection('progress').deleteMany({
      $or: [
        { projectId: id },
        { projectId: new ObjectId(id) }
      ]
    });

    return NextResponse.json({ message: 'Project and associated logs deleted successfully' });
  } catch (error) {
    console.error('Failed to delete project:', error);
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 });
  }
}
