import {ApiError} from "../utils/ApiError.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Video } from "../models/video.models.js";
import { User } from "../models/user.models.js";

const getAllVideos = asyncHandler(async(req,res)=> {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    const pageNumber = parseInt(page)
    const limitNumber = parseInt(limit)
    const skip = (pageNumber-1)*limitNumber

    const filter = {}

    //search by title
    if(query && query.trim() !== ""){
      filter.title = { $regex: query, $options: "i" }
    }

    //filter by owner
    if(userId){
        filter.owner = userId
    }

    //only publish videos
    filter.isPublished = true

    const sortOptions = {}

    if (sortBy && sortBy.trim() !== "") {
        sortOptions[sortBy] = sortType === "asc" ? 1 : -1
    } else {
        sortOptions.createdAt = -1
    }
    const videos = await Video.find(filter)
    .sort(sortOptions)
    .skip(skip)
    .limit(limitNumber)
    .populate("owner","username fullName avatar")

       const totalVideos = await Video.countDocuments(filter)
    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
        {
            videos,
                page: pageNumber,
                limit: limitNumber,
                totalVideos,
                totalPages: Math.ceil(totalVideos / limitNumber)
        },"videos fetched Successfully")
    )
})

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body
    if(!title || !description){
        throw new ApiError(400, "All fields are required")
    }
    const videoLocalPath = req.files?.videoFile[0]?.path
    const thumbnailLocalPath = req.files?.thumbnail[0]?.path
    if(!videoLocalPath){
        throw new ApiError(400,"cant find a video")
    }
    const video = await uploadOnCloudinary(videoLocalPath)
    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath)
    if(!video){
        throw new ApiError(400, "Cant upload your video")
    }
     // create video entry in DB
     const newVideo = await Video.create({
        title,
        description,
        videoFile : video.url,
        thumbnail : thumbnail.url || "",
        owner : req.user?.id,
        duration : video.duration || 0
     })

     const createdVideo  = await Video.findById(newVideo._id).populate("owner","username fullName avatar")
     if(!createdVideo){
        throw new ApiError(400, "Something went wrong in publising the video")
     }
     return res
     .status(200)
     .json(
       new ApiResponse(200,createdVideo,"video creaed successsfully")     )
})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    if(!videoId){
        throw new ApiError(400, "video ID is required")
    }
    const video = await Video.findById(videoId).populate("owener", "username fullName avatar")
    if(!video){
        throw new ApiError(400, "video not found")
    }
    return res
    .status(200)
    .json(
        new ApiResponse(200,video,"video fetched successfully")
    )
})

const updateVideoDetails = asyncHandler(async(req,res)=> {
    const {videoId} = req.params
    const {title,description} =req.body
    const thumbnailLocalPath = req.file?.path

    if(!title || !description || !thumbnailLocalPath || !videoId){
        throw new ApiError(400,"all fields are required")
    }
    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath)

    if(!thumbnail.url){
        throw new ApiError(400,"error while uploading thumbnail")
    }
    
    const updatedVideoDetails = await Video.findByIdAndUpdate(videoId,
        {
        $set : {
            title,
            description,
            thumbnail : thumbnail.url
        }, 
    },{new : true}
)
  if(!updatedVideoDetails){
    throw new ApiError(404,"video not found")
  }
  return res
  .status(200)
  .json(
    new ApiResponse(200,updatedVideoDetails,"details updated succesfully")
  )
})

const updateVideo = asyncHandler(async(req,res) => {
    const {videoId} =req.params
     const videoLocalPath = req.file?.path
    if(!videoId || !videoLocalPath){
        throw new ApiError(400,"video not found")
    }
    const updatedVideo = await uploadOnCloudinary(videoLocalPath)
    if(!updatedVideo.url){
        throw new ApiError(400,"error while uploading video")
    }
    const video = await Video.findByIdAndUpdate(videoId,
        {
            $set : {
                videoFile : updatedVideo.url
            }
        },{new: true}
    )
    return res
    .status(200)
    .json(
        new ApiResponse(200,video, "video updated Successfully")
    )
})

const deleteVideo = asyncHandler(async(req,res)=> {
    const {videoId} =req.params
    if(!videoId){
        throw new ApiError(400,"video not found")
    }
    const deletedVideo = await Video.findByIdAndDelete(videoId)
    if(!deletedVideo){
        throw new ApiError(400,"error while deleting video")
    }

     return res
     .status(200)
     .json(
        new ApiResponse(200,deletedVideo,"video deleted Successfully")
     )
})

const togglePublishStatus = asyncHandler(async(req,res)=> {
    const {videoId} =req.params
    if(!videoId){
        throw new ApiError(400,"video id is required")
    }
    const video = await Video.findById(videoId)
    if(!video){
        throw new ApiError(400,"video not found")
    }

    video.isPublished = !video.isPublished
    await video.save()

    return res
    .status(200)
    .json(
        new ApiResponse(200,video,`video ${video.isPublished? "published" : "unpublished"} successfully`)
    )
})
export  {getAllVideos,publishAVideo,getVideoById,updateVideoDetails,updateVideo,deleteVideo,togglePublishStatus}