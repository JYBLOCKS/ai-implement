const jobs = require("../src/jobs/routes.ts");
const ai = require("../src/ai/routes.ts");
// const validateAuth = require('../middlewares/validateAuth');
// const getData = require('../middlewares/getData');

module.exports = (app: any) => {
  app.use("/", jobs);
  app.use("/ai", ai);
  // app.use('/users', validateAuth.checkIfAuthenticated, getData.getGeoip, users);
  app.use((req: any, res: any) => {
    res.status(404).json({
      error: "Not found",
      path: req.originalUrl,
    });
  });
};
