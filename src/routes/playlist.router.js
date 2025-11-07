import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  addVideoToPlaylist,
  createPlaylist,
  deletePlaylist,
  getPlaylistById,
  getUserPlaylists,
  removeVideoFromPlaylist,
  updatePlaylist,
} from "../controllers/playlist.controller.js";

const router = Router();

// Create a new playlist
router.route("/").post(verifyJWT, createPlaylist);

// Get all playlists of a user
router.route("/user/:userId").get(verifyJWT, getUserPlaylists);

// Get, Update, Delete a playlist
router
  .route("/:playlistId")
  .get(verifyJWT, getPlaylistById)
  .patch(verifyJWT, updatePlaylist)
  .delete(verifyJWT, deletePlaylist);

// Add / Remove video from playlist
router
  .route("/:playlistId/videos/:videoId")
  .post(verifyJWT, addVideoToPlaylist)
  .delete(verifyJWT, removeVideoFromPlaylist);

export default router;
