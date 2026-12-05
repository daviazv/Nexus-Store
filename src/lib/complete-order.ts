import { ObjectId } from 'mongodb';
import { getDatabase } from '@/lib/mongodb';

export async function completeOrder(paymentId: string, amount: number) {
  const db = await getDatabase();
  const order = await db.collection('orders').findOne({ txid: paymentId, paymentProvider: 'zpay' });
  if (!order || Math.abs(order.totalAmount - amount) > 0.001) return false;
  const claimed = await db.collection('orders').updateOne(
    { _id: order._id, status: 'pending' },
    { $set: { status: 'completed', completedAt: new Date(), updatedAt: new Date() } }
  );
  if (claimed.modifiedCount) {
    for (const item of order.items) {
      await db.collection('products').updateOne({ _id: new ObjectId(item.productId) }, { $inc: { stock: -item.quantity } });
    }
    await db.collection('customers').updateOne(
      { email: order.customerEmail },
      { $setOnInsert: { name: order.customerName, createdAt: new Date() }, $inc: { orders: 1, totalSpent: order.totalAmount }, $set: { updatedAt: new Date() } },
      { upsert: true }
    );
  }
  return true;
}
