import mongoose from "mongoose";

// npm run db:init — biến mongod local (chạy với --replSet rs0) thành replica set 1 node.
// Change Streams chỉ hoạt động trên replica set. Atlas đã có sẵn nên không cần bước này.
const conn = await mongoose.createConnection("mongodb://127.0.0.1:27017/?directConnection=true").asPromise();
try {
  await conn.db.admin().command({ replSetInitiate: { _id: "rs0", members: [{ _id: 0, host: "127.0.0.1:27017" }] } });
  console.log("Đã khởi tạo replica set rs0.");
} catch (err) {
  if (err.codeName !== "AlreadyInitialized") throw err;
  console.log("Replica set rs0 đã có sẵn.");
} finally {
  await conn.close();
}
