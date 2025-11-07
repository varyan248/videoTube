// routes/like.routes.js
import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { getLikedVideos, toggleCommentLike, toggleTweetLike, toggleVideoLike } from "../controllers/like.controller.js";

const router = Router();

router.route("/:videoId/like").post(verifyJWT, toggleVideoLike)

router.route("/:commentId/comment").post(verifyJWT, toggleCommentLike)

router.route("/:tweetId/tweet").post(verifyJWT, toggleTweetLike)

router.route("/liked").get(verifyJWT, getLikedVideos)


export default router;
