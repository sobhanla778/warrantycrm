require("dotenv").config();
const app = require("./app");
const { scheduleWarrantyExpiryJob } = require("./services/warrantyExpiry.job");

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Warranty CRM API listening on port ${PORT}`);
  scheduleWarrantyExpiryJob();
});
