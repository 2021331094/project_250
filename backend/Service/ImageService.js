const cloudinary = require('../config/cloudinary');
const multer = require('multer');
const upload = multer();
const Photo = require('../models/photo');
const User = require('../models/User');

const uploadImage = async (req, res) => {
    try {
        const files = req.files;
        const { caption, userID } = req.body;

        // Validate request
        if (!files || files.length === 0) {
            return res.status(400).json({ 
                success: false,
                error: 'No files uploaded' 
            });
        }

        if (!caption || !userID) {
            return res.status(400).json({ 
                success: false,
                error: 'Caption and User ID are required.' 
            });
        }

        // Validate file type
        const file = files[0];
        if (!file.mimetype.startsWith('image/')) {
            return res.status(400).json({
                success: false,
                error: 'Only image files are allowed'
            });
        }

        // Convert to base64
        const b64 = Buffer.from(file.buffer).toString('base64');
        const dataURI = 'data:' + file.mimetype + ';base64,' + b64;

        // Upload to Cloudinary
        const result = await cloudinary.uploader.upload(dataURI, {
            folder: 'trip-images',
            resource_type: 'auto',
            timeout: 60000
        });

        if (!result || !result.secure_url) {
            throw new Error('Failed to upload to Cloudinary');
        }

        // Create photo document
        const newPhoto = new Photo({
            photoID: result.public_id,
            userID: userID,
            url: result.secure_url,
            caption: caption
        });

        // Save to database
        await newPhoto.save();

        res.status(200).json({
            success: true,
            message: 'Photo uploaded successfully',
            data: newPhoto
        });

    } catch (error) {
        console.error('Upload error:', error);
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                error: 'Validation error',
                details: error.message
            });
        }

        if (error.name === 'MongoError') {
            return res.status(500).json({
                success: false,
                error: 'Database error',
                details: error.message
            });
        }

        res.status(500).json({ 
            success: false,
            error: 'Failed to upload image',
            details: error.message 
        });
    }
};

const getPhotos = async (req, res) => {
    try {
        const { id } = req.params;
        const photos = await Photo.find({ userID: id }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: photos.length,
            photos
        });
    } catch (error) {
        console.error("Error fetching photos:", error);
        res.status(500).json({ 
            success: false, 
            error: "Internal server error" 
        });
    }
};

const uploadProfilePicture = async (req, res) => {
    try {
        const files = req.files;
        const { userID } = req.body;

        // Validate request
        if (!files || files.length === 0) {
            return res.status(400).json({ 
                success: false,
                error: 'No files uploaded' 
            });
        }

        if (!userID) {
            return res.status(400).json({ 
                success: false,
                error: 'User ID is required.' 
            });
        }

        // Validate file type
        const file = files[0];
        if (!file.mimetype.startsWith('image/')) {
            return res.status(400).json({
                success: false,
                error: 'Only image files are allowed'
            });
        }

        // Convert to base64
        const b64 = Buffer.from(file.buffer).toString('base64');
        const dataURI = 'data:' + file.mimetype + ';base64,' + b64;

        // Upload to Cloudinary
        const result = await cloudinary.uploader.upload(dataURI, {
            folder: 'profile-pictures',
            resource_type: 'auto',
            timeout: 60000
        });

        if (!result || !result.secure_url) {
            throw new Error('Failed to upload to Cloudinary');
        }

        // Update user's profile picture in the database
        const updatedUser = await User.findByIdAndUpdate(
            userID,
            { 
                profilePicture: result.secure_url,
                profilePicturePublicId: result.public_id
            },
            { new: true }
        ).select('-password');

        if (!updatedUser) {
            throw new Error('User not found');
        }

        res.status(200).json({
            success: true,
            message: 'Profile picture updated successfully',
            user: updatedUser,
            imageUrl: result.secure_url
        });

    } catch (error) {
        console.error('Error in uploadProfilePicture:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Error uploading profile picture'
        });
    }
};

const uploadCoverPhoto = async (req, res) => {
    try {
        const files = req.files;
        const { userID } = req.body;

        // Validate request
        if (!files || files.length === 0) {
            return res.status(400).json({ 
                success: false,
                error: 'No files uploaded' 
            });
        }

        if (!userID) {
            return res.status(400).json({ 
                success: false,
                error: 'User ID is required.' 
            });
        }

        // Validate file type
        const file = files[0];
        if (!file.mimetype.startsWith('image/')) {
            return res.status(400).json({
                success: false,
                error: 'Only image files are allowed'
            });
        }

        // Convert to base64
        const b64 = Buffer.from(file.buffer).toString('base64');
        const dataURI = 'data:' + file.mimetype + ';base64,' + b64;

        // Upload to Cloudinary
        const result = await cloudinary.uploader.upload(dataURI, {
            folder: 'cover-photos',
            resource_type: 'auto',
            timeout: 60000
        });

        if (!result || !result.secure_url) {
            throw new Error('Failed to upload to Cloudinary');
        }

        // Update user's cover photo in the database
        const updatedUser = await User.findByIdAndUpdate(
            userID,
            { 
                coverPhoto: result.secure_url,
                coverPhotoPublicId: result.public_id
            },
            { new: true }
        ).select('-password');

        if (!updatedUser) {
            throw new Error('User not found');
        }

        res.status(200).json({
            success: true,
            message: 'Cover photo updated successfully',
            user: updatedUser,
            imageUrl: result.secure_url
        });

    } catch (error) {
        console.error('Error in uploadCoverPhoto:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Error uploading cover photo'
        });
    }
};

module.exports = {
    uploadImage,
    getPhotos,
    uploadProfilePicture,
    uploadCoverPhoto
};