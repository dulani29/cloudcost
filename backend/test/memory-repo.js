import { randomUUID } from "node:crypto";

export function memoryRepos() {
  const people = [];
  let items = [];
  return {
    users: {
      async create(data) {
        if (people.some(u => u.email === data.email)) return null;
        const user = { id: randomUUID(), ...data };
        people.push(user);
        return user;
      },
      async findByEmail(email) { return people.find(u => u.email === email) || null; },
      async findById(id) { return people.find(u => u.id === id) || null; }
    },
    estimates: {
      async list(userId) { return items.filter(i => i.userId === userId).map(({ userId: _, ...i }) => i); },
      async create(userId, data) {
        const item = { id: randomUUID(), createdAt: new Date().toISOString(), ...data };
        items.unshift({ ...item, userId });
        return item;
      },
      async remove(userId, id) {
        const before = items.length;
        items = items.filter(i => !(i.userId === userId && i.id === id));
        return items.length < before;
      },
      async removeAll(userId) {
        const before = items.length;
        items = items.filter(i => i.userId !== userId);
        return before - items.length;
      }
    }
  };
}
