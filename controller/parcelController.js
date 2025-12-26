const Parcel = require("../model/parcelSchema");
const userSchema = require("../model/userSchema");
const crypto = require("crypto");

// ===============================
// Customer: Create Parcel
// ===============================
exports.createParcel = async (req, res) => {
  try {
    const {
      recipientName,
      recipientPhone,
      recipientAddress,
      parcelWeight,
      parcelType,
    } = req.body;

    if (
      !recipientName ||
      !recipientPhone ||
      !recipientAddress ||
      !parcelWeight ||
      !parcelType
    ) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const sender = await userSchema.findById(req.userid);
    if (!sender) {
      return res.status(404).json({ error: "Sender not found" });
    }

    let charge = 150;
    if (parcelWeight > 1) {
      charge += (parcelWeight - 1) * 100;
    }

    const trackingId = "TRK-" + crypto.randomInt(100000, 999999);

    const parcel = new Parcel({
      senderName: sender.firstName + " " + sender.lastName,
      senderEmail: sender.email,
      senderId: req.userid,

      recipientName,
      recipientPhone,
      recipientAddress,
      parcelWeight,
      parcelType,

      deliveryCharge: charge,
      trackingId,

      status: "pending",
      statusHistory: [
        {
          status: "pending",
          updatedBy: req.userid,
        },
      ],
    });

    await parcel.save();

    res.status(201).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    res.status(500).json({ error: "Parcel creation failed" });
  }
};

// ===============================
// Customer: My Parcels
// ===============================
exports.getMyParcels = async (req, res) => {
  try {
    const parcels = await Parcel.find({ senderId: req.userid }).sort({
      createdAt: -1,
    });

    res.json({ success: true, data: parcels });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch parcels" });
  }
};

// ===============================
// Admin: All Parcels
// ===============================
exports.getAllParcels = async (req, res) => {
  try {
    const parcels = await Parcel.find().sort({ createdAt: -1 });
    res.json(parcels);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch parcels" });
  }
};

// ===============================
// Admin: Assign Rider
// ===============================
exports.assignRider = async (req, res) => {
  try {
    const { parcelId, riderId, riderName } = req.body;

    const parcel = await Parcel.findById(parcelId);
    if (!parcel) {
      return res.status(404).json({ error: "Parcel not found" });
    }

    parcel.deliveryManId = riderId;
    parcel.status = "assigned";

    parcel.statusHistory.push({
      status: "assigned",
      updatedBy: req.userid,
    });

    await parcel.save();

    res.json({ success: true, data: parcel });
  } catch (err) {
    res.status(500).json({ error: "Assign failed" });
  }
};

// ===============================
// Admin: All Riders
// ===============================
exports.getAllRiders = async (req, res) => {
  try {
    const riders = await userSchema
      .find({ role: "agent" })
      .select("firstName lastName email");

    res.json(riders);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch riders" });
  }
};
