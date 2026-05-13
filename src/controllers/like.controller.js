import mongoose, {isValidObjectId} from "mongoose"
import { Like } from "../models/like.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {Video} from "../models/video.models.js"
import { Comment } from "../models/comment.models.js";
import {Tweet} from "../models/tweet.models.js"
import { populate } from "dotenv";

const toggleVideoLike = asyncHandler(async(req,res)=> {
    const {videoId} = req.params
    if(!videoId){
        throw new ApiError(400,"video id is required")
    }
    const video = await Video.findById(videoId)
    if(!video){
        throw new ApiError(400,"video not found")
    }
    const existingLike = await Like.findOne({
        video : videoId,
        likedBy : req.user._id,
    })
    if(existingLike){
        await Like.findByIdAndDelete(existingLike._id)
        return res.
        status(200)
        .json(
            new ApiResponse(200,{},"video unliked Successfully")
        )
    }
    const likedVideo = await Like.create({
        video : videoId,
        likedBy : req.user._id,
    })
    return res
    .status(200)
    .json(
        new ApiResponse(200,likedVideo,"video liked successfully")
    )
})

const toggleCommentLike = asyncHandler(async(req,res)=> {
      const {commentId} = req.params
      if(!commentId){
        throw new ApiError(400,"comment id is required")
      }
      const comment = Comment.findById(commentId)
      if(!comment){
        throw new ApiError(400,"comment not found")
      }
      const existingLike = await Like.findOne({
        comment : commentId,
        likedBy : req.user._id
      })
      if(existingLike){
        await Like.findByIdAndDelete(existingLike._id)
        return res
        .status(200)
        .json(
            new ApiResponse(200,{},"comment unliked successfully")
        )
      }
      const likedComment = await Like.create({
        comment : commentId,
        likedBy : req.user._id,
      })
      return res
      .status(200)
      .json(
        new ApiResponse(200,likedComment,"comment liked Successfully")
      )
})

const toggleTweetLike = asyncHandler(async(req,res)=>{
   const {tweetId} = req.params
   if(!tweetId){
    throw new ApiError(400,"tweet id not found")
   }
   const tweet = await Tweet.findById(tweetId)
   if(!tweet){
    throw new ApiError(400,"tweet not found")
   }
   const existingLike = await Like.findOne({
        tweet : tweetId,
        likedBy : req.user._id
      })
      if(existingLike){
        await Like.findByIdAndDelete(existingLike._id)
        return res
        .status(200)
        .json(
            new ApiResponse(200,{},"tweet unliked successfully")
        )
      }
      const likedTweet = await Like.create({
        tweet : tweetId,
        likedBy : req.user._id,
      })
      return res
      .status(200)
      .json(
        new ApiResponse(200,likedTweet,"tweet liked Successfully")
      )
})

const getLikedVideos = asyncHandler(async(req,res)=> {
    const userId = req.user._id
    
    const likes = await Like.find(
        {
           likedBy : userId,
           video : {
            $ne : null,
           }
    }
)
.populate(
    {
        path : "video",
        populate : {
            path : "owner",
            select : "username avatar fullName"
        }
    }
)
  const likedVideo = likes.map(likes => likes.video)
  return res
  .status(200)
  .json(
    new ApiResponse(200,likedVideo, "liked video fetched successfully")
  )
})

export {
    toggleCommentLike,toggleVideoLike,toggleTweetLike,getLikedVideos
}