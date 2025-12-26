const express = require("express");
const router = express.Router();

const { checkLogin, checkRole } = require("../../middleware/authMiddleware");

const {
  getAllParcels,
  getAllDeliveryMan,
  assignAgent,
  getAllUsers,
  deleteUser,
  updateUserRole,
  getDashboardStats,
  exportParcelsCSV,
  exportParcelsPDF,
} = require("../../controller/adminController");

// 🔐 ADMIN ONLY ROUTES
router.get(
  "/parcels",
  checkLogin,
  checkRole(["admin"]),
  getAllParcels
);

router.get(
  "/agents",
  checkLogin,
  checkRole(["admin"]),
  getAllDeliveryMan
);

router.put(
  "/assign-agent",
  checkLogin,
  checkRole(["admin"]),
  assignAgent
);

router.get(
  "/users",
  checkLogin,
  checkRole(["admin"]),
  getAllUsers
);

router.delete(
  "/users/:id",
  checkLogin,
  checkRole(["admin"]),
  deleteUser
);

router.put(
  "/users/:id/role",
  checkLogin,
  checkRole(["admin"]),
  updateUserRole
);

router.get(
  "/dashboard-stats",
  checkLogin,
  checkRole(["admin"]),
  getDashboardStats
);

router.get("/export/csv", checkLogin, checkRole(["admin"]), exportParcelsCSV);
router.get("/export/pdf", checkLogin, checkRole(["admin"]), exportParcelsPDF);


module.exports = router;
