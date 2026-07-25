const mongoose = require("mongoose");
const Section = require("../Model/Section");
const SubSection = require("../Model/SubSection");
const CourseProgress = require("../Model/CourseProgress");
const Course = require("../Model/Course");


// find subsection and course id
// find user id
// then check calidation o those
// if a user comolete its video first then retyurn response
exports.updateCourseProgress = async (req, res) => {
  const { courseId, subsectionId } = req.body;
  const userId = req.user.id;

  try {
    const subsection = await SubSection.findById(subsectionId);
    if (!subsection) {
      return res.status(404).json({
        error: "Invalid subsection",
      });
    }
    let courseProgress = await CourseProgress.findOne({
      courseID: courseId,
      userId: userId,
    });
    if (!courseProgress) {
      return res.status(404).json({
        success: false,
        message: "Course progress Does Not Exist",
      });
    } else {
      if (courseProgress.completedVideos.includes(subsectionId)) {
        return res.status(400).json({
          error: "Subsection already completed",
        });
      }
      courseProgress.completedVideos.push(subsectionId);
    }
    await courseProgress.save();
    return res.status(200).json({
      message: "Course progress updated",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
};

exports.getProgressPercentage = async (req, res) => {
  const { courseId } = req.body;
  const userId = req.user.id;

  try {
    let courseProgress = await CourseProgress.findOne({
      courseID: courseId,
      userId: userId,
    });

    if (!courseProgress) {
      return res.status(400).json({
        success: false,
        message: "Course progress does not exist",
      });
    }

    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: { path: "subSection" },
    });

    let totalSubSections = 0;
    course.courseContent.forEach((section) => {
      totalSubSections += section.subSection.length;
    });

    const progressPercentage =
      totalSubSections === 0
        ? 100
        : Math.round(
            (courseProgress.completedVideos.length / totalSubSections) * 100 * 100
          ) / 100;

    return res.status(200).json({
      success: true,
      data: progressPercentage,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};