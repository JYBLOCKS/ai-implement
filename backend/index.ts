process.loadEnvFile();
const app = require("./app.ts");
const config = require("./config.ts");

const PORT = process.env.PORT || config.port;

const server = app.listen(PORT, () => {
  console.log(
    `Server is running on port http://localhost:${server.address().port}`,
  );
});
