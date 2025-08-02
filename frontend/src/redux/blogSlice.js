import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

/* global process */

export const createBlog = createAsyncThunk(
  "blogs/createBlog",
  async (blogData, { rejectWithValue }) => {
    try {
      // First, upload images if any
      let uploadedImages = [];
      if (blogData.images && blogData.images.length > 0) {
        const formData = new FormData();
        blogData.images.forEach(image => {
          formData.append('images', image);
        });
        
        const imageUploadResponse = await axios.post(
          `${process.env.REACT_APP_BACKEND_ADDRESS}/upload/images`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          }
        );
        uploadedImages = imageUploadResponse.data.urls;
      }

      // Then create blog with uploaded image URLs
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_ADDRESS}/api/blogs/create`,
        {
          ...blogData,
          images: uploadedImages.map(url => ({ url, description: '' }))
        }
      );

      if (!response.data.success) {
        throw new Error(response.data.error || 'Failed to create blog');
      }

      return response.data;
    } catch (error) {
      console.error("Error creating blog:", error);
      return rejectWithValue(
        error.response?.data?.error || error.message || "Failed to create blog"
      );
    }
  }
);

export const fetchBlogs = createAsyncThunk("blogs/fetchPublic", async () => {
  try {
    const { data } = await axios.get(
      `${process.env.REACT_APP_BACKEND_ADDRESS}/blogs`
    );
    console.log('Fetched blogs:', data);
    if (!data.success) {
      throw new Error(data.error || 'Failed to fetch blogs');
    }
    return data;
  } catch (error) {
    console.error('Error fetching blogs:', error);
    throw error;
  }
});

export const likeBlog = createAsyncThunk("blogs/likeBlog", async (likeData) => {
  const {id:blogId, isBlogLiked} = likeData;
  console.log("from blogSlice : ", isBlogLiked)
  const { data } = await axios.post(
    `${process.env.REACT_APP_BACKEND_ADDRESS}/blogs/${blogId}/like`,
    {blogLiked: isBlogLiked}
  );
  return { blogId, likes: data.likes };
});

export const addCommentToBlog = createAsyncThunk(
  "blogs/addCommentToBlog",
  async ({ blogId, comment }) => {
    const { data } = await axios.post(
      `${process.env.REACT_APP_BACKEND_ADDRESS}/blogs/${blogId}/comments`,
      comment
    );
    console.log("data. comments : ", data.comments);
    return { blogId, comment: data.comments };
  }
);

export const addReplyToComment = createAsyncThunk(
  "blogs/addReplyToComment",
  async ({ blogId, commentId, reply }) => {
    const { data } = await axios.post(
      `${process.env.REACT_APP_BACKEND_ADDRESS}/blogs/${blogId}/comments/${commentId}/replies`,
      reply
    );
    console.log("comments after reply : ", data.comments);
    return { blogId, comment: data.comments };
  }
);

const blogsSlice = createSlice({
  name: "blogs",
  initialState: {
    blogs: [],
    status: "idle",
    error: null,
    currentBlog: null,
    isLoading: false,
    loadingStates: {
      create: 'idle',
      fetch: 'idle',
      like: 'idle',
      comment: 'idle'
    }
  },
  reducers: {
    resetError: (state) => {
      state.error = null;
    },
    clearCurrentBlog: (state) => {
      state.currentBlog = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch blogs
      .addCase(fetchBlogs.pending, (state) => {
        state.loadingStates.fetch = 'loading';
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.loadingStates.fetch = 'succeeded';
        state.isLoading = false;
        state.blogs = action.payload.blogs;
        state.error = null;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.loadingStates.fetch = 'failed';
        state.isLoading = false;
        state.error = action.error.message;
      })
      // Create blog
      .addCase(createBlog.pending, (state) => {
        state.loadingStates.create = 'loading';
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBlog.fulfilled, (state, action) => {
        state.loadingStates.create = 'succeeded';
        state.isLoading = false;
        state.blogs.unshift(action.payload.blog);
        state.currentBlog = action.payload.blog;
        state.error = null;
      })
      .addCase(createBlog.rejected, (state, action) => {
        state.loadingStates.create = 'failed';
        state.isLoading = false;
        state.error = action.payload || 'Failed to create blog';
      })
      // Like blog
      .addCase(likeBlog.pending, (state) => {
        state.loadingStates.like = 'loading';
      })
      .addCase(likeBlog.fulfilled, (state, action) => {
        state.loadingStates.like = 'succeeded';
        const { blogId, likes } = action.payload;
        const blog = state.blogs.find((b) => b._id === blogId);
        if (blog) {
          blog.likes = likes;
        }
        if (state.currentBlog?._id === blogId) {
          state.currentBlog.likes = likes;
        }
      })
      .addCase(likeBlog.rejected, (state, action) => {
        state.loadingStates.like = 'failed';
        state.error = action.error.message;
      })
      // Add comment
      .addCase(addCommentToBlog.pending, (state) => {
        state.loadingStates.comment = 'loading';
      })
      .addCase(addCommentToBlog.fulfilled, (state, action) => {
        state.loadingStates.comment = 'succeeded';
        const { blogId, comment } = action.payload;
        const blog = state.blogs.find((b) => b._id === blogId);
        if (blog) {
          blog.comments = comment;
        }
        if (state.currentBlog?._id === blogId) {
          state.currentBlog.comments = comment;
        }
      })
      .addCase(addCommentToBlog.rejected, (state, action) => {
        state.loadingStates.comment = 'failed';
        state.error = action.error.message;
      })
      // Add reply
      .addCase(addReplyToComment.fulfilled, (state, action) => {
        const { blogId, comment } = action.payload;
        const blog = state.blogs.find((b) => b._id === blogId);
        if (blog) {
          blog.comments = comment;
        }
        if (state.currentBlog?._id === blogId) {
          state.currentBlog.comments = comment;
        }
      });
  },
});

// Export actions
export const { resetError, clearCurrentBlog } = blogsSlice.actions;

export default blogsSlice.reducer;
