const mongoose = require("mongoose");
const Blog = require("../models/Blog");
const Trip = require("../models/Trip");
const { generateResponse } = require("../utils/utils");

const getAllBlogs = async (req, res) => {
  try {
    console.log('Fetching all blogs...');
    // Optional: Add filters, pagination, or search here
    const blogs = await Blog.find().sort({ createdAt: -1 }); // sort latest first
    console.log(`Found ${blogs.length} blogs:`, blogs);

    res.status(200).json({
      success: true,
      count: blogs.length,
      blogs,
    });
  } catch (error) {
    console.error("Error fetching blogs:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
};

const createBlog = async (req, res) => {
  try {
    console.log("Received blog creation request:", req.body);
    const { tripId, images, blogInfo } = req.body;

    // Basic validation
    if (!tripId) {
      return res.status(400).json({ 
        success: false, 
        error: "Trip ID is required" 
      });
    }

    // Find the trip
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(400).json({ 
        success: false, 
        error: "Trip not found" 
      });
    }

    // Handle blog content generation
    let blogStory;
    if (blogInfo?.story) {
      // Use provided story if it exists
      blogStory = blogInfo.story;
    } else {
      try {
        const storyResult = await generateResponse(`
          Create a travel blog post about ${trip.destination}.
          Key points:
          ${blogInfo?.howWhy ? `- Why: ${blogInfo.howWhy}` : ''}
          ${blogInfo?.journey ? `- Journey: ${blogInfo.journey}` : ''}
          ${blogInfo?.experiences ? `- Experiences: ${blogInfo.experiences}` : ''}
          ${blogInfo?.insights ? `- Insights: ${blogInfo.insights}` : ''}
          ${blogInfo?.conclusion ? `- Conclusion: ${blogInfo.conclusion}` : ''}
        `);
        blogStory = storyResult.text || storyResult;
      } catch (error) {
        console.error("AI story generation failed:", error);
        blogStory = blogInfo?.journey || `A wonderful trip to ${trip.destination}`;
      }
    }

    // Create blog with validated data
    const blogData = {
      owner: trip.owner,
      author: trip.owner,
      destination: trip.destination,
      title: blogInfo?.title || `Adventure in ${trip.destination}`,
      tags: Array.isArray(trip.tripTypes) ? trip.tripTypes : [],
      story: blogStory,
      images: Array.isArray(images) ? images : [],
      likes: 0,
      publishDate: Date.now()
    };

    console.log("Creating blog with data:", blogData);
    const newBlog = await Blog.create(blogData);

    // Fetch the created blog with populated data
    const createdBlog = await Blog.findById(newBlog._id);
    
    console.log("Blog created successfully:", createdBlog);
    res.status(201).json({
      success: true,
      blog: createdBlog,
      message: "Blog created successfully"
    });
  } catch (error) {
    console.error("Error creating blog:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message || "Failed to create blog",
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

const deleteBlog = async (req, res) => {
  try {
    const blogId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(blogId)) {
      return res.status(400).json({ success: false, msg: "Invalid blog ID" });
    }

    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({ success: false, msg: "Blog not found" });
    }

    if (blog.authorEmail !== req.user.email) {
      return res
        .status(403)
        .json({ success: false, msg: "Forbidden: Not the blog owner" });
    }

    await blog.deleteOne();

    res.status(200).json({ success: true, msg: "Blog deleted successfully" });
  } catch (error) {
    console.error("Error deleting blog:", error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

const updateBlog = async (req, res) => {
  try {
    const blogId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(blogId)) {
      return res.status(400).json({ success: false, msg: "Invalid blog ID" });
    }

    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({ success: false, msg: "Blog not found" });
    }

    if (blog.owner !== req.user.id) {
      return res
        .status(403)
        .json({ success: false, msg: "Forbidden: Not the blog owner" });
    }

    const allowedFields = [
      "author",
      "destination",
      "title",
      "tags",
      "story",
      "images",
      "publishDate",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        blog[field] = req.body[field];
      }
    });

    const updatedBlog = await blog.save();

    return res.status(200).json({
      success: true,
      msg: "Blog updated successfully",
      blog: updatedBlog,
    });
  } catch (error) {
    console.error("Error updating blog:", error);
    return res
      .status(500)
      .json({ success: false, msg: "Internal server error" });
  }
};

// POST /api/blogs/:id/comments
const addCommentToBlog = async (req, res) => {
  try {

    console.log('blog service : ', req.body)

    const { id } = req.params;
    const { user, text } = req.body;

    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ success: false, msg: "Blog not found" });

    const newComment = { user, text };
    blog.comments.push(newComment);
    await blog.save();

    res.status(200).json({ success: true, msg: "Comment added", comments: blog.comments });
  } catch (err) {
    console.error("Add comment error:", err);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};


// POST /api/blogs/:blogId/comments/:commentId/replies
const addReplyToComment = async (req, res) => {
  try {
    const { blogId, commentId } = req.params;
    const { user, text } = req.body;

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ success: false, msg: "Blog not found" });

    const comment = blog.comments.id(commentId);
    if (!comment) return res.status(404).json({ success: false, msg: "Comment not found" });

    comment.replies.push({ user, text });
    await blog.save();

    res.status(200).json({ success: true, msg: "Reply added", comments: blog.comments });
  } catch (err) {
    console.error("Add reply error:", err);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

// POST /api/blogs/:id/like
const addLikeToBlog = async (req,res)=>{
  try {
    const { id } = req.params;
    const {blogLiked}  = req.body;

    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ success: false, msg: "Blog not found" });

    blog.likes = !blogLiked ? blog.likes + 1: blog.likes - 1;
    await blog.save();

    return res.status(200).json({ success: true, likes: blog.likes });
  } catch (error) {
    console.error("like blog error:", err);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
}



module.exports = {
  getAllBlogs,
  createBlog,
  deleteBlog,
  updateBlog,
  addCommentToBlog,
  addReplyToComment,
  addLikeToBlog
};
