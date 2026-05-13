import mongoose, { isValidObjectId } from "mongoose"
import {Tweet} from "../models/tweet.models.js"
import {User} from "../models/user.models.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const createTweet = asyncHandler(async(req,res)=>  {
    const {content} = req.body
  if(!content){
    throw new ApiError(400,"Content is required")
  }
  const tweet = await Tweet.create({
    content,
    owner : req.user._id,
  })
  if(!tweet){
    throw new ApiError(400,"tweet not created successfully")
  }
  return res
  .status(200)
  .json(
    new ApiResponse(200,tweet,"tweet created successfully")
  )
})

const getUserTweet = asyncHandler(async(req,res)=> {
    const {userId} = req.params
    if(!userId){
        throw new ApiError(400,"user not found")
    }
    const userTweet = await Tweet
    .find({
        owner : userId,
    })
    .sort({createdAt : -1})
    .populate("owner","username avatar")

    if(userTweet.length===0){
        throw new ApiError(400,"tweet not found")
    }
     return res
     .status(200)
     .json(
        new ApiResponse(200,userTweet,"tweets fetched successfully")
     )
})

const updateTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params
  const { content } = req.body

 
  if (!tweetId) {
    throw new ApiError(400, "tweetId is required")
  }

  if (!content?.trim()) {
    throw new ApiError(400, "content is required")
  }


  const tweet = await Tweet.findById(tweetId)

  if (!tweet) {
    throw new ApiError(404, "Tweet not found")
  }

 
  if (tweet.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not allowed to update this tweet")
  }

  tweet.content = content

  await tweet.save()


  return res.status(200).json(
    new ApiResponse(200, tweet, "Tweet updated successfully")
  )
})

const deleteTweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.params

    if (!tweetId) {
        throw new ApiError(400, "tweetId is required")
    }

    const tweet = await Tweet.findById(tweetId)

    if (!tweet) {
        throw new ApiError(404, "tweet not found")
    }

    if (tweet.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "you can't delete this tweet")
    }

    await Tweet.findByIdAndDelete(tweetId)

    return res.status(200).json(
        new ApiResponse(200, {}, "tweet deleted successfully")
    )
})

export {createTweet,getUserTweet,updateTweet,deleteTweet}