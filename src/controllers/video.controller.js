import mongoose, { isValidObjectId } from "mongoose";
import { Video } from "../models/video.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { response } from "express";

const getAllVideos = asyncHandler(async (req, res) => {
  //TODO: get all videos based on query, sort, pagination

  const {
    page = 1,
    limit = 10,
    query,
    sortBy = "createdAt",
    sortType = "desc",
    userId,
  } = req.query;

  if (userId && !mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "invalid user Id");
  }

  page = Math.max(1, parseInt(page));
  limit = Math.min(100, parseInt(limit));

  const matchStage = {};

  if (query) {
    matchStage.$or = [
      { title: { $regex: query, $options: "i" } },
      { description: { $regex: query, $options: "i" } },
    ];
  }

  // Convert sortType to 1 or -1
  const sortValue = sortType === "asc" ? 1 : -1;
  const sortStage = { [sortBy]: sortValue };

  // Aggregation pipeline

  const videos = await Video.aggregate([
    {
      $match: matchStage,
    },
    // Optional: join owner details
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "ownerDetails",
      },
    },
    {
      $unwind: "$ownerDetails",
    },
    {
      $project: {
        title: 1,
        description: 1,
        thumbnail: 1,
        videoFile: 1,
        isPublished: 1,
        "ownerDetails.username": 1,
        "ownerDetails.email": 1,
      },
    },
    {
      $sort: sortStage,
    },
    // Pagination: skip and limit
    {
      $skip: (page - 1) * limit,
    },
    { $limit: limit },
  ]);

  // Total count for pagination
  const totalVideos = await Video.countDocuments(matchStage);
  const totalPages = Math.ceil(totalVideos / limit);

  if (!videos || videos.length === 0) {
    throw new ApiError(400, "no videos found");
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videos,
        pagination: {
          totalVideos,
          totalPages,
          currentPage: page,
        },
      },
      "Videos fetched successfully "
    )
  );
});

const publishVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  if (!title || !description) {
    throw new ApiError(400, "title or description required");
  }

  //Check uploaded file
  if (!req.file) {
    throw new ApiError(400, "video file is required");
  }

  // Upload video to Cloudinary
  const videoUpload = await uploadOnCloudinary(req.file.path);
  if (!videoUpload?.url) {
    throw new ApiError(500, "Failed to upload video to Cloudinary");
  }
  //Save video to database
  const owner = req.user._id;

  const video = await Video.create({
    title,
    description,
    owner,
    videoFile: videoUpload.url,
    isPublished: true,
  });
  if (!video) {
    throw new ApiError(500, "Failed to create video record");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, video, "video published successfully"));
});

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "invalid video id");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "video is not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, video, "video fetched successfully"));
});

const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { title, description, thumbnail } = req.body;
  //TODO: update video details like title, description, thumbnail
  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "invalid video id");
  }

  if (!title && !description && !thumbnail) {
    throw new ApiError(400, "nothing to update");
  }

  const updatedVideo = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: { title, description, thumbnail },
    },
    { new: true }
  );

  if (!updatedVideo) {
    throw new ApiError(400, "video not found");
  }

  //clouudinary mo update karva mate
  if (req.file) {
    const cloudinaryResponse = await uploadOnCloudinary(req.file.path);
    updatedVideo.thumbnail = cloudinaryResponse.url;
    await updatedVideo.save();
  }
  return res
    .status(200)
    .json(new ApiResponse(200, updatedVideo, "video update successfully"));
});

const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "invalid video ID");
  }

  const delVideo = await Video.findByIdAndDelete(videoId);

  if (!delVideo) {
    throw new ApiError(400, "video not found");
  }

  //cloudinary mo delete karva
  if (delVideo.thumbnail) {
    await deleteFromCloudinary(delVideo.thumbnail);
  }

  return res
    .status(200)
    .json(new ApiResponse(200, delVideo, "video delete successfully"));
});

const togglePublishStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(404, "invalid video id");
  }
  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "video not found");
  }

  video.isPublished = !video.isPublished;
  await video.save();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        Video`${video.isPublished ? "published" : "unpublished"}successFully`
      )
    );
});

export {
  getAllVideos,
  publishVideo,
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublishStatus,
};
