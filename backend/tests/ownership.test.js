// Tests for the rules about who may change what.
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import request from "supertest";
import Dish from "../src/models/Dish.js";
import Restaurant from "../src/models/Restaurant.js";
import { app, dish, makeAccount, profile, startDatabase, stopDatabase } from "./testDatabase.js";

let cookA, cookB, eater, dishPath;

before(async () => {
  await startDatabase();
  [cookA, cookB, eater] = await Promise.all([makeAccount("restaurant"), makeAccount("restaurant"), makeAccount("user")]);
  await cookA("put", "/my-restaurant", { ...profile, name: "Kitchen A" });
  await cookB("put", "/my-restaurant", { ...profile, name: "Kitchen B" });
  const { body } = await cookA("post", "/my-restaurant/dishes", dish);
  dishPath = `/my-restaurant/dishes/${body.dish._id}`;
});
after(stopDatabase);

describe("a restaurant and the dishes of another restaurant", () => {
  it("cannot read, change, switch off or delete them", async () => {
    for (const [method, data] of [["get"], ["put", { ...dish, name: "Hacked" }], ["patch", { available: false }], ["delete"]]) {
      const response = await cookB(method, dishPath, data);
      assert.equal(response.status, 404, method);
    }
    const unchanged = await Dish.findOne({ name: "Momo" });
    assert.equal(unchanged.available, true);
  });

  it("does not see them in its own list", async () => {
    const { body } = await cookB("get", "/my-restaurant/dishes");
    assert.deepEqual(body.dishes, []);
  });

  it("cannot move a dish to another restaurant", async () => {
    const other = await Restaurant.findOne({ name: "Kitchen B" });
    await cookA("put", dishPath, { ...dish, restaurant: other._id });
    const saved = await Dish.findOne({ name: "Momo" });
    assert.notEqual(String(saved.restaurant), String(other._id));
  });

  it("can change its own dish", async () => {
    const { status, body } = await cookA("put", dishPath, { ...dish, price: 250 });
    assert.equal(status, 200);
    assert.equal(body.dish.price, 250);
  });
});

describe("roles", () => {
  it("a visitor without a login gets nothing", async () => {
    for (const path of ["/my-restaurant", "/recommendations", "/favourites", "/auth/me"]) {
      assert.equal((await request(app).get(`/api${path}`)).status, 401, path);
    }
  });

  it("a user cannot use the restaurant pages", async () => {
    assert.equal((await eater("get", "/my-restaurant")).status, 403);
    assert.equal((await eater("post", "/my-restaurant/dishes", dish)).status, 403);
  });

  it("a restaurant cannot use the user pages", async () => {
    assert.equal((await cookA("get", "/favourites")).status, 403);
    assert.equal((await cookA("put", "/preferences", { tastes: dish.tastes, allergies: [] })).status, 403);
  });

  it("nobody can register as an admin", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ name: "X", email: "admin@example.com", password: "test-password", role: "admin" });
    assert.equal(response.status, 400);
  });
});

describe("approval", () => {
  it("a restaurant cannot approve itself", async () => {
    const { body } = await cookA("put", "/my-restaurant", { ...profile, name: "Kitchen A", approved: true });
    assert.equal(body.restaurant.approved, false);
  });

  it("users only see dishes after approval", async () => {
    const search = "/recommendations?lat=27.71&lng=85.32&distance=5";
    const userDishPath = dishPath.replace("/my-restaurant", "");
    assert.equal((await eater("get", search)).body.dishes.length, 0);
    assert.equal((await eater("get", userDishPath)).status, 404);

    await Restaurant.updateOne({ name: "Kitchen A" }, { approved: true }); // what the approval script does

    assert.equal((await eater("get", search)).body.dishes.length, 1);
    assert.equal((await eater("get", userDishPath)).status, 200);
  });
});

describe("allergen confirmation", () => {
  const confirmed = async () => (await cookA("get", dishPath)).body.dish.allergensConfirmed;

  it("must be done again after the ingredients or allergens change", async () => {
    await cookA("patch", dishPath, { allergensConfirmed: true });
    assert.equal(await confirmed(), true);

    await cookA("put", dishPath, { ...dish, price: 300 });
    assert.equal(await confirmed(), true, "a new price changes nothing");

    await cookA("put", dishPath, { ...dish, allergens: ["gluten", "soy"] });
    assert.equal(await confirmed(), false);
  });

  it("cannot be hidden inside a normal edit", async () => {
    await cookA("put", dishPath, { ...dish, allergensConfirmed: true });
    assert.equal(await confirmed(), false);
  });
});
