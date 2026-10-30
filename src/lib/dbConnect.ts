import mongoose from "mongoose";

const mongoDbUrl = process.env.MONGODB_URL;
const dbName = process.env.DB_NAME;

if (!mongoDbUrl || !dbName) {
  throw new Error("Missing MongoDB environment variables");
}

let cached = global.mongoose;
if (!cached) {
  // two condition: 1.null=no connection 2. promise=trying connection
  cached = global.mongoose = { conn: null, promise: null };
}

export const dbConnect = async () => {
  if (cached.conn) {
    return cached.conn; //already connection in cache then dont connect again
  }

  //   no conn and no promise then connect DB
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(`${mongoDbUrl}/${dbName}`)
      .then((conn) => conn.connection);
  }

  try {
    const conn = await cached.promise;
    return conn;
  } catch (error) {
    console.log(`Error connecting mongoDB: ${error}`);
  }
};
