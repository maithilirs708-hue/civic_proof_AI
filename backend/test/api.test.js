const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { app } = require("../src/app");
const { env } = require("../src/config/env");
const mongoose = require("mongoose");
const UploadedAsset = require("../src/models/UploadedAsset");

test("health endpoint reports database availability without claiming persistence", async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/health`);
  const body = await response.json();
  assert.ok([200, 503].includes(response.status));
  assert.equal(body.data.database, response.status === 200 ? "connected" : "disconnected");
  assert.ok(body.data.timestamp);
});

test("invalid API input returns the shared error envelope and request identifier", async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/complaints`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "missing fields" }),
  });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error.code, "VALIDATION_ERROR");
  assert.ok(Array.isArray(body.error.details));
  assert.equal(body.requestId, response.headers.get("x-request-id"));
});

test("upload route persists asset metadata before returning an image URL", async (context) => {
  const server = app.listen(0);
  let uploadedPath;
  let uploadedFilename;
  context.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    if (uploadedPath) await fs.rm(uploadedPath, { force: true });
    if (uploadedFilename && mongoose.connection.readyState === 1) {
      await UploadedAsset.deleteOne({ filename: uploadedFilename });
    }
  });
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l1sAAAAASUVORK5CYII=",
    "base64"
  );
  const form = new FormData();
  form.append("file", new Blob([png], { type: "image/png" }), "evidence.png");
  const response = await fetch(`${baseUrl}/api/uploads`, { method: "POST", body: form });
  const body = await response.json();
  if (mongoose.connection.readyState !== 1) {
    assert.equal(response.status, 503);
    assert.equal(body.error.code, "DATABASE_UNAVAILABLE");
    return;
  }
  assert.equal(response.status, 201);
  assert.equal(body.data.mimeType, "image/png");
  uploadedFilename = body.data.fileName;
  uploadedPath = path.join(env.uploadDir, body.data.fileName);
  const servedFile = await fetch(body.data.url);
  assert.equal(servedFile.status, 200);
});
