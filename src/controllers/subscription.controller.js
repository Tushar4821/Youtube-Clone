import mongoose, {isValidObjectId} from "mongoose"
import {User} from "../models/user.models.js"
import { Subscription } from "../models/subscription.models.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const toggleSubscription = asyncHandler(async(req,res)=> {
    const {channelId} = req.params
    const {subscriberId} = req.user._id
    if(!channelId){
        throw new ApiError(400,"channel id is required")
    }
    if(!subscriberId){
        throw new ApiError(400,"subscriber id is requird")
    }
    if(channelId.toString() === subscriberId.toString()){
        throw new ApiError(403, "you cannot subscribe to your own channel")
    }
    const existingSubscription = await Subscription.findOne({
        channel : channelId,
        subscriber : subscriberId,
    })
    if(existingSubscription){
        await Subscription.findByIdAndDelete(existingSubscription._id)
        return res
        .status(200)
        .json(
            new ApiResponse(200,{},"channel unsubscriber successfully")
        )
    }
    const subscribed = await Subscription.create({
        channel : channelId,
        subscriber : subscriberId,
    })
    return  res
    .status(200)
    .json(
        new ApiResponse(200,subscribed,"channel subscriber successfully")
    )

})

const getUserChannelSubscribers = asyncHandler(async(req,res)=> {
    const {channelId} = req.params
    if(!channelId){
        throw new ApiError(400,"channel id not found")
    }
    if (!mongoose.isValidObjectId(channelId)) {
        throw new ApiError(400, "invalid channel id")
    }

    const subscribers = await Subscription.find({
        channel : channelId,
    }).populate("subscriber","username fullName avatar")
    const totalSubscribers = subscribers.length

    return res
    .status(200)
    .json(
        new ApiResponse(200,{subscribers,totalSubscribers},"subsrcibers fetched Successsfully")
    )

})

const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params
    if(!subscriberId){
        throw new ApiError(400,"subscriber id not found")
    }
    if (!mongoose.isValidObjectId(subscriberId)) {
        throw new ApiError(400, "invalid subscriber id")
    }
    const channelSubscribed = await Subscription.find({
        subscriber : subscriberId,
    }).populate("channel","username fullName avatar")
    if(!channelSubscribed.length === 0){
        throw new ApiError(400,"you have not subscribed to any channel")
    }
    return res
    .status(200)
    .json(
        new ApiResponse(200,channelSubscribed,"list of channels you subscribed")
    )
})

export {
    toggleSubscription,getSubscribedChannels,getUserChannelSubscribers
}