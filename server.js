import express from 'express';
import { handler } from './build/handler.js';
import path from 'path';

const app = express();

app.use('/assets', express.static(path.resolve('assets')));

app.use(handler);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
