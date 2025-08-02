import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

/* global process */
export const fetchUserPhotos = createAsyncThunk(
  "photo/fetchAll",
  async (userID, { rejectWithValue }) => {
    try {
      
      const { data } = await axios.get(
        `${process.env.REACT_APP_BACKEND_ADDRESS}/photos/${userID}`
      );
      return data.photos;
    } catch (error) {
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue("Failed to fetch photos.");
    }
  }
);

export const updateProfilePicture = createAsyncThunk(
  "photo/updateProfilePicture",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(
        `${process.env.REACT_APP_BACKEND_ADDRESS}/upload-image/profile`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return data;
    } catch (err) {
      console.error("Error uploading profile picture:", err.response?.data || err.message);
      return rejectWithValue(err.response?.data || "Failed to update profile picture");
    }
  }
);

export const updateCoverPhoto = createAsyncThunk(
  "photo/updateCoverPhoto",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(
        `${process.env.REACT_APP_BACKEND_ADDRESS}/upload-image/cover`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return data;
    } catch (err) {
      console.error("Error uploading cover photo:", err.response?.data || err.message);
      return rejectWithValue(err.response?.data || "Failed to update cover photo");
    }
  }
);

export const postPhoto = createAsyncThunk(
  "photo/postPhoto",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(
        `${process.env.REACT_APP_BACKEND_ADDRESS}/upload-image`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return data;
    } catch (err) {
      console.error("Error uploading photo:", err.response?.data || err.message);
      return rejectWithValue(err.response?.data || "Failed to upload photo");
    }
  }
);

const photoSlice = createSlice({
  name: "photos",
  initialState: {
    photos: [],
    status: "idle",
    error: null,
    coverPhotoStatus: "idle",
    coverPhotoError: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Photos Cases
      .addCase(fetchUserPhotos.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchUserPhotos.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.photos = action.payload;
      })
      .addCase(fetchUserPhotos.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })
      // Post Photo Cases
      .addCase(postPhoto.pending, (state) => {
        state.status = "loading";
      })
      .addCase(postPhoto.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.photos.push(action.payload.data);
      })
      .addCase(postPhoto.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })
      // Profile Picture Cases
      .addCase(updateProfilePicture.pending, (state) => {
        state.status = "loading";
      })
      .addCase(updateProfilePicture.fulfilled, (state, action) => {
        state.status = "succeeded";
      })
      .addCase(updateProfilePicture.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })
      // Cover Photo Cases
      .addCase(updateCoverPhoto.pending, (state) => {
        state.coverPhotoStatus = "loading";
        state.coverPhotoError = null;
      })
      .addCase(updateCoverPhoto.fulfilled, (state, action) => {
        state.coverPhotoStatus = "succeeded";
        state.coverPhotoError = null;
      })
      .addCase(updateCoverPhoto.rejected, (state, action) => {
        state.coverPhotoStatus = "failed";
        state.coverPhotoError = action.payload || action.error.message;
      });
  },
});

export default photoSlice.reducer;
