const Parcel = require("../model/parcelSchema");
const User = require("../model/userSchema");
const { Parser } = require("json2csv");
const PDFDocument = require("pdfkit");

// ===============================
// GET ALL PARCELS (ADMIN)
// ===============================
exports.getAllParcels = async (req, res) => {
  try {
    const parcels = await Parcel.find()
      .populate("senderId", "firstName email")
      .populate("deliveryManId", "firstName phone")
      .populate("assignedBy", "firstName email")
      .sort({ createdAt: -1 });

    res.status(200).json(parcels);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch parcels" });
  }
};

// ===============================
// GET ALL AGENTS
// ===============================
exports.getAllDeliveryMan = async (req, res) => {
  try {
    const agents = await User.find({ role: "agent" }).select("-password");
    res.status(200).json(agents);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch agents" });
  }
};

// ===============================
// ASSIGN AGENT TO PARCEL
// ===============================
exports.assignAgent = async (req, res) => {
  try {
    const { parcelId, agentId } = req.body;
    const adminId = req.userid;

    const parcel = await Parcel.findById(parcelId);
    if (!parcel) {
      return res.status(404).json({ error: "Parcel not found" });
    }

    parcel.deliveryManId = agentId;
    parcel.status = "assigned";
    parcel.assignedBy = adminId;

    // 🔥 status history
    parcel.statusHistory.push({
      status: "assigned",
      updatedBy: adminId,
    });

    await parcel.save();
    await parcel.populate("deliveryManId", "firstName");

    const io = req.app.get("io");

    // 🔔 REALTIME → AGENT
    io.to(`agent_${agentId}`).emit("new-job-assigned", {
      parcel,
    });

    // 🔔 REALTIME → ADMIN
    io.emit("parcel-updated", {
      parcelId: parcel._id,
      status: "assigned",
    });

    res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Assign failed" });
  }
};

// ===============================
// GET ALL USERS
// ===============================
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ error: "Failed to load users" });
  }
};

// ===============================
// DELETE USER
// ===============================
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);

    const io = req.app.get("io");
    io.emit("user-deleted", { userId: req.params.id });

    res.json({ success: true, message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
};

// ===============================
// UPDATE USER ROLE
// ===============================
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const userId = req.params.id;

    if (!["admin", "agent", "customer"].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const io = req.app.get("io");
    io.emit("user-role-updated", {
      userId: user._id,
      role: user.role,
    });

    res.json({ success: true, data: user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Role update failed" });
  }
};

// ===============================
// ADMIN DASHBOARD STATS (TOTAL AMOUNT)
// ===============================
exports.getDashboardStats = async (req, res) => {
  try {
    const parcels = await Parcel.find();

    const totalParcels = parcels.length;
    const delivered = parcels.filter(
      (p) => p.status === "delivered"
    ).length;
    const pending = parcels.filter(
      (p) => p.status === "pending"
    ).length;

    const totalAmount = parcels.reduce(
      (sum, p) => sum + (p.deliveryCharge || 0),
      0
    );

    res.json({
      success: true,
      data: {
        totalParcels,
        delivered,
        pending,
        totalAmount,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to load dashboard stats" });
  }
};


/* ================= EXPORT CSV ================= */
exports.exportParcelsCSV = async (req, res) => {
  try {
    const parcels = await Parcel.find()
      .populate("senderId", "firstName email")
      .populate("deliveryManId", "firstName");

    const fields = [
      { label: "Tracking ID", value: "trackingId" },
      { label: "Customer", value: "senderName" },
      { label: "Recipient", value: "recipientName" },
      { label: "Status", value: "status" },
      { label: "Delivery Charge", value: "deliveryCharge" },
      { label: "Agent", value: "deliveryManId.firstName" },
      { label: "Created At", value: "createdAt" },
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(parcels);

    res.header("Content-Type", "text/csv");
    res.attachment("parcel-report.csv");
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "CSV export failed" });
  }
};


/* ================= EXPORT PDF ================= */
exports.exportParcelsPDF = async (req, res) => {
  try {
    const parcels = await Parcel.find();

    const doc = new PDFDocument({ margin: 30 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=parcel-report.pdf");

    doc.pipe(res);

    doc.fontSize(18).text("Courier Parcel Report", { align: "center" });
    doc.moveDown();

    parcels.forEach((p, i) => {
      doc
        .fontSize(10)
        .text(
          `${i + 1}. ${p.trackingId} | ${p.recipientName} | ${p.status} | ${p.deliveryCharge} Tk`
        );
    });

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "PDF export failed" });
  }
};