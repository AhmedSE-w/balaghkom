import {test, expect, beforeAll, afterAll} from "vitest";
import app from "../src/app.js";
import {readFileSync} from "node:fs";

const photo = readFileSync("test/photo.jpg");

let server;
let url;

beforeAll(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  url = `http://localhost:${server.address().port}`;
});

afterAll(() => {
  server.close();
});

const post = (path, body) => 
  fetch(url + path, {
    method: "POST",
    headers: {"Content-type": "application/json"},
    body: JSON.stringify(body),
  });

  test("sign up with a normal account", async () => {
    const res = await post("/signup", {name: "Ahmed", phone: "0500000001", password: "1234"});
    expect(res.status).toBe(201);
  });

  test("sign up without a phone", async () => {
    const res = await post("/signup", {name: "Ahmed", password: "1234"});
    expect(res.status).toBe(400);
  });
  test("sign up with the same phone twice", async () => {
    const user = {name: "Ahmed", phone: "0500000002", password: "1234"};
    await post("/signup", user);
    const res = await post("/signup", user);
    expect(res.status).toBe(409);
  });

  test("log in with the right password", async () => {
    await post("/signup", {name: "Ahmed", phone: "0500000003", password: "1234"});
    const res = await post("/login", {phone: "0500000003", password: "1234"});
    expect(res.status).toBe(200)
  });
   test("log in with a wrong password", async () => {
    await post("/signup", {name: "Ahmed", phone: "0500000004", password: "1234"});
    const res = await post("/login", {phone: "0500000004", password: "9999"});
    expect(res.status).toBe(401)
  });

  const logIn = async (phone) => {
    await post("/signup", {name: "Ahmed", phone, password: "1234"});
    const res = await post("/login", {phone, password: "1234"});
    return res.headers.get("set-cookie");
  };

  const sendReport = async (cookie, changes) => {
    const report = {
      photo: new File([photo], "photo.jpg", {type: "image/jpeg"}),
      text: "pothole",
      lat: "24.7136",
      lng: "46.6753",
      ...changes,
    };
    const data = new FormData();
    for (const [name, value] of Object.entries(report)) {
      data.append(name, value);
    }
    return fetch(url + "/reports", {method: "POST", headers: {cookie}, body: data});
  };

  test("send a valid report", async () => {
    const cookie = await logIn("0500000005");
    const res = await sendReport(cookie);
    expect(res.status).toBe(201);
  });

  test("reject a report with an empty text", async () => {
    const cookie = await logIn("0500000006");
    const res = await sendReport(cookie, {text: "  "});
    const result = await res.json();
    expect(res.status).toBe(400);
    expect(result.error).toBe("text is required");
  });

  test("reject a report without a photo", async () => {
    const cookie = await logIn("0500000007");
    const res = await sendReport(cookie, {photo: "  "});
    const result = await res.json();
    expect(res.status).toBe(400);
    expect(result.error).toBe("photo is required");
  });

  test("reject a report with a wrong location", async () => {
    const cookie = await logIn("0500000008");
    const res = await sendReport(cookie, {lat: "200"});
    const result = await res.json();
    expect(res.status).toBe(400);
    expect(result.error).toBe("location is not valid");
  });
  test("reject a photo taken too far away", async () => {
    const cookie = await logIn("0500000009");
    const res = await sendReport(cookie, {lat: "24.9"});
    const result = await res.json();
    expect(res.status).toBe(400);
    expect(result.error).toBe("the photo was taken too far from report");
  });
  
  test("reject a file that is not a photo", async () => {
    const cookie = await logIn("0500000010");
    const file = new File(["hello"], "notes.txt", {type: "text/plain"});
    const res = await sendReport(cookie, {photo: file});
    const result = await res.json();
    expect(res.status).toBe(400);
    expect(result.error).toBe("photo is required");
  });

  test("reject a report without login", async () => {
    const res = await sendReport("");
    const result = await res.json();
    expect(res.status).toBe(401);
    expect(result.error).toBe("please log in first");
  });