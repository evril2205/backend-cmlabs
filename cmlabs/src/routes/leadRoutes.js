const express = require("express");
const router = express.Router();

// Import Controllers
const {
  createLead,
  getAllLeads,
  getLeadById,
  updateLead,
  updateLeadPipeline,
  updateLeadStatusSequential,
  deleteLead
} = require("../controllers/leadController");

const { 
  getSourceOrigins, 
  getChannelsByOrigin, 
  generateChannelId 
} = require("../controllers/sourceController");

const { addNote, getNotesByLead } = require("../controllers/noteController");
const { addMeeting, getMeetingsByLead } = require("../controllers/meetingController");
const { addCallLog, getCallsByLead } = require("../controllers/callController");
const { getLeadTimeline } = require("../controllers/timelineController");
const { followLead, unfollowLead, checkFollowing } = require("../controllers/followController");
const { verifyToken } = require("../middlewares/authMiddleware");

// ==========================================
// SOURCE ROUTES (HARUS DI ATAS SEBELUM /:id)
// ==========================================
router.get("/sources/origins", verifyToken, getSourceOrigins);
router.get("/sources/channels/:origin", verifyToken, getChannelsByOrigin);
router.post("/sources/generate-id", verifyToken, generateChannelId);

// ==========================================
// LEAD CRUD ROUTES
// ==========================================
router.post("/", verifyToken, createLead);
router.get("/", verifyToken, getAllLeads);
router.get("/:id", verifyToken, getLeadById);
router.put("/:id", verifyToken, updateLead);
router.delete("/:id", verifyToken, deleteLead);



router.patch("/:id/status", verifyToken, updateLeadPipeline);
router.patch("/:id/status-sequential", verifyToken, updateLeadStatusSequential);

// ==========================================
// FOLLOWING ROUTES
// ==========================================
router.post("/:leadId/follow", verifyToken, followLead);
router.delete("/:leadId/unfollow", verifyToken, unfollowLead);
router.get("/:leadId/following", verifyToken, checkFollowing);

// ==========================================
// ACTIVITY ROUTES
// ==========================================
router.post("/:leadId/notes", verifyToken, addNote);
router.get("/:leadId/notes", verifyToken, getNotesByLead);

router.post("/:leadId/meetings", verifyToken, addMeeting);
router.get("/:leadId/meetings", verifyToken, getMeetingsByLead);

router.post("/:leadId/calls", verifyToken, addCallLog);
router.get("/:leadId/calls", verifyToken, getCallsByLead);

router.get("/:leadId/timeline", verifyToken, getLeadTimeline);

module.exports = router;