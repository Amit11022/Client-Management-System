import mongoose from 'mongoose';

const globalCache = globalThis.__cmsMongooseCache || {
  conn: null,
  promise: null,
};
globalThis.__cmsMongooseCache = globalCache;

export function getMongoUri() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (uri && uri.trim()) return uri.trim();

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Missing MongoDB connection string. Set MONGO_URI (MongoDB Atlas) in environment variables.'
    );
  }

  return 'mongodb://127.0.0.1:27017/client_management_system';
}

export async function connectDB() {
  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  if (!globalCache.promise) {
    const uri = getMongoUri();
    mongoose.set('strictQuery', true);
    globalCache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
      })
      .then((conn) => {
        console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      })
      .catch((error) => {
        globalCache.promise = null;
        throw error;
      });
  }

  globalCache.conn = await globalCache.promise;
  return globalCache.conn;
}

export function getDBStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
