import mongoose from "mongoose";

const User = mongoose.model("User", new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true }));

const Estimate = mongoose.model("Estimate", new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  name: String, provider: String, instance: String, hours: Number, storage: Number, storageType: String, transfer: Number
}, { timestamps: true }));

const plain = doc => {
  if (!doc) return null;
  const { _id, __v, userId, updatedAt, ...rest } = doc.toObject ? doc.toObject() : doc;
  return { id: String(_id), ...rest };
};

export async function connect(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  await User.init(); // builds the unique email index
}

export const users = {
  async create(data) {
    try { return plain(await User.create(data)); }
    catch (error) { if (error.code === 11000) return null; throw error; }
  },
  async findByEmail(email) { return plain(await User.findOne({ email }).lean()); },
  async findById(id) { return mongoose.isValidObjectId(id) ? plain(await User.findById(id).lean()) : null; }
};

export const estimates = {
  async list(userId) { return (await Estimate.find({ userId }).sort({ createdAt: -1 }).lean()).map(plain); },
  async create(userId, data) { return plain(await Estimate.create({ ...data, userId })); },
  async remove(userId, id) {
    if (!mongoose.isValidObjectId(id)) return false;
    return (await Estimate.deleteOne({ _id: id, userId })).deletedCount === 1;
  },
  async removeAll(userId) { return (await Estimate.deleteMany({ userId })).deletedCount; }
};
