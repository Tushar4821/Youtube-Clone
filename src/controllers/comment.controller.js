import {ApiError} from "../utils/ApiError.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {Comment} from '../models/comment.models.js'

const getVideoComments = asyncHandler(async (req, res) => {
    const {videoId} = req.params
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    if(!videoId){
       throw new ApiError(400,"Video id is required")
    }
    const skip = (page-1)*limit

    const comments = await Comment.find({ video: videoId })
    .populate("owner", "fullName username avatar")
    .skip(skip)
    .sort({createdAt : -1})
    .limit(limit)

    if(comments.length === 0){
        throw new ApiError(400,"could not find comment")
    }
    const totalComment = await Comment.countDocuments({video :videoId})
    return res
    .status(200)
    .json(
        new ApiResponse(200,{comments,totalComment,page,limit},"comment fetched Successfully")
    )
      
})

const addComment = asyncHandler(async(req,res)=> {
      const {content} = req.body
      const {videoId} = req.params
      const owner = req.user._id
     
      if(!content?.trim()){
        throw new ApiError(400,"Content is required")
      }
      if(!videoId){
        throw new ApiError(400,"videoId is missing")
      }

      const comment = await Comment.create({
        content,
        owner,
        video : videoId,
      })
      if(!comment){
        throw new ApiError(500,"error while uploading comment")
      }
      return res
      .status(200)
      .json(
         new ApiResponse(200,comment,"Comment created Successfully")
      )
})

const updateComment = asyncHandler(async(req,res)=> {
     const {content} = req.body
     const {commentId} = req.params
     if(!commentId){
        throw new ApiError(400,"comment id not found")
     }
     if(!content){
        throw new ApiError(400,"content is required")
     }
     const comment = await Comment.findById(commentId)
     if(!comment){
        throw new ApiError(400,"could not find comment")
     }
     if(comment.owner.toString() !== req.user._id.toString()){
        throw new ApiError(403, "you cant update this comment")
     }
     comment.content = content
     await comment.save()
     return res
     .status(200)
     .json(
        new ApiResponse(200,comment,"comment Updated Successfully")
     )
})

const deleteComment = asyncHandler(async(req,res)=> {
    const {commentId} = req.params
    if(!commentId){
        throw new ApiError(400, "comment id not found")
    }
    const comment = await Comment.findById(commentId)
    if(!comment){
        throw new ApiError(400,"could not find comment")
    }
    if(comment.owner.toString() !== req.user._id.toString()){
        throw new ApiError(403, "you cant delete this comment")
    }
    await Comment.findByIdAndDelete(commentId)
    return res
    .status(200)
    .json(
        new ApiResponse(200,{},"comment deleted Successfully")
    )
})

export {getVideoComments,addComment,updateComment,deleteComment}