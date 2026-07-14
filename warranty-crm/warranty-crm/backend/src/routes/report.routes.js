const express = require("express");
const ctrl = require("../controllers/report.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/dashboard", ctrl.dashboard);

module.exports = router;
