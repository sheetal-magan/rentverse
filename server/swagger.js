const swaggerJSDoc = require("swagger-jsdoc");

const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "RentVerse Token Ledger API",
      version: "1.0.0",
      description:
        "Simulated ERC20-style token ledger (mint / transfer / balanceOf) with no blockchain dependencies. Backed by server/utils/tokenLedger.js.",
    },
    servers: [{ url: "/api/token" }],
  },
  apis: [`${__dirname}/routes/tokenRoute.js`],
});

module.exports = swaggerSpec;
