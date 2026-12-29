// Tests for ratings, favourites, photo checks and the login limit.
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import request from "supertest";
import Dish from "../src/models/Dish.js";
import Favourite from "../src/models/Favourite.js";
import Rating from "../src/models/Rating.js";
import Restaurant from "../src/models/Restaurant.js";
import { app, dish, makeAccount, profile, startDatabase, stopDatabase } from "./testDatabase.js";

let cook, eater, dishId;

before(async () => {
  await startDatabase();
  cook = await makeAccount("restaurant");
  eater = await makeAccount("user");
  await cook("put", "/my-restaurant", profile);
  dishId = (await cook("post", "/my-restaurant/dishes", dish)).body.dish._id;
  await Restaurant.updateOne({}, { approved: true });
});
after(stopDatabase);

describe("ratings and favourites", () => {
  it("a second rating replaces the first", async () => {
    await eater("put", `/dishes/${dishId}/rating`, { stars: 5 });
    const { body } = await eater("put", `/dishes/${dishId}/rating`, { stars: 3 });
    assert.deepEqual(body, { myStars: 3, averageRating: 3, ratingCount: 1 });
    assert.equal(await Rating.countDocuments(), 1);
  });

  it("only whole stars from 1 to 5 are accepted", async () => {
    for (const stars of [0, 6, 2.5, "5", null]) {
      assert.equal((await eater("put", `/dishes/${dishId}/rating`, { stars })).status, 400, String(stars));
    }
  });

  it("saving a favourite twice gives one favourite", async () => {
    await eater("put", `/dishes/${dishId}/favourite`);
    await eater("put", `/dishes/${dishId}/favourite`);
    assert.equal(await Favourite.countDocuments(), 1);
  });

  it("deleting a dish also deletes its ratings and favourites", async () => {
    const id = (await cook("post", "/my-restaurant/dishes", dish)).body.dish._id;
    await eater("put", `/dishes/${id}/rating`, { stars: 4 });
    await eater("put", `/dishes/${id}/favourite`);
    assert.equal((await cook("delete", `/my-restaurant/dishes/${id}`)).status, 204);
    assert.equal(await Dish.countDocuments({ _id: id }), 0);
    assert.equal(await Rating.countDocuments({ dish: id }), 0);
    assert.equal(await Favourite.countDocuments({ dish: id }), 0);
  });
});

describe("photos", () => {
  const upload = (file) =>
    cook("put", `/my-restaurant/dishes/${dishId}/photo`).attach("photo", file, { filename: "photo.png", contentType: "image/png" });

  it("refuses a file that only pretends to be an image", async () => {
    assert.equal((await upload(Buffer.from("<script>alert(1)</script>"))).status, 400);
  });

  it("refuses a file over 5 MB", async () => {
    const { status, body } = await upload(Buffer.alloc(5 * 1024 * 1024 + 1));
    assert.equal(status, 400);
    assert.match(body.message, /5 MB/);
  });
});

describe("login", () => {
  it("only the frontend's address is allowed by CORS", async () => {
    const response = await request(app).get("/api/health").set("Origin", "https://evil.example");
    assert.equal(response.headers["access-control-allow-origin"], "http://localhost:5180");
  });

  it("stops after 10 wrong passwords", async () => {
    const wrong = () => request(app).post("/api/auth/login").send({ email: "test1@example.com", password: "wrong" });
    for (let attempt = 1; attempt <= 10; attempt++) assert.equal((await wrong()).status, 401);
    assert.equal((await wrong()).status, 429);
  });
});
