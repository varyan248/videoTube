import mongoose from "mongoose";
import { Like } from "../models/like.model.js";
import { Video } from "../models/video.model.js";
import { Comment } from "../models/comment.model.js";
import { Tweet } from "../models/tweet.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  //  Validate video ID
  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  //  Check if video exists
  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  //  Check if user already liked
  const existingLike = await Like.findOne({
    video: videoId,
    likedBy: req.user._id,
  });

  //  Toggle logic
  if (existingLike) {
    //  Remove like
    await Like.findByIdAndDelete(existingLike._id);
    return res
      .status(200)
      .json(new ApiResponse(200, {}, "Like removed successfully"));
  } else {
    //  Add like
    const newLike = await Like.create({
      video: videoId,
      likedBy: req.user._id,
    });

    return res
      .status(201)
      .json(new ApiResponse(201, newLike, "Video liked successfully"));
  }
});

const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  //TODO: toggle like on comment

  // Validate comment ID
  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new ApiError(404, "Invalid comment id");
  }
  // Check if comment exists
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, "comment is not found");
  }

  //Check if user already liked this comment
  const extingLikeComment = await Like.findOne({
    comment: commentId,
    likedBy: req.user._id,
  });

  if (extingLikeComment) {
    await Like.findByIdAndDelete(extingLikeComment._id);
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          extingLikeComment,
          "comment like removed successfully"
        )
      );
  } else {
    const newLikeComment = await Like.create({
      comment: commentId,
      likedBy: req.user._id,
    });
    return res
      .status(200)
      .json(
        new ApiResponse(200, {}, "comment liked succeessfully")
      );
  }
});

const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  //TODO: toggle like on tweet
  if (!mongoose.Types.ObjectId.isValid(tweetId)) {
    throw new ApiError(400, "Invalid Tweet id ");
  }

  const tweet = await Tweet.findById(tweetId);

  if (!tweet) {
    throw new ApiError(400, "tweet not found");
  }

  //check if user already exists
  const existingTweetLike = await Like.findOne({
    tweet: tweetId,
    likedBy: req.user._id,
  });

  //  Toggle logic
  if (existingTweetLike) {
    //tweeet like aapeli  hoy to unlike kar devi
    await Like.findByIdAndDelete(existingTweetLike._id);
    return res
      .status(200)
      .json(200, existingTweetLike, "tweet unlike successfully");
  } else {
    //new twweet like karva
    const newTweetLike = await Like.findOne({
      tweet: tweetId,
      likedBy: req.user._id,
    });

    return res
      .status(200)
      .json(new ApiResponse(200, {}, "tweet like successfully"));
  }
});

const getLikedVideos = asyncHandler(async (req, res) => {
  //TODO: get all liked videos
  const userId = req.user?._id;
  if (!userId) {
    throw new ApiError(404, "invalid user ID");
  }

  const likedVideos = await Like.aggregate([
    {
      $match : {
      likedBy: new mongoose.Types.ObjectId(userId),
      video: {
        //ensure it's video-like
        $exists: true,
        $ne: null
      },
    }
  },
    {
      $lookup : {
        from : "videos",
        localField : "Video",
        foreignField :  "_id",
        as : "videoDetails"
      }
    },
    {
      $unwind: "$videoDetails" //exactly one matching document (like one video per like)  
    }, 
    {
      $project : {
        "videoDetails._id" : 1,
        "videoDetails.title" : 1,
        "videoDetails.thumbnail" : 1,
        "videoDetails.duration" : 1,
        "videodetails.views" : 1,
      }
    }, 
    {
      $sort : {
        likedAt : -1 //navi like pahela aave
      }
    }
    ]);

    if (!likedVideos || likedVideos.length === 0) {
      return res
      .status(200)
      .json(new ApiResponse(200, [],  "no liked videos"))
    }
    return res
    .status(200)
    .json(new ApiResponse(200, likedVideos, "Liked video fetched successfully" ))
});

export { toggleCommentLike, toggleTweetLike, toggleVideoLike, getLikedVideos };
