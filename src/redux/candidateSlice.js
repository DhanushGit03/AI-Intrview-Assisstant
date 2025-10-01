import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  candidates: [], // { id, name, email, phone, answers: [], score, summary, status }
  currentCandidateId: null, // id of candidate with ongoing interview (if any)
};

const slice = createSlice({
  name: "candidates",
  initialState,
  reducers: {
    addCandidate(state, action) {
      state.candidates.push(action.payload);
    },
    updateCandidate(state, action) {
      const { id, data } = action.payload;
      const idx = state.candidates.findIndex((c) => c.id === id);
      if (idx !== -1) state.candidates[idx] = { ...state.candidates[idx], ...data };
    },
    setCurrentCandidate(state, action) {
      state.currentCandidateId = action.payload;
    },
    clearCurrentCandidate(state) {
      state.currentCandidateId = null;
    },
    removeCandidate(state, action) {
      state.candidates = state.candidates.filter((c) => c.id !== action.payload);
    }
  },
});

export const { addCandidate, updateCandidate, setCurrentCandidate, clearCurrentCandidate, removeCandidate } = slice.actions;
export default slice.reducer;
