import { createOrdersApp } from './app.js';

const port = process.env.PORT || 3003;
createOrdersApp().listen(port, () => {
  console.log(`Orders service listening on ${port}`);
});
