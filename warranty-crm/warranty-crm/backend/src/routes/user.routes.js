const express = require("express");
const ctrl = require("../controllers/user.controller");
const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/rbac");

const router = express.Router();
router.use(requireAuth);

router.get("/", ctrl.list);
router.post("/invite", requireRole("TENANT_ADMIN"), ctrl.invite);
router.put("/:id/active", requireRole("TENANT_ADMIN"), ctrl.setActive);

module.exports = router;
