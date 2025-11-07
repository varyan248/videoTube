import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  deleteVideo,
  getAllVideos,
  getVideoById,
  publishVideo,
  togglePublishStatus,
  updateVideo,
} from "../controllers/video.controller.js";
import { upload } from "../middlewares/multer.js";

const router = Router();

router.route("/").get(getAllVideos);

router
  .route("/publish")
  .post(verifyJWT, upload.single("videoFile"), publishVideo);

router.route("/:videoId");

router
  .route("/:videoId")
  .get(getVideoById)
  .put(verifyJWT, upload.single("thumbnail"), updateVideo)
  .delete(verifyJWT, deleteVideo);

router.route("//:videoId/toggle-publish").patch(verifyJWT, togglePublishStatus);

export default router;
