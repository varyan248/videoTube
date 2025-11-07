import mongoose, { isValidObjectId } from "mongoose";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Subscription } from "../models/suscription.model.js";

const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  // TODO: toggle subscription
  if (!mongoose.Types.ObjectId.isValid(channelId)) {
    throw new ApiError(400, "invalid channel ID");
  }

  const subscriber = req.user._id;
  const existingSubscriber = await Subscription.findOne({
    subscriber,
    channel: channelId,
  });
  if (existingSubscriber) {
    await Subscription.findByIdAndDelete(existingSubscriber._id);
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          existingSubscriber,
          "channel unsubscribed successfully"
        )
      );
  } 
    const subscribed = await Subscription.create({
      subscriber,
      channel: channelId,
    });
    return res
      .status(200)
      .json(
        new ApiResponse(200, subscribed, "channel subscribed successfully")
      );
  
});

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(channelId)) {
    throw new ApiError(400, "invalid channel id");
  }

  const subscribersList = await Subscription.aggregate([
    {
      $match: {
        channel: new mongoose.Types.ObjectId(channelId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "subscriber",
        foreignField: "_id",
        as: "subscriberDetails",
      },
    },
    {
      $unwind: "$subscriberDetails",
    },
    {
      $project: {
        subscriber: 1,
        "subscriberDetails.username": 1,
        "subscriberDetails.fullname": 1,
        "subscriberDetails.avatar": 1,
      },
    },
  ]);

  if (!subscribersList || subscribersList.length === 0) {
    throw new ApiError(404, "No subscribers found for this channel");
  }
  return res
    .status(200)
    .json(
      new ApiResponse(200, subscribersList, "subscribers fetched successfully")
    );
});

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
  const { subscriberId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(subscriberId)) {
    throw new ApiError(404, "invalid subscriber ID");
  }

  const subscribedChannel = await Subscription.aggregate([
    {
      $match: {
        subscriber: new mongoose.Types.ObjectId(subscriberId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "channel",
        foreignField: "_id",
        as: "channelDetails",
      },
    },
    {
      $unwind: "$channelDetails",
    },
    {
      $project: {
        channel: 1,
        "channelDetails.username": 1,
        "channelDetails.fullname": 1,
        "channelDetails.avatar": 1,
      },
    },
  ]);
  if (!subscribedChannel || subscribedChannel.length === 0) {
    throw new ApiError(400, "User has not subscribed to any channels");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        subscribedChannel,
        "subscribed channel fetcheed successfully"
      )
    );
});

export { toggleSubscription, getUserChannelSubscribers, getSubscribedChannels };
