import assert from "assert";
import fetch from "node-fetch";

process.env.STATIC_DIR = "../client/html";
const { default: app } = await import("../app.js");
const server = app.listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

try {
  for (const query of ["", "&lang=en", "&lang=unknown"]) {
    const response = await fetch(`${baseUrl}/checkout?order=test${query}`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /lang="en"/);
    assert.match(html, /src="\.\/checkout\.js"/);
  }

  const response = await fetch(`${baseUrl}/checkout?order=test&lang=da`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /lang="da"/);
  assert.match(html, /Fulde navn/);
  assert.match(html, /Kortbetaling/);
  assert.match(html, /Det sikre kortfelt vises på engelsk/);
  assert.match(html, /src="\.\/checkout-da\.js"/);
  assert.match(html, /id="card-field"/);
  assert.match(html, /type="submit">Betal/);
  console.log("Checkout locale route tests passed");
} finally {
  await new Promise((resolve) => server.close(resolve));
}
