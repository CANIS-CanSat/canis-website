# Running locally

While this example uses pnpm, any JavaScript package manager will suffice.

```bash
pnpm i
pnpm run build
node server.js
```

# Deploying with Docker

```bash
docker build -t canis .
docker run -p 3000:3000 canis
```
