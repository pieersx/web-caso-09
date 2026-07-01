import { createInventoryApp } from './app.js';

const port = process.env.PORT || 3002;
createInventoryApp().listen(port, () => {
  console.log(`Inventory service listening on ${port}`);
});
