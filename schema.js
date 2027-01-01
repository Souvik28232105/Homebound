const Joi = require('joi');

module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().trim().min(3).max(100).required(),
        description: Joi.string().trim().min(10).max(2000).required(),
        location: Joi.string().trim().required(),
        country: Joi.string().trim().required(),
        price: Joi.number().required().min(1),
        image: Joi.any().optional(),
        images: Joi.any().optional(),
        coverImage: Joi.any().optional(),
        qrCode: Joi.any().optional(),
        category: Joi.string().required(),
        placeType: Joi.string().valid('entire_place', 'private_room', 'shared_room').optional(),
        amenities: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional()
    }).unknown(true).required(),
    primaryCoverIndex: Joi.alternatives().try(Joi.number(), Joi.string()).optional(),
    removeImages: Joi.alternatives().try(
        Joi.string(),
        Joi.array().items(Joi.string())
    ).optional()
}).unknown(true);

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().required(),
    }).required(),
});
