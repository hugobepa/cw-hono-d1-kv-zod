import { Hono } from "hono";
import { z } from "zod";

const postSchema = z.object({
  name: z.string(),
  price: z.number(),
});

type Bindings = { DB: D1Database; MY_VAR: string; KV_STORE: KVNamespace };

const app = new Hono<{ Bindings: Bindings }>();

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

// ruta estatica
app.get("/customers", (c) => {
  return c.json([
    { id: 1, name: "John Doe" },
    { id: 2, name: "Jane Doe" },
    { id: 3, name: `Customer ${c.env.MY_VAR}` },
  ]);
});
// ruta dinamica
app.get("/customers/:id", (c) => {
  const customerId: string = c.req.param("id");
  return c.json({ id: customerId, name: `Customer ${customerId}` });
});

app.post("/product", async (c) => {
  const body = await c.req.json();
  const result = postSchema.safeParse(body);
  if (!result.success)
    return c.json(
      { errors: result.error.issues, name: result.error.name },
      400,
    );
  const { name, price } = result.data;
  return c.json(`Created product ${name} with price ${price}`);
});

app.get("/product/:id", async (c) => {
  const productId = await c.req.param("id");

  const db = c.env.DB;

  const stmt = db
    .prepare("SELECT * FROM products WHERE id = ?")
    .bind(productId);

  const product = await stmt.first();

  if (!product) {
    return c.json({ message: `Product with id ${productId} not found` }, 404);
  }

  return c.json(product);
});

app.get("/api", async (c) => {
  const bindings = c.env;
  const deferred = await bindings.KV_STORE.get("queyCount2");
  const queryCount = deferred ? parseInt(deferred) : 0;
  await bindings.KV_STORE.put("queyCount2", (queryCount + 1).toString(), {
    expirationTtl: 60,
  });

  return c.json({ deferred, queryCount: queryCount + 1 });
});

app.get("/config", async (c) => {
  const cooldownTime = await c.env.KV_STORE.get("cool_down_time_seconds");
  const pollingInterval = await c.env.KV_STORE.get("polling_interval_seconds");

  return c.json({
    coolDownTime: cooldownTime,
    pollingInterval: pollingInterval,
  });
});

export default app;
