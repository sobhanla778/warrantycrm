const express = require("express");
const ctrl = require("../controllers/notification.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", ctrl.list);
router.put("/:id/read", ctrl.markRead);
router.put("/read-all", ctrl.markAllRead);

module.exports = router;
