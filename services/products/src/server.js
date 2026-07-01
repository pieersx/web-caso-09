import { createProductsApp } from './app.js';

const port = process.env.PORT || 3001;
createProductsApp().listen(port, () => {
  console.log(`Products service listening on ${port}`);
});
