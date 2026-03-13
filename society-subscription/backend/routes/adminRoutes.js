const express = require("express");
const { adminLogin } = require("../controllers/authController");
const { dashboardStats, updateAdminProfile, changePassword } = require("../controllers/adminController");
const { listFlats, createFlat, getFlat, updateFlat, deleteFlat } = require("../controllers/flatController");
const { listPlans, updatePlan } = require("../controllers/subscriptionController");
const { listMonthlyRecords, generateMonthlyRecords, markPaid } = require("../controllers/monthlyRecordController");
const { manualPayment } = require("../controllers/paymentController");
const { monthlyReport, yearlyReport } = require("../controllers/reportController");
const { listNotifications, createNotification } = require("../controllers/notificationController");
const { createResident, listResidents } = require("../controllers/userAdminController");
const { auth, requireRole } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/login", asyncHandler(adminLogin));

router.use(auth, requireRole("admin"));
router.get("/dashboard", asyncHandler(dashboardStats));
router.put("/profile", asyncHandler(updateAdminProfile));
router.put("/profile/password", asyncHandler(changePassword));
router.put("/profile", updateAdminProfile);

router.get("/flats", asyncHandler(listFlats));
router.post("/flats", asyncHandler(createFlat));
router.get("/flats/:id", asyncHandler(getFlat));
router.put("/flats/:id", asyncHandler(updateFlat));
router.delete("/flats/:id", asyncHandler(deleteFlat));

router.get("/subscriptions", asyncHandler(listPlans));
router.post("/subscriptions", asyncHandler(updatePlan));

router.get("/monthly-records", asyncHandler(listMonthlyRecords));
router.post("/monthly-records/generate", asyncHandler(generateMonthlyRecords));
router.post("/monthly-records/:id/mark-paid", asyncHandler(markPaid));

router.post("/payment-entry", asyncHandler(manualPayment));

router.get("/reports/monthly", asyncHandler(monthlyReport));
router.get("/reports/yearly", asyncHandler(yearlyReport));

router.get("/notifications", asyncHandler(listNotifications));
router.post("/notifications", asyncHandler(createNotification));

router.get("/users", asyncHandler(listResidents));
router.post("/users", asyncHandler(createResident));

module.exports = router;
