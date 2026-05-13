import mongoose, {isValidObjectId} from "mongoose"
import {Playlist} from "../models/playlist.models.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {Video} from "../models/video.models.js"

const createPlaylist = asyncHandler(async(req,res)=> {
    const {name,description} = req.body
    if(!name.trim() || !description.trim()){
        throw new ApiError(400,"all fields are required")
    }
    const owner = req.user._id
    const playlist = await Playlist.create({
        name,
        description,
        owner,
    })
    if(!playlist){
        throw new ApiError(400,"failed to create playlist")
    }
    return res
    .status(200)
    .json(
        new ApiResponse(200,playlist,"playlist created Successfully")
    )
})

const getUserPlaylist = asyncHandler(async(req,res)=> {
    const {userId} = req.params
   if(!userId){
    throw new ApiError(400,"user id not found")
   }
   const playlist = await Playlist.find({owner : userId})
   .populate("owner","username fullName avatar")
   if(!playlist || playlist.length===0){
    throw new ApiError(400,"playlist not found")
   }
   return res
   .status(200)
   .json(
    new ApiResponse(200,playlist,"playlist fetched successfully")
   )
})

const getPlaylistById = asyncHandler(async(req,res)=> {
    const {playlistId} = req.params
    if(!playlistId){
        throw new ApiError(400,"playlist id not found")
    }
    const playlist = await Playlist.findById(playlistId)
    if(!playlist){
     throw new ApiError(400,"playlist not found")
    }
    return res
    .status(200)
    .json(
        new ApiResponse(200,playlist,"playlist fetched Successfully")
    )
})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params

    if (!playlistId) {
        throw new ApiError(400, "playlist id not found")
    }

    if (!videoId) {
        throw new ApiError(400, "video id not found")
    }

    const playlist = await Playlist.findById(playlistId)
    if (!playlist) {
        throw new ApiError(400, "playlist not found")
    }

    const video = await Video.findById(videoId)
    if (!video) {
        throw new ApiError(400, "video not found")
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You cant modify this playlist")
    }

    const alreadyAdded = playlist.video.some(
        (id) => id.toString() === videoId
    )

    if (alreadyAdded) {
        throw new ApiError(400, "this video is already in playlist")
    }

    playlist.video.push(videoId)
    await playlist.save()

    return res.status(200).json(
        new ApiResponse(200, playlist, "video added to playlist")
    )
})

const removeVideoFromPlaylist  = asyncHandler(async(req,res)=> {
      const {playlistId,videoId} = req.params
    if(!playlistId){
        throw new ApiError(400,"playlist id not found")
    }
    if(!videoId){
        throw new ApiError(400,"video id not found")
    }
    const playlist = await Playlist.findById(playlistId)
    if(!playlist){
        throw new ApiError(400,"playlist not found")
    }
    const video = await Video.findById(videoId)
    if(!video){
        throw new ApiError(400,"video not found")
    }
    if(playlist.owner.toString() !== req.user._id.toString()){
        throw new ApiError(403,"You cant modify this playlist")
    }
    if(!playlist.video.includes(videoId)){
        throw new ApiError(400,"video is not in playlist")
    }
    const updatedPlaylist = await Playlist.findByIdAndUpdate(playlistId,
        {
            $pull : {
                video : videoId
            }
        },{new : true}
    )
    return res
    .status(200)
    .json(
        new ApiResponse(200,updatedPlaylist,"video remove from playlist")
    )
})

const deletePlaylist = asyncHandler(async(req,res)=> {
    const {playlistId} = req.params
    if(!playlistId){
        throw new ApiError(400,"playlist id not found")
    }
    const playlist = await Playlist.findById(playlistId)
    if(!playlist){
        throw new ApiError(400,"playlist not found")
    }
    if(playlist.owner.toString() !== req.user._id.toString()){
        throw new ApiError(403,"you cant delete this playlist")
    }
    await Playlist.findByIdAndDelete(playlistId)
    return res.
    status(200)
    .json(
        new ApiResponse(200,{},"playlist deleted")
    )
})

const updatePlaylist = asyncHandler(async(req,res)=> {
    const {name,description} = req.body
    const {playlistId} = req.params
    if(!name?.trim() || !description?.trim()){
        throw new ApiError(400,"name and description is required")
    }
    if(!playlistId){
        throw new ApiError(400,"playlist id is required")
    }
    
    const playlist =  await Playlist.findById(playlistId)
    if(!playlist){
        throw new ApiError(400,"playlist not found")
    }
    if(playlist.owner.toString() !== req.user._id.toString()){
        throw new ApiError(403,"you cant update this playlist")
    }
    
    const updatedPlaylist = await Playlist.findByIdAndUpdate(playlistId,{
        $set : {
            name,
            description,
        }
    },{new : true})
    return res
    .status(200)
    .json(
        new ApiResponse(200,updatedPlaylist,"your playlist has been updated")
    )
})

export {createPlaylist,
    getUserPlaylist,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist}