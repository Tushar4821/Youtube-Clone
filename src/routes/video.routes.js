import { Router } from "express";
import { 
    getAllVideos,
    publishAVideo,
    updateVideo,
    updateVideoDetails,
    deleteVideo,
    getVideoById,
    togglePublishStatus } from "../controllers/video.controller.js";
import { upload } from "../middlewares/multer.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router = Router()
router.use(verifyJWT)

router.route('/').get(getAllVideos).post(
   upload.fields([
    {
        name : "videoFile",
        maxCount : 1,
    },
    {
        name : "thumbnail",
        maxCount : 1,
    },
   ]),publishAVideo
)
router
.route("/:videoId")
.get(getVideoById)
.delete(deleteVideo)

router.route("/:videoId/update-video").patch(
  upload.single("videoFile"),
  updateVideo
);

router.route("/:videoId/update-details").patch(
  upload.single("thumbnail"),
  updateVideoDetails
);

router.route("/toggle/publish/:videoId").patch(togglePublishStatus)

export default router