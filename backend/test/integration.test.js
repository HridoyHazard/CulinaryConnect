import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import User from "../models/User.js";
import Table from "../models/Table.js";
import Item from "../models/Items.js";
import Reservation from "../models/Reservation.js";

let mongoServer;
let stripeServer;
let app;

const stripeState = {
  chargeMode: "success",
  customerCalls: 0,
  chargeCalls: 0,
  refundCalls: 0,
};

const startStripeStub = async () => {
  stripeServer = http.createServer((req, res) => {
    req.resume();
    req.on("end", () => {
      res.setHeader("Content-Type", "application/json");

      if (req.method === "POST" && req.url === "/v1/customers") {
        stripeState.customerCalls += 1;
        res.end(JSON.stringify({ id: `cus_test_${stripeState.customerCalls}` }));
        return;
      }

      if (req.method === "POST" && req.url === "/v1/charges") {
        stripeState.chargeCalls += 1;

        if (stripeState.chargeMode === "fail") {
          res.statusCode = 402;
          res.end(
            JSON.stringify({
              error: {
                type: "card_error",
                code: "card_declined",
                message: "Your card was declined.",
              },
            })
          );
          return;
        }

        res.end(
          JSON.stringify({
            id: `ch_test_${stripeState.chargeCalls}`,
            status: "succeeded",
          })
        );
        return;
      }

      if (req.method === "POST" && req.url === "/v1/refunds") {
        stripeState.refundCalls += 1;
        res.end(JSON.stringify({ id: `re_test_${stripeState.refundCalls}` }));
        return;
      }

      res.statusCode = 404;
      res.end(JSON.stringify({ error: { message: "Stripe stub: unknown route" } }));
    });
  });

  await new Promise((resolve) => stripeServer.listen(0, "127.0.0.1", resolve));
  const address = stripeServer.address();
  process.env.STRIPE_API_BASE = `http://127.0.0.1:${address.port}`;
};

before(async () => {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "integration-test-secret-that-is-long-enough-123";
  process.env.STRIPE_SECRET_KEY = "sk_test_integration_stub";

  await startStripeStub();
  mongoServer = await MongoMemoryServer.create({
    instance: { launchTimeout: 120000 },
  });
  process.env.MONGO_URI = mongoServer.getUri();

  const { default: connectDB } = await import("../config/db.js");
  await connectDB();
  app = (await import("../app.js")).default;
});

beforeEach(async () => {
  stripeState.chargeMode = "success";
  stripeState.customerCalls = 0;
  stripeState.chargeCalls = 0;
  stripeState.refundCalls = 0;

  await Promise.all([
    Reservation.deleteMany({}),
    Table.deleteMany({}),
    Item.deleteMany({}),
    User.deleteMany({}),
  ]);
});

after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  if (mongoServer) await mongoServer.stop();
  if (stripeServer) {
    await new Promise((resolve) => stripeServer.close(resolve));
  }
});

const seedInventory = async () => {
  const [table, secondTable] = await Table.create([
    {
      table_no: "231",
      seating_capacity: 4,
      status: "Available",
      picture: "https://res.cloudinary.com/demo/image/upload/table.jpg",
    },
    {
      table_no: "232",
      seating_capacity: 2,
      status: "Available",
      picture: "https://res.cloudinary.com/demo/image/upload/table2.jpg",
    },
  ]);

  const item = await Item.create({
    name: "Tuna Poke Bowl",
    description: "Fresh tuna, avocado, cucumber, and sesame.",
    price: 12.99,
    picture: "https://res.cloudinary.com/demo/image/upload/dish.jpg",
    category: "Entrees",
    quantity: 1,
  });

  return { table, secondTable, item };
};

const createUser = (overrides = {}) =>
  User.create({
    name: "Guest One",
    email: "guest1@example.com",
    password: "Password123!",
    ...overrides,
  });

const loginAgent = async (email, password = "Password123!") => {
  const agent = request.agent(app);
  const response = await agent
    .post("/api/users/auth")
    .send({ email, password })
    .expect(200);
  return { agent, response };
};

const reservationPayload = (table, item) => {
  const arrival = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  arrival.setUTCHours(18, 0, 0, 0);
  const departure = new Date(arrival.getTime() + 2 * 60 * 60 * 1000);

  return {
    customer_name: "Guest One",
    customer_email: "guest1@example.com",
    check_in_date: arrival.toISOString(),
    check_in_time: arrival.toISOString(),
    check_out_time: departure.toISOString(),
    tableId: String(table._id),
    itemsMenu: [{ itemId: String(item._id), quantity: 1 }],
    totalAmount: 0.01,
    token: { id: "tok_visa" },
  };
};

test("registration and login never expose password hashes or tokens to JavaScript", async () => {
  const registration = await request(app)
    .post("/api/users")
    .send({
      name: "New Guest",
      email: "NEW@example.com",
      password: "Password123!",
    })
    .expect(201);

  assert.equal(registration.body.email, "new@example.com");
  assert.equal(registration.body.password, undefined);
  assert.equal(registration.body.token, undefined);

  await request(app)
    .post("/api/users")
    .send({
      name: "New Guest",
      email: "new@example.com",
      password: "Password123!",
    })
    .expect(409);

  await request(app)
    .post("/api/users/auth")
    .send({ email: "new@example.com", password: "wrong-password" })
    .expect(401);

  const { response } = await loginAgent("new@example.com");
  const cookie = response.headers["set-cookie"].join(";");

  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Strict/i);
  assert.equal(response.body.token, undefined);
  assert.equal(response.body.user.password, undefined);
});

test("profile updates cannot escalate privileges and admin routes reject guests", async () => {
  await createUser();
  const { agent } = await loginAgent("guest1@example.com");

  const update = await agent
    .put("/api/users/profile")
    .send({ name: "Updated Guest", isAdmin: true })
    .expect(200);

  assert.equal(update.body.user.name, "Updated Guest");
  assert.equal(update.body.user.isAdmin, false);
  assert.equal(update.body.user.password, undefined);

  await agent.get("/api/users").expect(403);
  await agent.post("/api/tables").send({}).expect(403);
  await agent.get("/api/reservations").expect(403);
});

test("reservation pricing is authoritative, table locking is atomic, and ownership is enforced", async () => {
  const { table, item } = await seedInventory();
  await createUser();
  await createUser({
    name: "Guest Two",
    email: "guest2@example.com",
  });

  const { agent: owner, response: ownerLogin } = await loginAgent(
    "guest1@example.com"
  );
  const { agent: otherGuest } = await loginAgent("guest2@example.com");

  const created = await owner
    .post("/api/reservations")
    .send(reservationPayload(table, item))
    .expect(201);

  assert.equal(created.body.totalAmount, 69.28);
  assert.equal(created.body.menuSubtotal, 12.99);
  assert.equal(created.body.taxAmount, 6.3);
  assert.equal(created.body.paymentStatus, "succeeded");
  assert.equal(created.body.userId, ownerLogin.body.user._id);

  const bookedTable = await Table.findById(table._id).lean();
  assert.equal(bookedTable.status, "Booked");

  const chargesBefore = stripeState.chargeCalls;
  await otherGuest
    .post("/api/reservations")
    .send(reservationPayload(table, item))
    .expect(409);
  assert.equal(stripeState.chargeCalls, chargesBefore);

  await otherGuest.get(`/api/reservations/${created.body._id}`).expect(404);
  await otherGuest.get(`/api/reservations/user/${created.body.userId}`).expect(403);
  await otherGuest.put(`/api/reservations/cancel/${created.body._id}`).expect(404);

  const ownReservations = await owner
    .get(`/api/reservations/user/${created.body.userId}`)
    .expect(200);
  assert.equal(ownReservations.body.length, 1);

  await owner.put(`/api/reservations/cancel/${created.body._id}`).expect(200);
  const releasedTable = await Table.findById(table._id).lean();
  assert.equal(releasedTable.status, "Available");

  await owner.put(`/api/reservations/cancel/${created.body._id}`).expect(409);
});

test("a declined payment releases the table and creates no reservation", async () => {
  const { table, item } = await seedInventory();
  await createUser();
  const { agent } = await loginAgent("guest1@example.com");
  stripeState.chargeMode = "fail";

  const response = await agent
    .post("/api/reservations")
    .send(reservationPayload(table, item))
    .expect(402);

  assert.match(response.body.message, /declined/i);
  assert.equal(await Reservation.countDocuments(), 0);
  const unchangedTable = await Table.findById(table._id).lean();
  assert.equal(unchangedTable.status, "Available");
});

test("only administrators can create resources and invalid payloads are rejected", async () => {
  await createUser();
  await createUser({
    name: "Restaurant Admin",
    email: "admin@example.com",
    isAdmin: true,
  });

  const { agent: guest } = await loginAgent("guest1@example.com");
  const { agent: admin } = await loginAgent("admin@example.com");

  const tablePayload = {
    table_no: "310",
    seating_capacity: 6,
    status: "Available",
    picture: "https://res.cloudinary.com/demo/image/upload/new-table.jpg",
  };

  await guest.post("/api/tables").send(tablePayload).expect(403);
  await admin.post("/api/tables").send(tablePayload).expect(201);
  await admin.post("/api/tables").send(tablePayload).expect(409);

  await admin
    .post("/api/menus")
    .send({
      name: "Bad Category",
      description: "This category does not exist.",
      price: 10,
      category: "Unknown",
      picture: "https://res.cloudinary.com/demo/image/upload/dish.jpg",
    })
    .expect(400);

  const createdDish = await admin
    .post("/api/menus")
    .send({
      name: "Lemon Soda",
      description: "Refreshing lemon-flavored soda.",
      price: 3.99,
      category: "Beverages",
      picture: "https://res.cloudinary.com/demo/image/upload/soda.jpg",
    })
    .expect(201);

  assert.equal(createdDish.body.price, 3.99);
  assert.equal(createdDish.body.quantity, 1);
});
