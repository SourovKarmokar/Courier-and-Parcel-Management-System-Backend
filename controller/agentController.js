const Parcel = require("../model/parcelSchema");

/* =====================================================
   AGENT: GET MY ASSIGNED JOBS
   - Login করা agent শুধু তার assigned parcel দেখবে
===================================================== */
exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await Parcel.find({
      deliveryManId: req.userid, // 🔐 agent id match
    })
      .populate("senderId", "firstName email phone")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: jobs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get jobs" });
  }
};

/* =====================================================
   AGENT: UPDATE DELIVERY STATUS
   - picked_up | in_transit | delivered | failed
   - realtime event → customer
===================================================== */
exports.updateDeliveryStatus = async (req, res) => {
  try {
    const { parcelId, status } = req.body;

    // ✅ allowed status validation
    const validStatus = ["picked_up", "in_transit", "delivered", "failed"];
    if (!validStatus.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    // ✅ agent can update only his assigned parcel
    const parcel = await Parcel.findOneAndUpdate(
      {
        _id: parcelId,
        deliveryManId: req.userid,
      },
      { status },
      { new: true }
    );

    if (!parcel) {
      return res.status(404).json({ error: "Parcel not found" });
    }

    /* ================= SOCKET.IO ================= */
    const io = req.app.get("io");

    // ❗ ObjectId → string (VERY IMPORTANT)
    const customerRoom = `customer_${parcel.senderId.toString()}`;

    console.log("📡 Status emit →", customerRoom);

    // 🔥 SEND REALTIME STATUS TO CUSTOMER
    io.to(customerRoom).emit("parcel-status-updated", {
      parcelId: parcel._id,
      status: parcel.status,
    });

    res.json({
      success: true,
      message: "Status updated",
      data: parcel,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Update failed" });
  }
};

/* =====================================================
   AGENT: UPDATE LIVE LOCATION
   - Agent → Customer realtime tracking
===================================================== */
exports.updateLocation = async (req, res) => {
  try {
    const { parcelId, lat, lng } = req.body;

    // ✅ validation
    if (!lat || !lng) {
      return res.status(400).json({ error: "Location missing" });
    }

    const parcel = await Parcel.findById(parcelId);
    if (!parcel) {
      return res.status(404).json({ error: "Parcel not found" });
    }

    /* ================= SOCKET.IO ================= */
    const io = req.app.get("io");

    // ❗ ObjectId → string
    const customerRoom = `customer_${parcel.senderId.toString()}`;

    console.log(
      `📍 Location emit → ${customerRoom}`,
      lat,
      lng
    );

    // 🔥 SEND LIVE LOCATION TO CUSTOMER
    io.to(customerRoom).emit("parcel-location-updated", {
      parcelId,
      lat,
      lng,
    });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Location update failed" });
  }
};
