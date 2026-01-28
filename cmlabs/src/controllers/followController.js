const prisma = require("../utils/prisma");

// FOLLOW LEAD
const followLead = async (req, res) => {
  try {
    const { leadId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized"
      });
    }

    // ✅ Cek apakah sudah follow
    const existingFollow = await prisma.leadFollower.findUnique({
      where: {
        leadId_userId: {
          leadId: parseInt(leadId),
          userId: userId
        }
      }
    });

    if (existingFollow) {
      return res.status(400).json({
        success: false,
        message: "You are already following this lead"
      });
    }

    // ✅ Create follow
    const follow = await prisma.leadFollower.create({
      data: {
        leadId: parseInt(leadId),
        userId: userId
      }
    });

    return res.status(200).json({
      success: true,
      message: "Successfully following lead",
      data: follow
    });

  } catch (error) {
    console.error("❌ Follow Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to follow lead"
    });
  }
};

// UNFOLLOW LEAD
const unfollowLead = async (req, res) => {
  try {
    const { leadId } = req.params;
    const userId = req.user?.id;

    await prisma.leadFollower.delete({
      where: {
        leadId_userId: {
          leadId: parseInt(leadId),
          userId: userId
        }
      }
    });

    return res.status(200).json({
      success: true,
      message: "Successfully unfollowed lead"
    });

  } catch (error) {
    console.error("❌ Unfollow Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to unfollow lead"
    });
  }
};

// CHECK IF FOLLOWING
const checkFollowing = async (req, res) => {
  try {
    const { leadId } = req.params;
    const userId = req.user?.id;

    const isFollowing = await prisma.leadFollower.findUnique({
      where: {
        leadId_userId: {
          leadId: parseInt(leadId),
          userId: userId
        }
      }
    });

    return res.status(200).json({
      success: true,
      data: { isFollowing: !!isFollowing }
    });

  } catch (error) {
    console.error("❌ Check Following Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to check following status"
    });
  }
};

module.exports = {
  followLead,
  unfollowLead,
  checkFollowing
};