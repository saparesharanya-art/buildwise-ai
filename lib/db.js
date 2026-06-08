import { MongoClient, ObjectId } from 'mongodb';

const uri = process.env.MONGODB_URI;
const options = {
  connectTimeoutMS: 5000,
  serverSelectionTimeoutMS: 5050
};

let client;
let clientPromise;

if (!uri) {
  console.warn('WARNING: MONGODB_URI environment variable is missing from .env.local');
}

if (process.env.NODE_ENV === 'development') {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri || 'mongodb://localhost:27017/buildwise', options);
    global._mongoClientPromise = client.connect().catch(err => {
      console.error('Failed to connect to MongoDB:', err.message);
      return null;
    });
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri || 'mongodb://localhost:27017/buildwise', options);
  clientPromise = client.connect().catch(err => {
    console.error('Failed to connect to MongoDB in production:', err.message);
    return null;
  });
}

export async function connectToDatabase() {
  const connection = await clientPromise;
  if (!connection) {
    throw new Error('Database connection is not available. Please verify MONGODB_URI configuration.');
  }
  // Extract database name from URI if present, default to 'buildwise'
  const dbName ='buildwise';
  const db = connection.db(dbName || 'buildwise');
  
  // Run seed check
  await seedDatabase(db);

  return { client: connection, db };
}

// Convert ObjectId to string ID for frontend compatibility
export function mapId(doc) {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return { id: _id.toString(), ...rest };
}

async function seedDatabase(db) {
  try {
    const projectsCol = db.collection('projects');
    const workersCol = db.collection('workers');
    const progressCol = db.collection('progress');

    const projectCount = await projectsCol.countDocuments();
    if (projectCount === 0) {
      console.log('Seeding projects collection...');
      const result = await projectsCol.insertMany([
        {
          projectName: 'Apex Commercial Center',
          clientName: 'Apex Development Corp',
          budget: 1250000,
          startDate: '2026-01-15',
          endDate: '2026-12-20',
          status: 'In Progress',
          completion: 45
        },
        {
          projectName: 'Greenwood Residential Villa',
          clientName: 'John Miller',
          budget: 450000,
          startDate: '2026-03-01',
          endDate: '2026-09-15',
          status: 'In Progress',
          completion: 70
        },
        {
          projectName: 'Bridgeport Logistics Hub',
          clientName: 'Bridgeport Port Authority',
          budget: 3800000,
          startDate: '2025-06-10',
          endDate: '2026-05-30',
          status: 'Completed',
          completion: 100
        },
        {
          projectName: 'Oakwood Heights Apartments',
          clientName: 'Oakwood Living Partners',
          budget: 2100000,
          startDate: '2026-05-01',
          endDate: '2027-08-30',
          status: 'Planning',
          completion: 10
        }
      ]);

      // Seed progress logs using these generated project IDs
      const insertedProjects = await projectsCol.find({}).toArray();
      const apexProj = insertedProjects.find(p => p.projectName === 'Apex Commercial Center');
      const greenProj = insertedProjects.find(p => p.projectName === 'Greenwood Residential Villa');

      const progressCount = await progressCol.countDocuments();
      if (progressCount === 0) {
        console.log('Seeding progress logs collection...');
        await progressCol.insertMany([
          {
            projectId: apexProj ? apexProj._id.toString() : '1',
            notes: 'Foundation concrete pouring completed successfully. Checked structural reinforcement and verified strength parameters.',
            imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80',
            date: '2026-05-20'
          },
          {
            projectId: apexProj ? apexProj._id.toString() : '1',
            notes: 'Steel framing installation started on the ground floor. Safety briefing conducted for all high-elevation workers.',
            imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
            date: '2026-06-01'
          },
          {
            projectId: apexProj ? apexProj._id.toString() : '1',
            notes: 'First level slab curing in progress. Exterior bricklaying commenced.',
            imageUrl: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?auto=format&fit=crop&w=800&q=80',
            date: '2026-06-07'
          },
          {
            projectId: greenProj ? greenProj._id.toString() : '2',
            notes: 'Roof framing complete. Commencing internal plumbing and electrical wiring installations.',
            imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
            date: '2026-06-05'
          }
        ]);
      }
    }

    const workerCount = await workersCol.countDocuments();
    if (workerCount === 0) {
      console.log('Seeding workers collection...');
      await workersCol.insertMany([
        {
          name: 'Carlos Rodriguez',
          phone: '+1 (555) 019-2834',
          dailyWage: 180,
          role: 'Site Supervisor'
        },
        {
          name: 'Sarah Jenkins',
          phone: '+1 (555) 014-9283',
          dailyWage: 220,
          role: 'Structural Engineer'
        },
        {
          name: 'Marcus Vance',
          phone: '+1 (555) 012-3984',
          dailyWage: 150,
          role: 'Master Mason'
        },
        {
          name: 'David Kim',
          phone: '+1 (555) 018-4756',
          dailyWage: 120,
          role: 'General Laborer'
        },
        {
          name: 'Elena Rostova',
          phone: '+1 (555) 017-3829',
          dailyWage: 190,
          role: 'Safety Officer'
        }
      ]);
    }
  } catch (err) {
    console.error('Error seeding database:', err.message);
  }
}
