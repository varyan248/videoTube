    import { Router } from "express";
    import { verifyJWT } from "../middlewares/auth.middleware.js";
    import {
    addComment,
    deleteComment,
    getVideoComments,
    updateComment
    } from "../controllers/comment.controller.js";

    const router = Router();

    // Get or add comments for a specific video
    router
    .route("/videos/:videoId/comments")
    .get(verifyJWT, getVideoComments)  // Fetch comments
    .post(verifyJWT, addComment);      // Add new comment

    // Delete a specific comment
    router
    .route("/comments/:commentId")
    .patch(verifyJWT, updateComment)
    .delete(verifyJWT, deleteComment)  // Delete comment by ID


    export default router;
