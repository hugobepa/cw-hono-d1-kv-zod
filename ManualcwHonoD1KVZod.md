- [cloudflare-workers-with-hono-d1-and-kv](https://medium.com/@jleonro/build-scalable-cloudflare-workers-with-hono-d1-and-kv-a-complete-guide-to-serverless-apis-and-2c217a4a4afe)
- [cloudflare-workers](https://hono.dev/docs/getting-started/cloudflare-workers)
- [oficialD1](https://developers.cloudflare.com/d1/worker-api/)
- [oficialD1](https://developers.cloudflare.com/d1/get-started/)
- [cloudflareDocKV](https://developers.cloudflare.com/kv/)
cw-hono-d1-kv-zod
kv-zod-d1

# CW HONO D1 KV ZOD

## configuracion y variables

0. create hono project,T: bun create hono cw-hono-d1-kv-zod
	- cloudflare-workers
	- yes -- bun
1. ir a proyecto,T: cd hono-cloudflare-workers
2. descomentar `wrangler.jsonc`:
````
"compatibility_flags": ["nodejs_compat"],
  "vars": {
    "MY_VAR": "my-variable",
  },
````
3. para instalar `type Bindings = {DB: D1Database;` en `src\index.ts` previamente:
     - install workers-types,T: bun add --dev @cloudflare/workers-types
	 - add `tsconfig.json`: `"types": ["@cloudflare/workers-types"],"lib": ["esnext", "WebWorker"],`
4. crear otra terminal en  VS, y subir servidor: bun run dev
5. crear rutas basicas `src\index.ts`:
  ````
  // ruta estatica
  app.get("/customers", (c) => {
  return c.json([
    { id: 1, name: "John Doe" },
    { id: 2, name: "Jane Doe" },
  ]);
});
// ruta dinamica
app.get("/customers/:id", (c) => {
  const customerId: string = c.req.param("id");
  return c.json({ id: customerId, name: `Customer ${customerId}` });
});
  
  ````
  
6. comprobar instalacion,T: bun run dev  
  
6. deploy proyecto,T: bun run deploy

7. trabajar variables entorno `src\index.ts`:
	- las creamos `type Bindings = { DB: D1Database; MY_VAR: string;};`
	- importamos para trabajar `new Hono<{ Bindings: Bindings }>();`
	- trabajamos con ellas: 
	```app.get("/customers", (c) => {return c.json([...,{ id: 3, name: `Customer ${c.env.MY_VAR}` },]);});```
	- se puede crear una variable en el servidor(proyecto--settings) de cloudflare (encryptarla) y despues despues de deploy. se puede llamar y trabajar con ella por ejemplo `MY_SECRET`
	- la variable `MY_VAR` la creamos en `wrangler.jsonc`.
	- la variable `DB` la creamos aqui y con un tipos ya del sistema `D1Database`
````
type Bindings = {
  DB: D1Database;
  MY_VAR: string;
  MY_SECRET: string;
};

const app = new Hono<{ Bindings: Bindings }>();

//const app = new Hono();

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.get("/customers", (c) => {
  console.log(`My_VAR IS ${c.env.MY_VAR}`);
  return c.json([
    { id: 1, name: "John Doe" },
    { id: 2, name: "Jane Doe" },
    { id: 3, name: `Customer ${c.env.MY_VAR}` },
	{ id: 4, name: `Customer ${c.env.MY_SECRET}` },
  ]);
});
````
8. probarlo terminal: curl http://localhost:8787/customers
9. probarlo 2, T: Invoke-RestMethod -Method Get -Uri 'http://localhost:8787/'


## CW HONO D1 KV ZOD

cw-hono-d1-kv-zod
kv-zod-d1
(cw-hono-d1-kv-zod)[https://medium.com/@jleonro/build-scalable-cloudflare-workers-with-hono-d1-and-kv-a-complete-guide-to-serverless-apis-and-2c217a4a4afe]

### crear funciones

0. add post `src\index.ts`:

````
app.post('/product', async c => {
 const body = await c.req.json();
 const name = body.name;
 const price = body.price;
 return c.json(`Created product ${name} with price ${price}`);
});
````

1. probarlos,T: curl -Method POST http://localhost:8787/product ` -ContentType "application/json" ` -Body '{"name":"Laptop","price":1200}'
1. probarlo 2 ,T: Invoke-RestMethod -Method Post -Uri 'http://localhost:8787/product' -ContentType 'application/json' -Body '{"name":"Laptop","price":1200}'

2. add get id param,query `src\index.ts`:

````
app.get("/product/:id", async (c) => {
  const productId = await c.req.param("id");
  const productName = await c.req.query("name");
  return c.json(
    `Searching for product with id ${productId} and name ${productName}`,
  );
});
````

3. probarlos,T: Invoke-RestMethod -Method Get -Uri 'http://localhost:8787/product/123?name=Tablet'

### zod

0. install,T: bun add zod

1. add zod en `src\index.ts`:
    - creamos esquema zod `const postSchema = z.object({ ...});`
	- trabajamso con esquema `const result = postSchema.safeParse(body);`
		- comprobar error `if (!result.success)`
		- succes `const { name, price } = result.data;`
````
import { z } from "zod";

const postSchema = z.object({
  name: z.string(),
  price: z.number(),
});


app.post("/product", async (c) => {
  const body = await c.req.json();
  const result = postSchema.safeParse(body);
  if (!result.success) return c.json({ errors: result.error.issues, name: result.error.name, }, 400);
  const { name, price } = result.data;
  return c.json(`Created product ${name} with price ${price}`);
});
````

1. probarlo ,T: Invoke-RestMethod -Method Post -Uri 'http://localhost:8787/product' -ContentType 'application/json' -Body '{"name":"Laptop","price":1200}'


### d1

- kv-zod-d1

#### configuracion DB y extraemos datos

0. Create D1 code,copy to wrangle.jsonc, push to wrangle web: bun wrangler d1 create kv-zod-d1
		- y, poner nombre binding, y
		- cambiamos por el nombre  de la VE `"binding": "DB",`
 ````
 {
  "d1_databases": [
    {
      //"binding": "kv_zod_d1",
	  "binding": "DB",
      "database_name": "kv-zod-d1",
      "database_id": "xxxx-xxxx-xxxx"
    }
  ]
}
 ````

1. creamos tabla en insert ejemplo `schema.sql`

````
DROP TABLE IF EXISTS products;

CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


INSERT INTO products (name, description, price, quantity)
VALUES 
    ('Wireless Mouse', 'Ergonomic wireless mouse with adjustable DPI settings', 25.99, 50),
    ('Mechanical Keyboard', 'RGB mechanical keyboard with blue switches', 79.99, 30),
    ('Laptop Stand', 'Adjustable aluminum laptop stand', 19.99, 100),
    ('USB-C Hub', '6-in-1 USB-C hub with HDMI, USB-A, and SD card slots', 35.49, 75),
    ('Noise-Canceling Headphones', 'Over-ear headphones with active noise cancellation', 129.99, 20);
````
2. ejecutamos esquemas a D1 local: bun wrangler d1 execute kv-zod-d1  --file=./schema.sql
	- se crea la BD local:
	 `.wrangler\state\v3\d1\miniflare-D1DatabaseObject\1276e0751fefa9207b29938abfa36cda20505560aa8b2b802db1b5fb0a03c8bb.sqlite`
2. OPCIONAL ejecutamos esquemas a D1 local: bun wrangler d1 execute kv-zod-d1 --local --file=./schema.sql
	- se crea la BD local `.wrangler\state\v3\d1\miniflare-D1DatabaseObject\987bdffcbaf8715bede323a8e70240cf157bd714fbc23910a9320892f8f047db.sqlite`
2. OPCIONAL ejecutamos esquemas a D1 remote: bun wrangler d1 execute cloudflare-d1 --remote --file=./schema.sql
	- verificar web cloudflare --storage & DB -- D1SQl -- name DB -- overview -- explorer
	
3. verificamos tabla e insertos ,T:
    - local,remote
`bun wrangler d1 execute kv-zod-d1 --local --command="SELECT * FROM products"` 	
     
5. trabajamos con las DB y extraemos todos los usuarios `src\index.ts`:
	- importamos la VE `const db = c.env.DB;`
	- creamos la llamada a DB `const stmt = db.prepare("SELECT * FROM products WHERE id = ?").bind(productId);`
	- disparamos llamada `const product = await stmt.first();`
````
type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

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

export default app;
````
6. probarlo terminal: curl http://localhost:8787/product/1

### KV
- [cloudflareDocKV](https://developers.cloudflare.com/kv/)
- [Adding Key-Value Storage with Cloudflare KV](https://medium.com/@jleonro/build-scalable-cloudflare-workers-with-hono-d1-and-kv-a-complete-guide-to-serverless-apis-and-2c217a4a4afe)
- [Cloudflare KV 12m](https://www.youtube.com/watch?v=LUxkljTazgE)
- cw-hono-d1-kv-zod
- kv-zod-d1
- KV_STORE

0. creating a new KV namespace using Wrangler(wrangler kv namespace create <BINDING_NAME>):
   - bun wrangler kv namespace create KV_STORE
   - copiar y añadir `wrangler.jsonc`
   ````
   {
  "kv_namespaces": [
    {
      "binding": "KV_STORE",
      "id": "xxxxxx"
    }
	]
	}
   ````
   
1. Generating project types,T: bun run cf-typegen   
   
2. Adding Data to the KV Store, add key-value pairs: 
	- For Deployed Workers: bun npx wrangler kv key put --binding=<BINDING_NAME> "<KEY>" "<VALUE>"
		- 
	- Local Development: bun npx wrangler kv key put --namespace-id=xxxxxxxxxxxxxxxx "<KEY>" "<VALUE>" --local
		- bun wrangler kv key put --binding=KV_STORE "user_1" "enabled" --local
3. comprobar values from the KV store: bun wrangler kv key get --binding=KV_STORE "example_key" --text
	- bun  wrangler kv key get --binding=KV_STORE "user_1" --text
	
	
	
- ejemplo sencillo KV namespace:
	0. crear el name space: bunx wrangler kv namespace create APP_CONFIG:
		- add en `wrangler.jsonc`
		````
		{
		"kv_namespaces": [
		{
			"binding": "KV_STORE",
			"id": "xxxxxx",
		},
		{
			"binding": "APP_CONFIG",
			"id": "xxxxxxx"
		},
	],
		}
		````
	1. add some global configuration keys to the KV store that your application:
		- bunx wrangler kv key put --binding=KV_STORE "cool_down_time_seconds" "30"
		- bunx wrangler kv key put --binding=KV_STORE "polling_interval_seconds" "5"
	
	2. add key-store `src\index.ts`:
		- add `KV_STORE: KVNamespace`
		- trabajamos con KV `await c.env.KV_STORE.get`
	````
	type Bindings = { DB: D1Database; MY_VAR: string; KV_STORE: KVNamespace };

	app.get("/config", async (c) => {
	  const cooldownTime = await c.env.KV_STORE.get("cool_down_time_seconds");
	  const pollingInterval = await c.env.KV_STORE.get("polling_interval_seconds");

	  return c.json({
		coolDownTime: cooldownTime,
		pollingInterval: pollingInterval,
	  });
	});
	````
	3. probarlo terminal: curl http://localhost:8787/config

- ejemplor complejo:
		0. add some global configuration keys to the KV store that your application: bunx  wrangler kv key put --binding=KV_STORE queyCount2 1
		1. add key-store `src\index.ts`:
		````
		type Bindings = { DB: D1Database; MY_VAR: string; KV_STORE: KVNamespace };
		
		app.get("/api", async (c) => {
		  const bindings = c.env;
		  const deferred = await bindings.KV_STORE.get("queyCount2");
		  const queryCount = deferred ? parseInt(deferred) : 0;
		  await bindings.KV_STORE.put("queyCount2", (queryCount + 1).toString(), {
			expirationTtl: 60,
		  });

		  return c.json({ deferred, queryCount: queryCount + 1 });
		});
		````
		2. probarlo terminal: curl http://localhost:8787/api
	