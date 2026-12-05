import { MongoClient, Db } from 'mongodb';

let connection: Promise<MongoClient> | undefined;
declare global { var _nexusMongoConnection: Promise<MongoClient> | undefined; }

export async function getDatabase(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI não configurada');
  if (!connection) {
    connection = global._nexusMongoConnection || new MongoClient(uri, { serverSelectionTimeoutMS: 3000 }).connect();
    if (process.env.NODE_ENV === 'development') global._nexusMongoConnection = connection;
  }
  try { return (await connection).db(process.env.MONGODB_DATABASE || 'nexus_store'); }
  catch (error) { connection = undefined; throw error; }
}
