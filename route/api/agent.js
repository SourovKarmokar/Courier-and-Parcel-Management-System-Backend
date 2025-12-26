const express = require("express");
const router = express.Router();

const { checkLogin, checkRole } = require("../../middleware/authMiddleware");

const {
  getMyJobs,
  updateDeliveryStatus,
  updateLocation,
} = require("../../controller/agentController");

// 🚚 AGENT ONLY

router.get(
  "/my-jobs",
  checkLogin,
  checkRole(["agent"]),
  getMyJobs
);

router.put(
  "/update-status",
  checkLogin,
  checkRole(["agent"]),
  updateDeliveryStatus
);

router.put(
  "/update-location",
  checkLogin,
  checkRole(["agent"]),
  updateLocation
);

module.exports = router;
