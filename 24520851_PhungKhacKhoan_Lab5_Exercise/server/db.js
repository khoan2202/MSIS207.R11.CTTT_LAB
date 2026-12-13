import mongoose from "mongoose";

// Mongoose 8: không truyền useNewUrlParser / useUnifiedTopology, không dùng callback.
export function requireEnv(name, env = process.env) {
  if (!env[name]) throw new Error(`Thiếu biến môi trường ${name} — sao chép .env.example thành .env rồi điền giá trị.`);
  return env[name];
}

export async function connectDb(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

export async function disconnectDb() {
  await mongoose.disconnect();
}
